# Blogsmith AI - Intelligent Content & Image Analysis System

**Blogsmith AI** is a state-of-the-art content repurposing engine designed for marketers, designers, and content creators. It bridges the gap between written content and visual storytelling by using advanced Generative AI to craft industry-standard image prompts and even trigger image generation for supported models.

Whether you have a blog post that needs a hero image or a rough screenshot that needs a professional makeover, Blogsmith AI analyzes the semantic and visual context to generate copy-paste ready prompts for **Midjourney v6**, **DALL-E 3**, **Stable Diffusion XL**, and **Flux**. For some platforms (Flux and Stable Diffusion 3.5), it can call an API endpoint directly to render images from within the app.

---

## 🌟 Key Features

### 1. Intelligent Text-to-Image Analysis
*   **Semantic Understanding**: Goes beyond keyword extraction. The AI understands the *topic, tone, and context* of your text (e.g., distinguishing between a "corporate" vs. "playful" vibe).
*   **Session Prompting**: Uses a multi-step internal reasoning process (Basic Draft -> Gap Analysis -> Refinement -> Final Polish) to ensure high-quality output.
*   **Unified Analysis Pipeline**: Merges text and visual context into a coherent `UnifiedAnalysis` object, ensuring consistent understanding across all modalities.
*   **Result**: Returns a tailored prompt optimized for your specific content, not just a generic description.

### 2. Advanced Screenshot Enhancement ("Rx for Bad UI")
*   **Visual Structure Analysis**: Analyzes uploaded screenshots to understand their layout (e.g., "Dashboard layout with sidebar and main chart area").
*   **"Perfect" vs. "Needs Edit" Verdict**: Automatically judges if an image is production-ready.
*   **Structure Preservation**: If edits are needed, the AI generates prompts that **strictly preserve the base layout** while upgrading the visual style (e.g., "Keep the chart positioning, but change the style to Glassmorphism with a dark neon palette").

### 3. Multi-Model Support (DeepSeek & NVIDIA NIM)
The system integrates high-performance third-party models via **NVIDIA NIM API**:
*   **DeepSeek R1 (DeepSeek-V3.2)**: Advanced reasoning model (via OpenAI-compatible NVIDIA NIM) used for high-quality prompt generation and analysis.
*   **Qwen 3 (235B)**: Large-scale model for detailed and creative outputs.
*   **GLM 4.7**: Optimized for general-purpose tasks.
*   **Google Gemini 2.5 Flash**: Fast and efficient model for rapid analysis (default “fast” mode).

You can choose a **Model Strategy** in the UI (e.g., “Fast” using Gemini 2.5 Flash, or “Quality” using DeepSeek R1 v3.2) and the frontend will automatically select the right backend model.

### 4. Robust Quality Scoring & Optimization
*   **Automated Quality Scoring**: Every generated prompt is scored on Completeness, Specificity, Coherence, and Length Optimization.
*   **De-Vagueness Pass**: Automatically removes generic filler words ("nice", "good", "beautiful") to ensure specific, actionable descriptions.
*   **Conflict Resolution**: Detects and resolves contradictory style terms (e.g., removing "photorealistic" if "flat vector" is present).
*   **Smart Defaults**: Ensures minimal viable descriptions for optional components to prevent "completeness" penalties.
*   **Debug Visibility**: Detailed `QUALITY_DEBUG` logs in the terminal show exactly how each prompt was scored.
*   **UX Integration**: The frontend displays an overall score, per-dimension breakdown, and actionable suggestions to quickly improve prompts.

### 5. Multi-Platform Master Prompts
The system generates specialized prompts for the leading AI image generators:

| Platform | Optimization Strategy | Example Output |
| :--- | :--- | :--- |
| **Midjourney** | Short, high-signal phrases with parameters. | `Cyberpunk workspace, neon blue lighting, cinematic exposure --ar 16:9 --q 2 --s 750` |
| **DALL-E 3** | Natural, descriptive paragraphs. | `A photo-realistic wide shot of a futuristic workspace featuring neon blue lighting...` |
| **Stable Diffusion** | Weighted tags and negative prompts. | `(cyberpunk workspace:1.3), neon lighting, 8k, best quality, NEGATIVE: blurry, distorted` |
| **Flux** | Functional, detailed descriptions. | `Futuristic workspace with neon blue lighting. High contrast. Sharp focus.` |

Each platform-specific prompt is derived from a single **Master Universal Prompt** that is displayed in the UI and used as the “source of truth” for feedback and iteration.

### 6. In-App Image Generation (Flux & Stable Diffusion)
For certain platforms, Blogsmith AI can generate images directly from the browser by calling a dedicated API route:

*   **Flux** and **Stable Diffusion 3.5**:
    *   The UI exposes a “Generate with Flux” or “Generate with SD 3.5” button next to relevant prompts.
    *   These buttons call `/api/generate-image`, passing the model, prompt, aspect ratio, and style preset.
    *   The generated image is displayed inline, with options to open in a new tab or download.

This makes it easy to go from content → prompt → image without leaving the app.

### 7. Ten-Part Prompt Framework
Every generated prompt is built using a professional 10-part framework to ensure consistency and quality:
1.  **Subject**: The core focus.
2.  **Action/Context**: What is happening.
3.  **Environment**: Setting and background.
4.  **Mood/Story**: Emotional resonance.
5.  **Visual Style**: Artistic medium (e.g., "3D Render", "Oil Painting").
6.  **Lighting/Color**: Specific lighting cues (e.g., "Volumetric lighting").
7.  **Camera**: Lens and angle details.
8.  **Texture/Detail**: Surface materials.
9.  **Quality**: Rendering keywords.
10. **Constraints**: Negative prompts.

---

## 🛠️ Technical Architecture

### Tech Stack
*   **Frontend**: Next.js 15 (App Router), React 19, TailwindCSS, Shadcn UI.
*   **AI Engine**: Google Genkit (TypeScript AI SDK).
*   **Model Provider**: 
    *   Google Gemini Pro & Gemini Pro Vision (via Vertex AI or AI Studio).
    *   NVIDIA NIM API (for DeepSeek, Qwen, GLM).
*   **State Management**: React Hooks & Server-Side Actions.
*   **Validation**: Zod (Schema validation).
*   **Build Tool**: Turbopack (Next.js Dev Server).

### AI Flow
1.  **Input**: User sends text or image.
2.  **Genkit Flow**:
    *   `src/ai/flows/generate-image-prompts-from-text.ts`: Processes text using `GenerateImagePromptsFromTextFlow`.
    *   `src/ai/flows/generate-image-prompts-from-screenshot.ts`: Processes images using `GenerateImagePromptsFromScreenshotFlow`.
3.  **Unified Analysis**: Inputs are normalized into a `UnifiedAnalysis` object.
4.  **Prompt Generation**:
    *   **Conflict Resolution**: `detectAndResolveConflicts` ensures style consistency.
    *   **Sanitization**: `sanitizeComponent` cleans up vague language.
    *   **Formatting**: `PromptGenerator` formats components for each platform.
    *   **Scoring**: `QualityScorer` evaluates the final output.
5.  **Output**: JSON response with structured data, quality scores, and debug info is sent to the frontend.

---

## 🚀 Getting Started

### Prerequisites
*   Node.js v20.0.0 or higher.
*   A Google Cloud Project with Vertex AI API enabled OR a Google AI Studio API Key.
*   (Optional) NVIDIA NIM API Key for DeepSeek/Qwen support.

### Installation

1.  **Clone the Repository**:
    ```bash
    git clone https://github.com/runFast123/blogsmith.git
    cd blogsmith
    ```

2.  **Install Dependencies**:
    ```bash
    npm install
    ```

3.  **Environment Setup**:
    Copy `.env.example` to `.env.local` and fill in your values:
    ```bash
    cp .env.example .env.local
    ```
    ```env
    # Required: secret for signing auth JWTs.
    # Generate with: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
    AUTH_SECRET=your_generated_secret

    # Required: Google AI Studio key for the default Gemini model.
    GOOGLE_GENAI_API_KEY=your_api_key_here
    GEMINI_API_KEY=your_api_key_here

    # Optional: NVIDIA NIM API (for DeepSeek/Qwen/GLM/Kimi models)
    NVIDIA_API_KEY=your_nvidia_key_here

    # Optional: NVIDIA NIM keys for in-app image generation (Flux / SD 3.5)
    NVIDIA_API_KEY_FLUX=your_nvidia_flux_key
    NVIDIA_API_KEY_SD35=your_nvidia_sd35_key
    ```

4.  **Run Development Server**:
    ```bash
    npm run dev
    ```
    The app will be available at `http://localhost:9080`.

    A default admin account is seeded on first run:
    `admin@blogsmith.ai` / `Admin@123` — **change this password immediately**.

---

## 📖 User Guide

### Scenario A: You wrote a blog post
1.  Open the **"From Text"** tab.
2.  Paste your entire blog post or the specific section you need an image for.
3.  Select your desired **Prompt Budget** (Compact, Balanced, Rich).
4.  Choose a **Model Strategy** (Fast vs Quality) and optional AI model (e.g., Gemini Flash vs DeepSeek R1).
5.  (Optional) Choose a specific **Brand Style** (e.g., modern SaaS, minimal editorial) or **Image Type**.
6.  Click **Generate Prompts**.
7.  The system will analyze the text and give you tabs for **Master**, **Midjourney**, **DALL-E**, **Stable Diffusion**, **Flux**, and an optional **Design Brief**.
8.  Review the **Quality Score** card (overall score, breakdown, and suggestions).
9.  Select your preferred tool, copy the prompt (or click “Generate with Flux/SD 3.5” where available), and use it in your generator.

### Scenario B: You have a rough UI mockup
1.  Open the **"From Screenshot"** tab.
2.  Upload your screenshot (e.g., a hand-drawn wireframe or a basic dashboard).
3.  (Optional) Expand **Advanced Configuration** to select:
    *   A specific **AI Model** (e.g., DeepSeek R1 via NVIDIA NIM, Gemini 2.5 Flash).
    *   An **Image Type** (dashboard, mobile app, landing page, logo, etc.).
    *   Screenshot modes (e.g., redesign vs analysis) and color/brand options.
4.  Click **Analyze & Generate Prompts**.
5.  The AI will analyze the layout, suggest improvements while preserving structure, and output platform-specific prompts plus a Master Universal Prompt.
6.  Copy the generated prompt to your image generation tool, or trigger generation directly for supported platforms.

---

## 🤝 Contributing

We welcome contributions! Please see `CONTRIBUTING.md` for details on how to submit pull requests, report issues, and suggest improvements.

## 📄 License

This project is licensed under the MIT License - see the `LICENSE` file for details.
