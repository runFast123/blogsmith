# Pipeline & Layout Logic Refinement Spec

## Why
The current prompt generation pipeline applies sanitization and clamping *before* layout orchestration and gloss application. This risks new text introduced by layout/gloss being unchecked or exceeding limits. Additionally, the system lacks robust debug observability for these new features and needs stricter layout preservation during update flows.

## What Changes
- **Reorder Pipeline**: Move `sanitizeForVisualFocus` and `clampComponentTextForImage` to the *end* of the enhancement chain, after `applyLayoutPattern` and `applyGlossLevel`.
- **Enhance Debugging**: Expose `layoutPattern`, `glossLevel`, and `finalLength` in the API response `debugInfo`.
- **Preserve Layouts**: Allow passing a forced `layoutPattern` to `PromptGenerator` to support "Update" flows that want to keep the structure.
- **Strict Infographic Rules**: Verify and enforce "1 title, max 6 labels" constraints in `platform-formatters`.

## Impact
- **Affected Files**:
  - `src/ai/prompt-generator.ts`: Pipeline reordering, debug info update.
  - `src/ai/prompt-schema.ts`: Update `debugInfo` schema.
  - `src/ai/flows/generate-image-prompts-from-screenshot.ts`: Pass preserved layout pattern during updates.

## ADDED Requirements
### Requirement: Pipeline Order
The generation pipeline SHALL execute in this specific order:
1. Component Enhancement (Subject, Environment, etc.)
2. Conflict Resolution
3. Layout Orchestration (Pattern application)
4. Gloss Level Application
5. Sanitization (`sanitizeForVisualFocus`)
6. Clamping (`clampComponentTextForImage`)
7. Platform Formatting

### Requirement: Debug Observability
The `debugInfo` object in the response SHALL include:
- `layoutPattern`: The selected pattern (e.g., "two-column").
- `glossLevel`: The applied gloss level.
- `finalPromptLength`: The length of the master prompt.

### Requirement: Layout Preservation
- The `PromptGenerator` SHALL accept an optional `forcedLayoutPattern` in its context.
- If provided, this pattern SHALL be used instead of `pickLayoutPattern`.
