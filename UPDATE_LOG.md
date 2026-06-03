# System Update Log

## [2026-02-20] - Visual Focus & Text Reduction Overhaul

### **1. Global Prompt Sanitization**
- **File**: `src/ai/prompt-generator.ts`
- **Change**: Implemented `sanitizeForVisualFocus` function.
- **Impact**: Automatically rewrites narrative instructions into visual ones.
  - "write the text" → "visually represent"
  - "paragraph" → "section"
  - "bullet points" → "simple icons or cards"

### **2. Component Text Clamping**
- **File**: `src/ai/prompt-generator.ts`
- **Change**: Implemented `clampComponentTextForImage` function.
- **Impact**: Enforces strict character limits on visual components to prevent prompt bloat.
  - `subject`: max 160 chars
  - `mood`: max 120 chars
  - `visual_style`: max 140 chars

### **3. Universal Text Constraints**
- **File**: `src/ai/utils/platform-formatters.ts`
- **Change**: Injected hard "No Text" rules into all platform formatters.
  - **DALL-E / Flux**: Appends "Limit on-image text to only essential UI labels... Do not render long sentences..."
  - **Midjourney**: Adds `--no text, long paragraphs, dense text blocks, body copy`.
  - **Stable Diffusion**: Adds negative guidance keywords ("no long paragraphs", "minimal text labels").

### **4. Infographic Compression**
- **File**: `src/ai/utils/platform-formatters.ts` & `src/ai/utils/image-type-blueprints.ts`
- **Change**: Added specific logic for `imageType === 'infographic'`.
- **Impact**:
  - Forces "1 title, max 6 short labels" rule.
  - Replaces "information-dense" with "minimalist tech infographic" in blueprints.

### **5. Quality Scorer Calibration**
- **File**: `src/ai/utils/quality-scorer.ts`
- **Change**: Adjusted length optimization scoring.
- **Impact**: Now rewards **denser, shorter prompts** (140-360 chars) and penalizes verbose prompts (>520 chars).

### **6. System Prompt Instructions**
- **Files**: 
  - `src/ai/flows/generate-image-prompts-from-text.ts`
  - `src/ai/flows/generate-image-prompts-from-screenshot.ts`
- **Change**: Added **CRITICAL VISUAL FOCUS** instruction block to all LLM system prompts.
- **Impact**: "The image should not contain long sentences or body text. Use only minimal labels..."

### **7. Update Flow Logic**
- **File**: `src/ai/flows/generate-image-prompts-from-screenshot.ts`
- **Change**: Refined `updateReasoningPrompt` to perform focused delta analysis.
- **Impact**: "Only update components that logically change... Preserve layout and style unless content demands a shift."

### **8. Layout Orchestration Engine**
- **File**: `src/ai/utils/layout-orchestrator.ts`
- **Change**: Created centralized layout engine with modern patterns.
- **Impact**: Replaces static "hero in center" layouts with diverse, context-aware compositions.
  - **New Patterns**: `central-hub`, `two-column`, `grid-cards`, `radial-apps`, `vertical-steps`.
  - **Context Logic**: Intelligently selects patterns based on intent (e.g., "comparison" → `grid-cards`, "process" → `vertical-steps`).
  - **Visual Tweaks**: Automatically applies pattern-specific detail enhancements (e.g., "circular badges" for radial layouts).

### **9. Freshness & Diversity**
- **File**: `src/ai/prompt-generator.ts` & System Prompts
- **Change**: Integrated pseudo-random seed selection for layouts and styles.
- **Impact**: Ensures identical inputs get stable results, but slightly different inputs get varied layouts.
  - Added **FRESHNESS** instruction block to LLM prompts to prevent repetitive phrasing.

### **10. NVIDIA GPT-OSS 120B Model Integration**
- **Files**:
  - `src/ai/genkit.ts`
  - `src/ai/flows/generate-image-prompts-from-text.ts`
  - `src/ai/flows/generate-image-prompts-from-screenshot.ts`
  - `src/app/page.tsx`
- **Change**: Added support for the NVIDIA-hosted OpenAI-compatible model `openai/nvidia/gpt-oss-120b`.
- **Impact**:
  - Fixed a `404 Not Found` error by correcting the model name to `nvidia/gpt-oss-120b` (prefixed with `nvidia/`).
  - Text flows can now use `model: "openai/nvidia/gpt-oss-120b"` for prompt generation.
  - Screenshot flows treat this model as **text-only**, automatically using Gemini for vision and GPT-OSS for reasoning.
  - UI is updated to reflect the new model in advanced settings for both Text and Screenshot tabs.
  - Keeps full compatibility with existing DeepSeek, Qwen, GLM, and Kimi integrations.

### **11. Example Validated Output (Post-Update)**
**Input**: "Infographic about Cloud Security"
**Generated Response**:
```json
{
  "promptComponents": {
    "subject": "Minimalist tech infographic: key metrics and concepts about: Cloud Security.",
    "action_context": "Visuals only. 1 title, max 6 short labels (2-3 words), 1 short CTA. No body text.",
    "environment": "Clean modular layout, generous whitespace, icon-based communication.",
    "visual_style": "flat vector style, glassmorphism cards, crisp, premium SaaS dashboard aesthetic",
    "lighting_color": "soft diffuse lighting, cool cyber-blue accents on deep navy background",
    "camera_composition": "straight-on view, 2D flat lay, organized grid structure",
    "detail_texture": "vector icons, simple charts (donuts/bars), 1 main title, max 6 short labels (2-3 words), 1 short CTA",
    "negative_constraints": "no blurriness, no distortion, no watermarks, no body copy, no explanatory text blocks, no long sentences, no cluttered backgrounds, no photorealistic humans"
  },
  "detailedPrompts": {
    "midjourney": "Minimalist tech infographic: key metrics and concepts about: Cloud Security., flat vector style, glassmorphism cards, crisp, premium SaaS dashboard aesthetic, Clean modular layout, generous whitespace, icon-based communication., soft diffuse lighting, cool cyber-blue accents on deep navy background, straight-on view, 2D flat lay, organized grid structure, vector icons, simple charts (donuts/bars), 1 main title, max 6 short labels (2-3 words), 1 short CTA --ar 16:9 --q 2 --s 250 --v 6.0 --no text, long paragraphs, dense text blocks, body copy",
    "dalle": "Minimalist tech infographic: key metrics and concepts about: Cloud Security. in Clean modular layout, generous whitespace, icon-based communication.. Visuals only. 1 title, max 6 short labels (2-3 words), 1 short CTA. No body text.. Visual style: flat vector style, glassmorphism cards, crisp, premium SaaS dashboard aesthetic. Lighting: soft diffuse lighting, cool cyber-blue accents on deep navy background. Composition: straight-on view, 2D flat lay, organized grid structure. high quality, professional grade, sharp focus, 4K resolution. Limit on-image text to only essential UI labels, short headings, or brand name. Do not render long sentences or paragraphs as text inside the image. Represent explanations using visual elements (icons, charts, cards, layout), not body copy."
  }
}
```

---
*This log tracks major system architecture changes and logic updates.*
