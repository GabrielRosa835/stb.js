# PEN_002: Library Examples Review and Expansion

**Last Updated**: 06/11/2026 21:12
**Status**: Open
**Impacted Areas**: `examples/`, `lib/*`

### Context & Problem Statement
All existing `example.ts` scripts previously co-located inside `lib/<module>/` have been migrated into the top-level `examples/<module>/` directory with expressive filenames (`examples/aspects/character-event-schema-template.ts`, `examples/enum/primitive-and-complex-enums.ts`, `examples/http/hierarchical-api-client.ts`, `examples/resources/localized-resource-manager.ts`, `examples/services/scoped-di-container.ts`, `examples/settings/async-app-settings.ts`, `examples/toggle/theme-and-boolean-toggles.ts`, and `examples/validation/localized-onboarding-validation.ts`).

However, several core submodules (`assertions`, `common`, `disposing`, `identity`, `localStorage`, `logging`, `observer`, `results`, `serialization`, and `time`) do not yet have dedicated runnable examples in `examples/`, and some migrated examples (such as `settings/async-app-settings.ts` and `http/hierarchical-api-client.ts`) assume external endpoints or browser-only globals rather than self-contained runnable demonstrations.

### Open Questions
- Should every submodule in `lib/` have at least one self-contained, runnable example under `examples/<module>/`?
- For browser-oriented or network-oriented modules (`http`, `localStorage`, `identity`, `settings`), should examples use lightweight in-memory mocks/interceptors so they can be executed directly via Bun/Node without external servers?
- Should we also add cross-module integrated examples (e.g., combining `services`, `logging`, `results`, and `validation` in a realistic application slice)?

### Candidate Approaches
- **Option A (Self-Contained Per-Module + Integrated Showcase Examples)**: Review and update the 8 existing examples so each runs cleanly out of the box, add 1–2 focused examples for each of the 10 remaining submodules, and introduce a `examples/showcase/` folder demonstrating multi-module composition.
- **Option B (Strictly Per-Module Examples)**: Maintain a strict 1:1 mirror between `lib/<module>/` and `examples/<module>/`, embedding cross-module usage naturally within the higher-level module examples.

### Resolution
Pending resolution.
