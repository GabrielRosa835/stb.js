import * as Files from "node:fs";
import { isAbsolute, join, relative, resolve } from "node:path";

const REPO_ROOT = resolve(import.meta.dir, "..");

/**
 * Declarative specification for building a single-file `.ts` and `.js` bundle.
 */
export type BundleDefinition = {
    /** Output base filename without extension (e.g., `"stb"`, `"stb.services"`). */
    readonly name: string;
    /**
     * Ordered list of internal dependency files (relative to repository root) whose
     * declarations are inlined as module-private (top-level `export` stripped) unless
     * the file is also listed in `files`.
     */
    readonly dependencies?: readonly string[];
    /**
     * Ordered list of target module implementation files (relative to repository root)
     * whose top-level `export` declarations are preserved as the bundle's public API.
     */
    readonly files: readonly string[];
    /** Target output directory (defaults to `./bundles/<folder>/dist`). */
    readonly outDir?: string;
    /** Bundle folder name inside `./bundles/` when `outDir` is omitted (defaults to `name` with any `"stb."` prefix stripped). */
    readonly folder?: string;
    /**
     * Unified namespace wrapping the bundle's public API (defaults to `"Stb"`).
     * Set to `false` to emit flat top-level exports without a namespace wrapper.
     */
    readonly namespace?: string | false;
};

/**
 * Summary metadata produced after emitting a `.ts` and `.js` bundle pair.
 */
export type BundleResult = {
    readonly name: string;
    readonly tsPath: string;
    readonly jsPath: string;
    readonly tsBytes: number;
    readonly jsBytes: number;
    readonly fileCount: number;
    readonly dependencyCount: number;
};

/**
 * Matches single-line and multi-line ES module `import ... from "..."` statements
 * (both runtime and `import type` declarations).
 */
const IMPORT_REGEX = /^import\s+(?:type\s+)?(?:\{[\s\S]*?\}|.+?)\s+from\s+['"].+?['"];?[ \t]*\r?\n?/gm;

/**
 * Matches top-level `export ` modifiers at column 0 while preserving indented
 * `export` declarations inside `namespace { ... }` blocks.
 */
const TOP_LEVEL_EXPORT_REGEX = /^export\s+(?=(?:abstract\s+)?(?:type|interface|class|function|const|let|var|namespace|enum)\b)/gm;

const RUNTIME_VALUE_REGEX = /^export\s+(?:abstract\s+)?(?:class|function|const|let|var|enum)\s+([A-Za-z_$][\w$]*)/gm;
const NAMESPACE_EXPORT_REGEX = /^export\s+namespace\s+([A-Za-z_$][\w$]*)/gm;
const TYPE_EXPORT_REGEX = /^export\s+(type|interface)\s+([A-Za-z_$][\w$]*)/gm;

function namespaceHasRuntimeMembers(source: string, afterNameIndex: number): boolean {
    const openBrace = source.indexOf("{", afterNameIndex);
    if (openBrace === -1) return false;

    let depth = 0;
    let closeBrace = source.length;
    for (let i = openBrace; i < source.length; i++) {
        const ch = source[i];
        if (ch === "{") depth++;
        else if (ch === "}") {
            depth--;
            if (depth === 0) {
                closeBrace = i;
                break;
            }
        }
    }

    const body = source.slice(openBrace + 1, closeBrace);
    return /\bexport\s+(?:abstract\s+)?(?:class|function|const|let|var|enum)\b/.test(body);
}

const transpiler = new Bun.Transpiler({ loader: "ts" });

function resolveBundleFolder(definition: BundleDefinition): string {
    return definition.folder ?? (
        definition.name.startsWith("stb.")
            ? definition.name.slice("stb.".length)
            : definition.name
    );
}

function resolveTargetDir(definition: BundleDefinition): string {
    if (definition.outDir) {
        return definition.outDir;
    }
    return join(REPO_ROOT, "bundles", resolveBundleFolder(definition), "dist");
}

function formatDisplayPath(targetPath: string): string {
    const rel = relative(REPO_ROOT, targetPath);
    return rel && !rel.startsWith("..") ? rel : targetPath;
}

function extractBalancedTypeParams(source: string, afterNameIndex: number): string | null {
    let i = afterNameIndex;
    while (i < source.length && /\s/.test(source[i]!)) {
        i++;
    }
    if (source[i] !== "<") {
        return null;
    }

    let depth = 0;
    const start = i;
    while (i < source.length) {
        const ch = source[i]!;
        if (ch === "<") {
            depth++;
        } else if (ch === ">") {
            if (i > 0 && source[i - 1] === "=") {
                i++;
                continue;
            }
            depth--;
            if (depth === 0) {
                return source.slice(start, i + 1);
            }
        }
        i++;
    }
    return null;
}

function extractTypeArgNames(typeParamsBlock: string): string {
    const inner = typeParamsBlock.slice(1, -1);
    const args: string[] = [];
    let depth = 0;
    let current = "";

    for (let i = 0; i < inner.length; i++) {
        const ch = inner[i]!;
        if (ch === "<" || ch === "(" || ch === "{" || ch === "[") {
            depth++;
            current += ch;
        } else if (ch === ">" || ch === ")" || ch === "}" || ch === "]") {
            if (ch === ">" && i > 0 && inner[i - 1] === "=") {
                current += ch;
                continue;
            }
            depth--;
            current += ch;
        } else if (ch === "," && depth === 0) {
            const name = current.trim().split(/[\s=<]/)[0];
            if (name) args.push(name);
            current = "";
        } else {
            current += ch;
        }
    }

    const last = current.trim().split(/[\s=<]/)[0];
    if (last) args.push(last);

    return `<${args.join(", ")}>`;
}

function buildNamespaceReExports(namespaceName: string, publicContent: string): string[] {
    const runtimeSymbols = new Set<string>();
    for (const match of publicContent.matchAll(RUNTIME_VALUE_REGEX)) {
        runtimeSymbols.add(match[1]!);
    }
    for (const match of publicContent.matchAll(NAMESPACE_EXPORT_REGEX)) {
        const name = match[1]!;
        if (runtimeSymbols.has(name)) continue;
        const afterNameIndex = (match.index ?? 0) + match[0].length;
        if (namespaceHasRuntimeMembers(publicContent, afterNameIndex)) {
            runtimeSymbols.add(name);
        }
    }

    const reExports: string[] = [];
    const seenTypes = new Set<string>();

    for (const symbol of runtimeSymbols) {
        reExports.push(`export import ${symbol} = ${namespaceName}.${symbol};`);
    }

    for (const match of publicContent.matchAll(TYPE_EXPORT_REGEX)) {
        const kind = match[1]!;
        const name = match[2]!;
        if (runtimeSymbols.has(name) || seenTypes.has(name)) {
            continue;
        }
        seenTypes.add(name);

        const afterNameIndex = (match.index ?? 0) + match[0].length;
        const typeParams = extractBalancedTypeParams(publicContent, afterNameIndex);
        if (kind === "interface") {
            if (typeParams) {
                const typeArgs = extractTypeArgNames(typeParams);
                reExports.push(`export interface ${name}${typeParams} extends ${namespaceName}.${name}${typeArgs} {}`);
            } else {
                reExports.push(`export interface ${name} extends ${namespaceName}.${name} {}`);
            }
        } else if (typeParams) {
            const typeArgs = extractTypeArgNames(typeParams);
            reExports.push(`export type ${name}${typeParams} = ${namespaceName}.${name}${typeArgs};`);
        } else {
            reExports.push(`export type ${name} = ${namespaceName}.${name};`);
        }
    }

    return reExports;
}

function indentBlock(block: string, indent = "    "): string {
    return block
        .split("\n")
        .map(line => (line.length > 0 ? `${indent}${line}` : line))
        .join("\n");
}

export namespace Bundler {

    /**
     * Strips all ES module `import` statements from a TypeScript source string.
     */
    export function stripImports(source: string): string {
        return source.replace(IMPORT_REGEX, "");
    }

    /**
     * Strips top-level `export` keywords from a TypeScript source string so its
     * declarations become module-private when inlined as an internal dependency.
     */
    export function stripTopLevelExports(source: string): string {
        return source.replace(TOP_LEVEL_EXPORT_REGEX, "");
    }

    /**
     * Transpiles a self-contained TypeScript bundle string into standard ES module JavaScript.
     */
    export function transpileToJs(tsSource: string): string {
        return transpiler.transformSync(tsSource).trim() + "\n";
    }

    /**
     * Compiles a `BundleDefinition` into self-contained `.ts` and `.js` single-file artifacts.
     */
    export function build(definition: BundleDefinition): BundleResult {
        const targetDir = resolveTargetDir(definition);

        if (!Files.existsSync(targetDir)) {
            Files.mkdirSync(targetDir, { recursive: true });
        }

        const publicSet = new Set(definition.files);
        const seen = new Set<string>();
        const orderedEntries: { path: string; isPublic: boolean }[] = [];

        let dependencyCount = 0;

        for (const dep of definition.dependencies ?? []) {
            if (!seen.has(dep)) {
                seen.add(dep);
                const isPublic = publicSet.has(dep);
                if (!isPublic) {
                    dependencyCount++;
                }
                orderedEntries.push({ path: dep, isPublic });
            }
        }

        for (const file of definition.files) {
            if (!seen.has(file)) {
                seen.add(file);
                orderedEntries.push({ path: file, isPublic: true });
            }
        }

        console.log(`📦 [stb.js bundler] Building '${definition.name}' (${definition.files.length} target files, ${dependencyCount} private dependency files)...`);

        const globalBlocks: string[] = [];
        const privateChunks: string[] = [];
        const publicChunks: string[] = [];

        for (const entry of orderedEntries) {
            const resolvedPath = isAbsolute(entry.path) ? entry.path : join(REPO_ROOT, entry.path);
            const raw = Files.readFileSync(resolvedPath, "utf-8");
            let transformed = stripImports(raw);

            // Hoist `declare global { ... }` blocks to module top-level (illegal inside `export namespace`)
            transformed = transformed.replace(/declare\s+global\s*\{[\s\S]*?\n\}/g, (match) => {
                globalBlocks.push(match);
                return "";
            });

            if (!entry.isPublic) {
                transformed = stripTopLevelExports(transformed);
            }

            const trimmed = transformed.trim();
            if (trimmed.length > 0) {
                if (entry.isPublic) {
                    publicChunks.push(trimmed);
                } else {
                    privateChunks.push(trimmed);
                }
            }
        }

        const namespaceName = definition.namespace === false ? null : (definition.namespace ?? "Stb");
        const sections: string[] = [...globalBlocks, ...privateChunks];

        if (namespaceName) {
            const publicBody = publicChunks.join("\n\n");
            const reExports = buildNamespaceReExports(namespaceName, publicBody);
            sections.push(`export namespace ${namespaceName} {\n\n${indentBlock(publicBody)}\n\n}`);
            if (reExports.length > 0) {
                sections.push(reExports.join("\n"));
            }
            sections.push(`export default ${namespaceName};`);
        } else {
            sections.push(...publicChunks);
        }

        const tsContent = sections.join("\n\n") + "\n";
        const jsContent = transpileToJs(tsContent);

        const tsPath = join(targetDir, `${definition.name}.ts`);
        const jsPath = join(targetDir, `${definition.name}.js`);

        Files.writeFileSync(tsPath, tsContent, "utf-8");
        Files.writeFileSync(jsPath, jsContent, "utf-8");

        const tsBytes = Buffer.byteLength(tsContent, "utf-8");
        const jsBytes = Buffer.byteLength(jsContent, "utf-8");

        console.log(`✅ [stb.js bundler] Emitted ${formatDisplayPath(tsPath)} (${tsBytes} B) & ${formatDisplayPath(jsPath)} (${jsBytes} B)`);

        return {
            name: definition.name,
            tsPath,
            jsPath,
            tsBytes,
            jsBytes,
            fileCount: definition.files.length,
            dependencyCount,
        };
    }
}
