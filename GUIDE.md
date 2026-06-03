# 📘 The Complete Guide to Blogsmith AI

Welcome to the user guide for Blogsmith AI! This document is designed to help you get the most out of our AI-powered prompt generation tools. Whether you're a marketer, designer, or developer, this guide will show you how to craft perfect visuals for your content.

---

## 🎯 Core Concepts

### The "Session Prompting" Engine
Blogsmith AI doesn't just "guess" a prompt. It thinks like a professional prompter. When you submit text, it performs these invisible steps:
1.  **Contextual Analysis**: "Is this a tech blog? A recipe? A corporate announcement?"
2.  **Gap Analysis**: "The first draft is too generic using 'office'. It needs to be 'modern open-plan startup office'."
3.  **Refinement**: Adds lighting, mood, and specific camera angles.

### Unified Analysis Pipeline
Whether you start with text or a screenshot, our system converts your input into a **UnifiedAnalysis** object. This ensures that:
*   Text inputs get visual descriptions added.
*   Image inputs get semantic context added.
*   The final prompt is built from a complete, holistic understanding of your request.

On top of this, Blogsmith AI now supports **model strategies** (Fast vs Quality) that change which backend LLM is used (e.g., Gemini 2.5 Flash vs DeepSeek R1 v3.2) without changing the overall pipeline.

### Automated Quality Scoring
Every generated prompt is graded on a 0-10 scale based on four key metrics:
*   **Completeness**: Are all 10 essential components present?
*   **Specificity**: Is the language descriptive (e.g., "crimson silk" vs "red cloth")?
*   **Coherence**: Do the styles clash (e.g., "photorealistic" vs "cartoon")?
*   **Length Optimization**: Is the prompt the right length for the target model?

In the app, you’ll see:
*   An overall numeric score (0–10).
*   A per-dimension breakdown (Completeness, Specificity, Coherence, Length).
*   A set of suggestion chips you can use as quick fixes to improve the score.

### The 10-Part Framework
Every prompt we generate is built on this industry-standard structure:
*   **Subject**: The main character or object.
*   **Medium**: Photo, 3D render, illustration, oil painting, etc.
*   **Environment**: Indoor/outdoor, lighting conditions, background details.
*   **Lighting**: Softbox, natural, neon, cinematic, volumetric.
*   **Color**: Palette (e.g., "warm earth tones", "cool cyber blues").
*   **Mood**: Energetic, calm, professional, mysterious.
*   **Composition**: Wide shot, macro, eye-level, low angle.
*   **Texture/Detail**: "High fidelity", "grainy film", "smooth vector".
*   **Quality Boosters**: "4k", "8k", "masterpiece", "trending on artstation".
*   **Negative Prompts**: What to avoid (blurry, distorted, text).

All platform-specific prompts (Midjourney, DALL-E, Stable Diffusion, Flux) and the **Master Universal Prompt** are derived from this same 10-part structure.

---

## 📝 Tutorial 1: Turn a Blog Post into a Hero Image

**Scenario**: You've written a blog post about "The Future of Remote Work".

1.  **Copy Your Content**: Grab the introduction or a key paragraph from your post.
    > *Example*: "Remote work is no longer just a perk; it's a fundamental shift in how we operate. Teams are now distributed across time zones, relying on asynchronous communication and digital tools to stay connected..."
2.  **Paste into Blogsmith**: Go to the **From Text** tab and paste the text.
3.  **Configure Options**:
    *   **Prompt Budget**: Choose "Compact" for simple icons, "Balanced" for standard images, or "Rich" for detailed scenes.
    *   **Model Strategy**: Pick **Fast** (Gemini 2.5 Flash) or **Quality** (DeepSeek R1 v3.2 via NVIDIA NIM).
    *   **Brand Style**: Select a preset like "Minimalist Tech", "Warm & Cozy", or "Cyberpunk" to guide the aesthetic.
4.  **Generate**: Click the "Generate Prompts" button.
5.  **Review Quality**: Check the **Prompt Quality Score** card. If the score is low (under 7.0), look at the breakdown and suggestions to see what's missing.
6.  **Choose Your Platform**:
    *   **For Midjourney**: Use the **Midjourney** tab. It will give you a optimized string like:
        > `Modern home office setup with multiple monitors, comfortable ergonomic chair, golden hour sunlight streaming through window, lush indoor plants, cozy atmosphere, high resolution photography --ar 16:9 --v 6.0`
    *   **For DALL-E**: Use the **DALL-E** tab for a descriptive sentence suitable for ChatGPT or Bing Image Creator.
7.  **Create**: Copy the prompt and paste it into your image generation tool, or—if you are using Flux or Stable Diffusion 3.5—use the in-app **Generate** button to render an image directly.

---

## 🖼️ Tutorial 2: Fix a "Bad" Screenshot

**Scenario**: You have a rough sketch of a mobile app UI on a napkin, or a very ugly wireframe.

1.  **Capture**: Take a clear photo or screenshot of your rough draft.
2.  **Upload**: Go to the **From Screenshot** tab and upload the file.
3.  **Advanced Configuration** (Optional):
    *   Expand the **Advanced Configuration** accordion.
    *   **Model Strategy & AI Model**: Select **Fast** (Gemini 2.5 Flash) or **Quality** (DeepSeek R1 v3.2) depending on how much reasoning you need.
    *   **Image Type**: Specify if it's a "Dashboard", "Mobile App", "Landing Page", etc.
4.  **Analyze**: Click **Analyze & Generate Prompts**.
5.  **Review Verdict**:
    *   If it says **"Perfect"**, the AI thinks your image is already good enough to use!
    *   If it says **"Needs Edit"**, it has found room for improvement.
6.  **Get the "Preserve Base" Prompt**:
    *   The AI will generate a **Master Universal Prompt** that tells the image generator to **keep your layout** (buttons here, logo there) but **upgrade the style**.
    *   *Example Prompt*: `PRESERVE BASE: Mobile app login screen layout with logo at top and two input fields. STYLE UPGRADE: Glassmorphism design system, blurred background, gradient blue and purple buttons, white sleek typography, iOS 17 style...`
7.  **Iterate**: Use this prompt in a tool that supports Image-to-Image (Img2Img) like Stable Diffusion or Midjourney (using the image as a reference) to generate a polished version, or use the in-app image generation for supported models.

---

## ⚡ Advanced Features

### De-Vagueness Sanitization
The system automatically cleans up your prompts. If you write "make it look nice", the AI removes "nice" and replaces it with specific visual descriptors derived from the context. This prevents "generic" output.

### Conflict Resolution
The AI checks for contradictions. If your settings ask for "Minimalist" but your text describes a "cluttered, chaotic market scene", the **Conflict Resolver** will prioritize the visual style settings to ensure a coherent image.

### Debug Mode
For developers or curious users, check the terminal output when generating prompts. You'll see a `QUALITY_DEBUG` log that shows exactly how your prompt scored on each metric:
```
QUALITY_DEBUG { 
  completeness: 0.9, 
  specificity: 0.85, 
  coherence: 1.0, 
  length: 0.75, 
  overall: 8.9 
}
```

On the frontend, you also get:
*   A visual progress bar for the overall score.
*   A textual label (e.g., “Excellent (Ready)”, “Good (Works in most cases)”, “Needs Improvement”).
*   Suggestion chips that you can apply as quick fixes (e.g., “Add more environment detail”, “Clarify lighting/mood”).

---

## 💡 Pro Tips & Tricks

### 1. The "50 Character" Rule
The AI needs context to work its magic. Short queries like "office" won't yield great results. Try to provide at least 50 characters of context:
*   ❌ "Office desk"
*   ✅ "A cluttered but cozy developer's desk at night with three monitors displaying code, a mechanical keyboard, and a steaming mug of coffee."

### 2. Trust the Quality Score
*   **Score > 8.0**: Excellent. Ready to generate.
*   **Score 6.0 - 7.9**: Good. Will likely work well.
*   **Score < 6.0**: Needs improvement. Try adding more detail to your input text or selecting a "Rich" prompt budget.

### 3. Platform Specifics
*   **Midjourney**: Loves comma-separated lists of tags. We optimize for this automatically.
*   **DALL-E**: Loves natural language. "A photo of..." works best.
*   **Stable Diffusion**: Needs "Negative Prompts" to avoid bad hands/faces. Our Stable Diffusion tab includes a tailored negative prompt section.

### 4. Aspect Ratios
Check the "Aspect Ratio Suggestions" in the analysis result.
*   **16:9**: Best for blog headers and YouTube thumbnails.
*   **9:16**: Best for TikTok, Reels, and Stories.
*   **1:1**: Best for Instagram posts and Profile Pics.

---

## ❓ Troubleshooting

**Q: The prompt generated is too long?**
*   **A**: Some older models have token limits. Try using the "Midjourney" tab for a more concise version, or manually trim the "Mood" or "Story" sections. You can also select "Compact" in the Prompt Budget settings.

**Q: My screenshot analysis failed?**
*   **A**: Ensure the image is clear and under 4MB. The AI needs to be able to "read" the visual structure to help you.

**Q: Can I use this for Logo design?**
*   **A**: Yes! Upload a sketch of your logo concept in the "From Screenshot" tab, and the AI will help you describe it professionally for a vector artist or AI logo generator.
