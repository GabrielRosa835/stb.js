# URQ_002: Standalone Single-File Bundles per Submodule

**Last Updated**: 15/11/2026 17:21
**Category**: User Requirement
**Priority**: Desirable
**Related Docs**: [`overview.md`](../../architecture/overview.md), [`DEC_002`](../../decisions/DEC_002-single-file-zero-dependency-distribution.md), [`URQ_001`](./URQ_001-single-file-drop-in-consumption.md), [`PEN_001`](../../pending/resolved/PEN_001-submodule-bundling-and-shared-dependencies.md)

### Objective & Statement
In addition to the full monolithic `stb` bundle, users should be able to download and import smaller, standalone single-file bundles for individual submodules—especially larger, feature-rich modules such as `logging`, `services`, `validation`, `results`, and `aspects`—when they only need specific functionality.

### Acceptance Criteria
- Individual submodules (`logging`, `services`, `validation`, `results`, and `aspects`) can be built and distributed as focused single-file `.ts` and `.js` bundles in `dist/`.
- Each submodule bundle remains 100% self-contained without requiring third-party or sibling file dependencies.
- Multiple standalone submodule bundles can be imported side-by-side in the same consumer project without duplicate symbol or export collisions.

### Observations & Constraints
- Because `stb.js` follows the **Resourcefulness** principle ([`DEC_001`](../../decisions/DEC_001-core-design-principles-and-philosophy.md)), submodules frequently depend on other internal submodules (for example, `services` requires `disposing`, and `aspects` requires `results` and `common`).
- Resolved in [`PEN_001`](../../pending/resolved/PEN_001-submodule-bundling-and-shared-dependencies.md): `build/Bundler.ts` inlines transitive internal dependencies in topological order with top-level `export` modifiers stripped (making them module-private), while individual scripts under `build/` (`build/logging.ts`, `build/services.ts`, `build/validation.ts`, `build/results.ts`, `build/aspects.ts`) and `build/bundle.ts` emit `dist/stb.<module>.ts` and `dist/stb.<module>.js`.
