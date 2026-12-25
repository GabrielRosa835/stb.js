# AGENTS.md — stb.js

`stb.js` is a zero-dependency collection of single-file TypeScript and JavaScript utilities inspired by C's `stb` libraries. Modular source lives under `lib/`, is bundled by `build/` into self-contained `.ts` and `.js` artifacts in `dist/`, and is verified by contract-driven tests in `tests/`.

## Non-Negotiable Invariants

- **Zero external runtime dependencies**: Never add npm or third-party imports to `lib/` or `dist/`. Rely only on standard JS/TS runtime APIs and internal `stb.js` modules.
- **Single-file bundle compatibility**: Every source file in `lib/` is concatenated by `build/Bundler.ts` with imports stripped. Avoid top-level identifier collisions across files and follow the object-namespace prefixing convention when adding file-local helpers.
- **Never hand-edit `dist/`**: Always regenerate bundles with `bun run build/bundle.ts` after changing `lib/` or `build/`.
- **Contract-driven testing on Bun**: Run tests with `bun test` and dogfood `lib/assertions` (`Assert`, `Check`, `assert`, `assertFalse`) rather than external assertion libraries.

## Repository Layout & Commands

- `lib/` — Modular TypeScript source (23 submodules re-exported via `lib/index.ts`).
- `build/` — Declarative bundler (`Bundler.ts`), per-target scripts, and orchestrator (`bundle.ts`).
- `dist/` — Generated standalone `.ts` and `.js` bundles in per-bundle subfolders (8 targets, 16 files).
- `tests/` — Integrated contract test suites mirroring `lib/` (`tests/<module>/<module>.test.ts`).
- `examples/` — Self-contained runnable consumer demonstrations (`examples/<module>/`).
- `.agents/rules/` — Static architectural decisions and codebase guidelines.
- `TODO.md` — Open backlog and pending migration tracks.

| Task | Command |
| --- | --- |
| Run full test suite | `bun test` |
| Run a single module suite | `bun test tests/<module>/<module>.test.ts` |
| Rebuild all `dist/` bundles | `bun run build/bundle.ts` |
| Verify bundle integrity | `bun test tests/build/build.test.ts` |

## Rules Directory — Which Rule to Follow and When

Read the matching rule file(s) in `.agents/rules/` **before** designing, implementing, or refactoring code in that area:

| When you are... | Follow |
| --- | --- |
| Navigating the repo, adding a submodule, or checking cross-module dependencies | [`.agents/rules/architecture.md`](.agents/rules/architecture.md) |
| Designing a new module, public API, or evaluating trade-offs and dependencies | [`.agents/rules/design-principles.md`](.agents/rules/design-principles.md) |
| Creating or refactoring stateful abstractions, builders, or domain types | [`.agents/rules/type-and-factory-pattern.md`](.agents/rules/type-and-factory-pattern.md) |
| Defining utility namespaces, Symbol protocols, or static member containers | [`.agents/rules/object-namespace-pattern.md`](.agents/rules/object-namespace-pattern.md) |
| Implementing equality, ordering, hashing, or custom comparers | [`.agents/rules/symbol-protocols-and-comparisons.md`](.agents/rules/symbol-protocols-and-comparisons.md) |
| Adding/renaming `lib/` files, updating `lib/index.ts`, modifying `build/`, or emitting `dist/` | [`.agents/rules/bundling-and-distribution.md`](.agents/rules/bundling-and-distribution.md) |
| Writing or updating tests in `tests/` or consumer demos in `examples/` | [`.agents/rules/testing-and-examples.md`](.agents/rules/testing-and-examples.md) |

## Verification Checklist

Before considering any code change complete:
1. Run `bun test tests/<module>/<module>.test.ts` for affected modules.
2. If any file in `lib/` or `build/` changed, run `bun run build/bundle.ts` and `bun test tests/build/build.test.ts` to ensure all 8 bundle targets emit cleanly with zero remaining `import` statements and full export parity.
3. Run `bun test` to verify there are no cross-module regressions.

## Maintaining `.agents/`

- Store only **static decisions and enduring codebase guidelines** in `.agents/rules/` as plain `.md` files.
- Keep each rule focused on a single concern and update it in-place whenever the architecture or conventions change.
- Whenever a new rule file is added to `.agents/rules/`, add a corresponding routing row to the table above.
