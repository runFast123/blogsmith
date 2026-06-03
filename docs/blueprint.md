# **App Name**: Blogsmith AI

## Core Features:

- Content Input: Allows users to add content via text editor, file upload (.txt, .docx, .pdf), or screenshot upload (PNG/JPG).
- Image Input: Allows users to add images via AI generation, image upload, or screenshot upload.
- AI-Powered Text Extraction and Understanding: Uses OCR (Tesseract / Google Vision / AWS Textract) to extract text from screenshots and AI to summarize the extracted content, transforming screenshots into editable blog text and summaries.
- AI Image Analysis and Prompt Generation: Employs AI (GPT-4 Vision / Gemini Vision) to analyze images, provide descriptions and improvement suggestions, and generate new image prompts based on the analysis, allowing to recreate an image in a new style using Stable Diffusion / DALL·E / Sora / Grok.
- Prompt Generator: Automatically generates image prompts including negative prompts (optional) and aspect ratio suggestions.  The AI will function as a tool suggesting parameters suitable for different visual styles, based on content uploaded by the user.
- Social Media Ready Output: Generates and formats content suitable for Instagram (1:1), LinkedIn (1.91:1), and Twitter/X (16:9) and make downloadable content. Users can save and re-use generated images and social media copy
- Project Data Storage: Saves all projects content text, source type, timestamps, image assets, and AI prompts to simple data models in the backend

## Style Guidelines:

- Primary color: A vibrant blue (#29ABE2) to reflect intelligence and forward-thinking AI capabilities.
- Background color: Light blue (#E5F6FD), a desaturated version of the primary color, to provide a clean and calming backdrop.
- Accent color: A contrasting orange (#FF8C00), an analogous color, to highlight key CTAs and improve UI navigation. The colors' differences in saturation help it stand out against the calmer primary and background colors.
- Body font: 'PT Sans', sans-serif, providing a warm modern appearance suitable for body text; headline font: 'Playfair', sans-serif, for an elegant, fashionable feel in headlines
- Crisp, modern icons that visually represent different content sources and processing stages.
- Clean and intuitive layout with drag-and-drop functionality for easy content and image input.
- Subtle, smooth transitions to enhance user experience when processing content and generating outputs.