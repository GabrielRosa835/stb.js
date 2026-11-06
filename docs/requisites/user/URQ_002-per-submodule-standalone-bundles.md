# URQ_002: Standalone Single-File Bundles per Submodule

**Last Updated**: 06/11/2026 19:22
**Category**: User Requirement
**Priority**: Desirable
**Related Docs**: [`overview.md`](../../architecture/overview.md), [`DEC_002`](../../decisions/DEC_002-single-file-zero-dependency-distribution.md), [`URQ_001`](./URQ_001-single-file-drop-in-consumption.md), [`PEN_001`](../../pending/PEN_001-submodule-bundling-and-shared-dependencies.md)

### Objective & Statement
In addition to the full monolithic `stb` bundle, users should be able to download and import smaller, standalone single-file bundles for individual submodules—especially larger, feature-rich modules such as `logging`, `services`, and `validation`—when they only need specific functionality.

### Acceptance Criteria
- Individual submodules (particularly `logging`, `services`, and `validation`) can be built and distributed as focused single-file `.ts` and `.js` bundles.
- Each submodule bundle remains functional without requiring third-party dependencies.
- Clear guidance or mechanism exists for using submodule bundles either standalone or alongside other `stb.js` submodule bundles.

### Observations & Constraints
- Because `stb.js` follows the **Resourcefulness** principle ([`DEC_001`](../../decisions/DEC_001-core-design-principles-and-philosophy.md)), submodules frequently depend on other internal submodules (for example, `services` requires `disposing`).
- Determining how to package shared internal dependencies without breaking single-file convenience or causing duplicate symbol collisions when multiple submodule bundles are imported in the same project is tracked as an open investigation in [`PEN_001`](../../pending/PEN_001-submodule-bundling-and-shared-dependencies.md).
