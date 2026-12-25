# Single-File Bundling & Distribution

`stb.js` adopts the distribution model of C's `stb` single-file header libraries: modular TypeScript source is developed under `lib/` for maintainability and testability, then bundled by `build/` into self-contained `.ts` and `.js` drop-in files under `dist/` with **zero external dependencies** and **zero remaining `import` statements**.

## Build Pipeline Architecture

- **Core Engine ([`build/Bundler.ts`](../../build/Bundler.ts))**: Accepts a declarative `BundleDefinition`:
  - `name`: Output base filename (e.g., `"stb"`, `"stb.services"`).
  - `dependencies`: Ordered internal dependency files whose top-level (column-0) `export` modifiers are stripped so they inline as module-private declarations (unless also listed in `files`). Indented exports inside `namespace { ... }` blocks are preserved.
  - `files`: Ordered public target files whose exports form the bundle's public API.
  - `outDir` (default `"./dist"`), `folder` (default `name` with any `"stb."` prefix stripped), and `namespace` (default `"Stb"`).
- **Concatenation & Namespace Wrapping**:
  1. Deduplicates `dependencies` and `files` in topological order (any file listed in `files` is promoted to public even if also in `dependencies`).
  2. Strips all single-line and multi-line ES `import` / `import type` statements.
  3. Wraps public declarations inside `export namespace Stb { ... }` and emits top-level re-exports (`export import X = Stb.X;`, `export type ...`, `export interface ...`) plus `export default Stb`.
  4. Writes `<outDir>/<folder>/<name>.ts` and transpiles it to clean ES module `<outDir>/<folder>/<name>.js` via `Bun.Transpiler`.
- **Orchestrator ([`build/bundle.ts`](../../build/bundle.ts))**: Running `bun run build/bundle.ts` executes all 8 default targets sequentially with no CLI flags required.

## Distribution Targets (8 Bundles, 16 Artifacts)

| Script | Output Pair | Public Scope |
| --- | --- | --- |
| [`build/stb.ts`](../../build/stb.ts) | `dist/stb/stb.{ts,js}` | Monolithic bundle matching full [`lib/index.ts`](../../lib/index.ts) surface |
| `build/logging.ts` | `dist/logging/stb.logging.{ts,js}` | Logging pipeline + surfaced `NonEmptyArray` (`formatting` inlined privately) |
| `build/services.ts` | `dist/services/stb.services.{ts,js}` | DI container + surfaced `Disposable`/`AsyncDisposable` |
| `build/validation.ts` | `dist/validation/stb.validation.{ts,js}` | Validation rules + surfaced `EqualityComparer` |
| `build/functional.ts` | `dist/functional/stb.functional.{ts,js}` | `results` + `collections` + surfaced `comparisons`/`disposing`/`extensions` |
| `build/collections.ts` | `dist/collections/stb.collections.{ts,js}` | `collections` + surfaced `comparisons`/`disposing`/`extensions`/`results` |
| `build/aspects.ts` | `dist/aspects/stb.aspects.{ts,js}` | `aspects` + surfaced `NonEmptyArray` & `results` |
| `build/formatting.ts` | `dist/formatting/stb.formatting.{ts,js}` | `formatting` (`Formattable`, `Format`, `Formatter`, `FormatOptions`) |

## Bundler Invariants & Coexistence Rules

- **Multi-Bundle Coexistence**: Inlining transitive internal helpers as module-private declarations ensures consumers can import multiple standalone bundles side-by-side in the same project without duplicate export or symbol collisions.
- **Surfaced Dependencies Must Be Public**: Any internal dependency whose types or values appear in a bundle's public API signatures must be placed in `files` (not only `dependencies`) so consumers have full TypeScript type visibility and runtime access.
- **Collision-Free File-Local Names**: Because all files in a bundle are concatenated into one scope, file-local helpers and constants must be prefixed (see [object-namespace-pattern.md](./object-namespace-pattern.md)) to avoid cross-file identifier collisions.
- **Zero Imports in Output**: Neither `.ts` nor `.js` artifacts in `dist/` may contain any `import` statement.

## Authoring Checklist for `lib/` and `build/` Changes

Whenever you add, move, rename, or change exports in `lib/`:
1. Update the submodule's `index.ts` and [`lib/index.ts`](../../lib/index.ts) if public exports changed.
2. Update the topological file list in [`build/stb.ts`](../../build/stb.ts) and every affected standalone script in `build/`.
3. Regenerate `dist/` with `bun run build/bundle.ts` (never hand-edit `dist/`).
4. Verify export parity, zero imports, and cross-bundle coexistence with `bun test tests/build/build.test.ts` (see [`tests/build/build.test.ts`](../../tests/build/build.test.ts)).
