# Tasks

- [x] Task 1: Reorder Prompt Generation Pipeline
  - [x] Move `sanitizeForVisualFocus` and `clampComponentTextForImage` calls to occur *after* `applyLayoutPattern` and `applyGlossLevel` in `src/ai/prompt-generator.ts`.
  - [x] Ensure `resolveStyleConflicts` is also placed logically (likely before layout).

- [x] Task 2: Enhance Debug Info & Schema
  - [x] Update `EnhancedPromptOutput` interface in `src/ai/prompt-generator.ts` to include `layoutPattern` and `glossLevel` in `debugInfo`.
  - [x] Update `GenerateImagePromptsFromTextOutputSchema` in `src/ai/flows/generate-image-prompts-from-text.ts` to match.
  - [x] Update `GenerateImagePromptsFromScreenshotOutputSchema` in `src/ai/flows/generate-image-prompts-from-screenshot.ts` to match.
  - [x] Populate these fields in `PromptGenerator.generateEnhancedPrompts`.

- [x] Task 3: Implement Layout Preservation Logic
  - [x] Update `PromptGenerator.generateEnhancedPrompts` signature/context to accept an optional `forcedLayoutPattern`.
  - [x] Use `forcedLayoutPattern` if present, otherwise call `pickLayoutPattern`.
  - [x] (Optional) Update screenshot flow to pass this if we can extract the previous pattern (this might be a stretch goal, but I'll add the capability to the generator first).

- [x] Task 4: Verify Infographic Constraints
  - [x] Check `src/ai/utils/platform-formatters.ts` to ensure infographic constraints are additive and don't conflict with new clamping.
