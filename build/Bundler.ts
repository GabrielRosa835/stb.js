import * as Files from "node:fs";
import { join } from "node:path";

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
    /** Target output directory (defaults to `"./dist"`). */
    readonly outDir?: string;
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

const transpiler = new Bun.Transpiler({ loader: "ts" });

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
        const outDir = definition.outDir ?? "./dist";

        if (!Files.existsSync(outDir)) {
            Files.mkdirSync(outDir, { recursive: true });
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

        const chunks: string[] = [];

        for (const entry of orderedEntries) {
            const raw = Files.readFileSync(entry.path, "utf-8");
            let transformed = stripImports(raw);

            if (!entry.isPublic) {
                transformed = stripTopLevelExports(transformed);
            }

            const trimmed = transformed.trim();
            if (trimmed.length > 0) {
                chunks.push(trimmed);
            }
        }

        const tsContent = chunks.join("\n\n") + "\n";
        const jsContent = transpileToJs(tsContent);

        const tsPath = join(outDir, `${definition.name}.ts`);
        const jsPath = join(outDir, `${definition.name}.js`);

        Files.writeFileSync(tsPath, tsContent, "utf-8");
        Files.writeFileSync(jsPath, jsContent, "utf-8");

        const tsBytes = Buffer.byteLength(tsContent, "utf-8");
        const jsBytes = Buffer.byteLength(jsContent, "utf-8");

        console.log(`✅ [stb.js bundler] Emitted ${tsPath} (${tsBytes} B) & ${jsPath} (${jsBytes} B)`);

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
