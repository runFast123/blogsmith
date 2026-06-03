# AI-Powered Content and Image Analysis System with Master Prompt Generation

## Executive Summary

This document outlines the comprehensive design and implementation plan for an AI-powered system that analyzes content and images (including screenshots) to determine relevance and alignment, then generates industry-standard, production-ready prompts for professional image generation and editing. The system will be built using Django framework with integration of state-of-the-art vision-language models, OCR technology, and advanced prompt engineering techniques.

**System Capabilities:**
- Accept text content and images/screenshots as input
- Extract and analyze text from screenshots using OCR
- Compare content semantics with image context for relevance matching
- Generate professional, copy-paste ready prompts for image generation tools
- Provide actionable recommendations for image improvement
- Support multiple image generation platforms (Midjourney, DALL-E, Stable Diffusion, Flux, Adobe Firefly)

---

## Table of Contents

1. [Introduction](#introduction)
2. [System Architecture](#system-architecture)
3. [Database Design](#database-design)
4. [Core Components Implementation](#core-components-implementation)
5. [Prompt Generation Engine](#prompt-generation-engine)
6. [API Design](#api-design)
7. [Implementation Roadmap](#implementation-roadmap)
8. [Technical Implementation Details](#technical-implementation-details)
9. [Frontend Implementation](#frontend-implementation)
10. [Performance Optimization](#performance-optimization)
11. [Security Considerations](#security-considerations)
12. [Testing Strategy](#testing-strategy)
13. [Deployment](#deployment)
14. [Cost Estimation](#cost-estimation)
15. [Future Enhancements](#future-enhancements)

---

## Introduction

### Problem Statement

Content creators, marketers, and designers frequently face challenges in ensuring visual content aligns with textual messaging. Manual verification is time-consuming and subjective. Additionally, creating professional-grade prompts for AI image generation requires expertise in prompt engineering that most users lack.

### Solution Overview

Our system automates the content-image analysis workflow by leveraging advanced AI models to:

- Understand semantic meaning of both text and images
- Evaluate alignment between content and visuals
- Generate platform-specific, industry-standard prompts
- Provide detailed recommendations for visual improvements

### Technology Stack

**Backend Framework:** Django 5.0+

**Database:** PostgreSQL with vector extension for embeddings

**AI/ML Components:**
- Vision-Language Models (GPT-4 Vision, Claude 3.5 Sonnet, or Gemini Pro Vision)
- OCR Engine (Tesseract with pytesseract, or EasyOCR)
- Embedding Models (OpenAI embeddings or Voyage AI)
- Image Analysis (Pillow, OpenCV)

**API Integrations:**
- OpenAI API (GPT-4 Vision)
- Anthropic API (Claude Vision)
- Google Vertex AI (optional)
- Hugging Face Inference API (open-source alternatives)

**Frontend:** Django Templates with HTMX for interactivity, TailwindCSS for styling

**Infrastructure:** Docker, Celery for async tasks, Redis for caching and task queue

---

## System Architecture

### High-Level Architecture

The system follows a modular, microservices-inspired architecture within Django:

1. **Input Layer**: Handles file uploads and text input
2. **Processing Layer**: OCR extraction, content analysis, image understanding
3. **Analysis Layer**: Semantic comparison and relevance scoring
4. **Generation Layer**: Prompt generation with platform-specific optimization
5. **Output Layer**: Results presentation and prompt delivery

### Component Architecture

**Django Apps Structure:**

- **core/**: Base models, utilities, custom management commands
- **content_analyzer/**: Text processing and semantic analysis
- **image_analyzer/**: Image processing, OCR, visual understanding
- **relevance_matcher/**: Content-image alignment scoring
- **prompt_generator/**: Master prompt creation engine
- **api/**: REST API endpoints (Django REST Framework)
- **web/**: Frontend views and templates

### Data Flow

1. User uploads content (text) and image/screenshot
2. System validates and stores files temporarily
3. Celery task initiated for async processing
4. OCR extracts text from images (if screenshot)
5. Vision-language model analyzes image content
6. Content analyzer processes text input
7. Relevance matcher compares embeddings and semantic meaning
8. System generates relevance score and mismatch detection
9. Prompt generator creates platform-specific prompts
10. Results returned to user with downloadable prompts

---

## Database Design

### Core Models

**Project Model:**

```python
class Project(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES)
```

**ContentInput Model:**

```python
class ContentInput(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE)
    content_text = models.TextField()
    content_type = models.CharField(max_length=50)
    extracted_keywords = models.JSONField(default=list)
    semantic_embedding = models.JSONField(null=True)
    created_at = models.DateTimeField(auto_now_add=True)
```

**ImageInput Model:**

```python
class ImageInput(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE)
    image_file = models.ImageField(upload_to='uploads/images/')
    image_type = models.CharField(max_length=20)
    is_screenshot = models.BooleanField(default=False)
    ocr_text = models.TextField(blank=True)
    visual_description = models.TextField(blank=True)
    visual_embedding = models.JSONField(null=True)
    detected_objects = models.JSONField(default=list)
    color_palette = models.JSONField(default=list)
    image_dimensions = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)
```

**RelevanceAnalysis Model:**

```python
class RelevanceAnalysis(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE)
    content_input = models.ForeignKey(ContentInput, on_delete=models.CASCADE)
    image_input = models.ForeignKey(ImageInput, on_delete=models.CASCADE)
    relevance_score = models.FloatField()
    is_aligned = models.BooleanField()
    mismatch_details = models.JSONField(default=dict)
    improvement_suggestions = models.JSONField(default=list)
    analysis_metadata = models.JSONField(default=dict)
    analyzed_at = models.DateTimeField(auto_now_add=True)
```

**GeneratedPrompt Model:**

```python
class GeneratedPrompt(models.Model):
    relevance_analysis = models.ForeignKey(RelevanceAnalysis, on_delete=models.CASCADE)
    platform = models.CharField(max_length=50)
    prompt_text = models.TextField()
    prompt_structure = models.JSONField()
    negative_prompts = models.TextField(blank=True)
    parameters = models.JSONField(default=dict)
    prompt_quality_score = models.FloatField(default=0.0)
    created_at = models.DateTimeField(auto_now_add=True)
```

### Database Schema Overview

| Table | Purpose | Key Relationships |
|-------|---------|------------------|
| projects | Main project container | User (FK) |
| content_inputs | Text content storage | Project (FK) |
| image_inputs | Image/screenshot storage | Project (FK) |
| relevance_analyses | Analysis results | Content, Image (FK) |
| generated_prompts | Generated prompts | RelevanceAnalysis (FK) |
| prompt_templates | Reusable templates | Platform-specific |
| user_preferences | User settings | User (FK) |

---

## Core Components Implementation

### 1. Content Analyzer Module

**Location:** `content_analyzer/services.py`

**Responsibilities:**
- Extract key concepts and entities from text
- Generate semantic embeddings
- Identify primary themes and topics
- Detect content tone and style

**Implementation:**

```python
class ContentAnalyzerService:
    def __init__(self):
        self.nlp_model = load_nlp_model()
        self.embedding_client = initialize_embedding_client()
    
    def analyze_content(self, text: str) -> dict:
        """
        Comprehensive content analysis
        Returns: dict with keywords, entities, themes, embedding
        """
        keywords = self.extract_keywords(text)
        entities = self.extract_entities(text)
        themes = self.identify_themes(text)
        embedding = self.generate_embedding(text)
        tone = self.analyze_tone(text)
        
        return {
            'keywords': keywords,
            'entities': entities,
            'themes': themes,
            'embedding': embedding,
            'tone': tone,
            'word_count': len(text.split())
        }
    
    def extract_keywords(self, text: str) -> list:
        """Extract important keywords using TF-IDF or KeyBERT"""
        from sklearn.feature_extraction.text import TfidfVectorizer
        
        # Simple TF-IDF implementation
        vectorizer = TfidfVectorizer(max_features=10, stop_words='english')
        try:
            vectors = vectorizer.fit_transform([text])
            keywords = vectorizer.get_feature_names_out()
            return list(keywords)
        except:
            return text.split()[:10]
    
    def generate_embedding(self, text: str) -> list:
        """Generate semantic embedding vector"""
        import openai
        
        response = openai.Embedding.create(
            model="text-embedding-3-large",
            input=text
        )
        return response['data'][0]['embedding']
```

### 2. Image Analyzer Module

**Location:** `image_analyzer/services.py`

**Responsibilities:**
- OCR text extraction from screenshots
- Visual content understanding using vision models
- Object detection and scene analysis
- Color palette extraction
- Style and composition analysis

**Implementation:**

```python
class ImageAnalyzerService:
    def __init__(self):
        self.ocr_engine = initialize_ocr()
        self.vision_model = initialize_vision_model()
        self.object_detector = initialize_object_detection()
    
    def analyze_image(self, image_path: str, is_screenshot: bool) -> dict:
        """
        Comprehensive image analysis
        Returns: dict with OCR text, description, objects, colors
        """
        ocr_text = ""
        if is_screenshot:
            ocr_text = self.extract_text_from_image(image_path)
        
        visual_description = self.get_visual_description(image_path)
        detected_objects = self.detect_objects(image_path)
        color_palette = self.extract_color_palette(image_path)
        composition = self.analyze_composition(image_path)
        style_features = self.analyze_style(image_path)
        
        return {
            'ocr_text': ocr_text,
            'visual_description': visual_description,
            'detected_objects': detected_objects,
            'color_palette': color_palette,
            'composition': composition,
            'style_features': style_features
        }
    
    def extract_text_from_image(self, image_path: str) -> str:
        """OCR extraction using Tesseract or EasyOCR"""
        import pytesseract
        from PIL import Image
        
        image = Image.open(image_path)
        text = pytesseract.image_to_string(image)
        return text.strip()
    
    def get_visual_description(self, image_path: str) -> str:
        """Use vision-language model for detailed description"""
        import openai
        import base64
        
        with open(image_path, 'rb') as image_file:
            image_data = base64.b64encode(image_file.read()).decode('utf-8')
        
        response = openai.ChatCompletion.create(
            model="gpt-4-vision-preview",
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": "Describe this image in detail, including objects, setting, mood, composition, and visual style."
                        },
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:image/jpeg;base64,{image_data}"
                            }
                        }
                    ]
                }
            ],
            max_tokens=1000
        )
        
        return response.choices[0].message.content
    
    def extract_color_palette(self, image_path: str) -> list:
        """Extract dominant colors from image"""
        from PIL import Image
        import numpy as np
        from sklearn.cluster import KMeans
        
        image = Image.open(image_path)
        image = image.resize((150, 150))
        image_array = np.array(image)
        pixels = image_array.reshape(-1, 3)
        
        kmeans = KMeans(n_clusters=5, random_state=42)
        kmeans.fit(pixels)
        
        colors = kmeans.cluster_centers_.astype(int)
        return [f"rgb({c[0]}, {c[1]}, {c[2]})" for c in colors]
```

### 3. Relevance Matcher Module

**Location:** `relevance_matcher/services.py`

**Responsibilities:**
- Compare semantic embeddings
- Calculate relevance scores
- Detect mismatches between content and image
- Generate improvement suggestions

**Implementation:**

```python
class RelevanceMatcherService:
    def __init__(self):
        self.similarity_threshold = 0.75
    
    def calculate_relevance(self, content_data: dict, image_data: dict) -> dict:
        """
        Calculate relevance between content and image
        Returns: relevance score, alignment status, mismatch details
        """
        # Semantic similarity using embeddings
        embedding_similarity = self.cosine_similarity(
            content_data['embedding'],
            image_data['visual_embedding']
        )
        
        # Keyword overlap analysis
        keyword_overlap = self.calculate_keyword_overlap(
            content_data['keywords'],
            image_data['detected_objects']
        )
        
        # Tone and style alignment
        style_alignment = self.compare_styles(
            content_data['tone'],
            image_data['style_features']
        )
        
        # Weighted relevance score
        relevance_score = (
            embedding_similarity * 0.5 +
            keyword_overlap * 0.3 +
            style_alignment * 0.2
        )
        
        is_aligned = relevance_score >= self.similarity_threshold
        
        mismatch_details = self.identify_mismatches(
            content_data, image_data, relevance_score
        )
        
        improvements = self.generate_improvement_suggestions(
            content_data, image_data, mismatch_details
        )
        
        return {
            'relevance_score': relevance_score,
            'is_aligned': is_aligned,
            'mismatch_details': mismatch_details,
            'improvement_suggestions': improvements,
            'scores_breakdown': {
                'embedding_similarity': embedding_similarity,
                'keyword_overlap': keyword_overlap,
                'style_alignment': style_alignment
            }
        }
    
    def cosine_similarity(self, embedding1: list, embedding2: list) -> float:
        """Calculate cosine similarity between embeddings"""
        import numpy as np
        
        vec1 = np.array(embedding1)
        vec2 = np.array(embedding2)
        
        cosine_sim = np.dot(vec1, vec2) / (np.linalg.norm(vec1) * np.linalg.norm(vec2))
        
        return float(cosine_sim)
    
    def identify_mismatches(self, content_data: dict, image_data: dict, score: float) -> dict:
        """Identify specific mismatches"""
        mismatches = {
            'missing_elements': [],
            'inconsistent_tone': False,
            'conflicting_themes': [],
            'style_mismatch': False
        }
        
        # Check for missing key content elements in image
        content_keywords = set(content_data['keywords'])
        image_objects = set(image_data['detected_objects'])
        
        missing = content_keywords - image_objects
        if missing:
            mismatches['missing_elements'] = list(missing)
        
        return mismatches
    
    def generate_improvement_suggestions(self, content_data: dict, image_data: dict, mismatches: dict) -> list:
        """Generate actionable improvement suggestions"""
        suggestions = []
        
        if mismatches['missing_elements']:
            suggestions.append(
                f"Include visual representation of: {', '.join(mismatches['missing_elements'][:3])}"
            )
        
        if mismatches['style_mismatch']:
            suggestions.append(
                f"Align visual style with {content_data['tone']} tone"
            )
        
        # Add color palette suggestions
        suggestions.append(
            "Consider using complementary colors that reinforce the message"
        )
        
        return suggestions
```

---

## Prompt Generation Engine

### Master Prompt Template Structure

Industry-standard prompts follow this 10-part framework:

1. **Subject Definition**: Main focus with 2-4 characteristics
2. **Action and Context**: What subject is doing and purpose
3. **Environment and Setting**: Location, time of day, surroundings
4. **Mood and Story**: Emotion and implied narrative
5. **Visual Style and References**: Genre, era, medium, artistic influences
6. **Lighting and Color**: Lighting type, direction, color palette, grading
7. **Camera and Composition**: Lens, shot type, angle, framing, depth of field
8. **Detail and Texture Control**: Materials, surface details, texture cues
9. **Quality and Realism Control**: Realism level, sharpness, fidelity, polish
10. **Negative Constraints**: Elements to avoid (artifacts, distortions)

### Implementation

**Location:** `prompt_generator/services.py`

```python
class PromptGeneratorService:
    def __init__(self):
        self.prompt_templates = self.load_prompt_templates()
        self.platform_configs = self.load_platform_configs()
    
    def generate_master_prompt(
        self,
        content_data: dict,
        image_data: dict,
        relevance_analysis: dict,
        platform: str = 'midjourney'
    ) -> dict:
        """
        Generate comprehensive master prompt
        Returns: structured prompt with all components
        """
        # Determine if we're improving existing image or creating new
        mode = 'improvement' if relevance_analysis['is_aligned'] else 'creation'
        
        prompt_components = {
            'subject': self.generate_subject_definition(content_data, image_data),
            'action_context': self.generate_action_context(content_data),
            'environment': self.generate_environment_setting(content_data, image_data),
            'mood_story': self.generate_mood_story(content_data),
            'visual_style': self.generate_visual_style(content_data, image_data),
            'lighting_color': self.generate_lighting_color(content_data, image_data),
            'camera_composition': self.generate_camera_composition(image_data),
            'detail_texture': self.generate_detail_texture(content_data),
            'quality_realism': self.generate_quality_realism(),
            'negative_constraints': self.generate_negative_constraints(relevance_analysis)
        }
        
        # Platform-specific formatting
        formatted_prompt = self.format_for_platform(prompt_components, platform)
        
        # Generate parameters
        parameters = self.generate_parameters(platform, prompt_components)
        
        return {
            'platform': platform,
            'mode': mode,
            'prompt_text': formatted_prompt,
            'prompt_components': prompt_components,
            'negative_prompts': prompt_components['negative_constraints'],
            'parameters': parameters,
            'estimated_quality_score': self.estimate_quality_score(prompt_components)
        }
    
    def generate_subject_definition(self, content_data: dict, image_data: dict) -> str:
        """Generate subject definition with key characteristics"""
        keywords = content_data['keywords'][:4]
        
        if image_data.get('detected_objects'):
            primary_object = image_data['detected_objects'][0]
        else:
            primary_object = keywords[0] if keywords else "subject"
        
        characteristics = ", ".join(keywords[:3])
        
        return f"{primary_object} with {characteristics}"
    
    def format_for_platform(self, components: dict, platform: str) -> str:
        """Format prompt according to platform requirements"""
        if platform == 'midjourney':
            return self.format_midjourney_prompt(components)
        elif platform == 'dalle':
            return self.format_dalle_prompt(components)
        elif platform == 'stable_diffusion':
            return self.format_stable_diffusion_prompt(components)
        elif platform == 'flux':
            return self.format_flux_prompt(components)
        else:
            return self.format_universal_prompt(components)
    
    def format_midjourney_prompt(self, components: dict) -> str:
        """
        Midjourney V7 prefers short, high-signal phrases
        Format: subject, medium, mood, lighting, camera
        """
        prompt_parts = [
            components['subject'],
            components['visual_style'].split(',')[0],
            components['mood_story'].split(',')[0],
            components['lighting_color'].split(',')[0],
            components['camera_composition'].split(',')[0],
            components['detail_texture']
        ]
        
        prompt = ", ".join([part.strip() for part in prompt_parts if part])
        prompt += " --q 2 --s 750 --ar 16:9"
        
        return prompt
    
    def format_dalle_prompt(self, components: dict) -> str:
        """
        DALL-E 3 / ChatGPT works best with natural paragraphs
        """
        prompt = f"""{components['subject']} in {components['environment']}.
        {components['action_context']}. The scene has {components['mood_story']}.
        Visual style: {components['visual_style']}.
        Lighting: {components['lighting_color']}.
        Composition: {components['camera_composition']}.
        Details: {components['detail_texture']}.
        Quality: {components['quality_realism']}."""
        
        return " ".join(prompt.split())
    
    def format_stable_diffusion_prompt(self, components: dict) -> str:
        """
        Stable Diffusion uses weighted keywords with emphasis
        """
        prompt = f"""({components['subject']}:1.3), {components['action_context']},
        {components['environment']}, {components['mood_story']},
        {components['visual_style']}, {components['lighting_color']},
        {components['camera_composition']}, {components['detail_texture']},
        ({components['quality_realism']}:1.2)"""
        
        return prompt.strip()
    
    def format_flux_prompt(self, components: dict) -> str:
        """
        Flux prefers natural language descriptions
        """
        prompt = f"""{components['subject']} {components['action_context']} 
        in {components['environment']}. {components['visual_style']}. 
        {components['lighting_color']}. {components['camera_composition']}. 
        {components['quality_realism']}."""
        
        return " ".join(prompt.split())
```

### Platform-Specific Prompt Templates

**Midjourney V7 Template:**
```
[subject with key attributes], [primary medium/style], [mood],
[lighting type], [camera angle], [detail level] --q 2 --s 750 --ar 16:9
```

**DALL-E 3 / ChatGPT Template:**
```
A [style] [medium] of [detailed subject description] [action/pose].
The scene takes place in [environment] during [time of day].
The mood is [emotion/atmosphere]. Shot with [camera details],
using [lighting description]. The color palette features [colors].
High quality, [specific technical details].
```

**Stable Diffusion 3.5 Template:**
```
(main subject:1.3), [action], [environment], [style keywords],
[lighting], [composition], [quality modifiers:1.2]
Negative prompt: [unwanted elements]
```

**Flux Template:**
```
[Subject] [doing action] in [setting]. [Style descriptor].
[Lighting]. [Camera angle]. [Quality/detail level].
```

**Adobe Firefly Template:**
```
[Detailed subject], [specific setting], [artistic style],
[lighting description], [color palette], [composition],
[texture details], professional quality
```

---

## API Design

### REST API Endpoints

**Project Management:**
```
POST   /api/projects/                 Create new project
GET    /api/projects/                 List user projects
GET    /api/projects/{id}/            Get project details
PUT    /api/projects/{id}/            Update project
DELETE /api/projects/{id}/            Delete project
```

**Content Analysis:**
```
POST   /api/projects/{id}/content/    Upload content text
GET    /api/projects/{id}/content/    Get content analysis
POST   /api/projects/{id}/images/     Upload image/screenshot
GET    /api/projects/{id}/images/     List project images
```

**Analysis and Matching:**
```
POST   /api/projects/{id}/analyze/    Run relevance analysis
GET    /api/analysis/{id}/            Get analysis results
GET    /api/analysis/{id}/report/     Download detailed report
```

**Prompt Generation:**
```
POST   /api/analysis/{id}/generate-prompts/   Generate prompts
GET    /api/prompts/{id}/                      Get generated prompt
GET    /api/prompts/templates/                 List prompt templates
POST   /api/prompts/{id}/regenerate/           Regenerate with params
```

### Request/Response Examples

**Upload Content and Image:**

Request:
```json
POST /api/projects/{id}/content/
{
    "content_text": "Sustainable fashion brand promoting eco-friendly materials and ethical manufacturing...",
    "content_type": "marketing_copy"
}
```

Response:
```json
{
    "id": 123,
    "project_id": 45,
    "content_text": "Sustainable fashion brand...",
    "extracted_keywords": ["sustainable", "fashion", "eco-friendly", "ethical"],
    "themes": ["sustainability", "ethics", "fashion"],
    "created_at": "2026-01-30T12:00:00Z"
}
```

**Run Analysis:**

Request:
```json
POST /api/projects/{id}/analyze/
{
    "content_id": 123,
    "image_id": 456
}
```

Response:
```json
{
    "id": 789,
    "relevance_score": 0.68,
    "is_aligned": false,
    "mismatch_details": {
        "missing_elements": ["eco-friendly materials", "sustainable"],
        "style_mismatch": true
    },
    "improvement_suggestions": [
        "Include visible sustainable materials like organic cotton or recycled fabrics",
        "Add natural, earthy tones to reflect eco-friendly theme",
        "Show ethical manufacturing environment or artisan craftsmanship"
    ],
    "analyzed_at": "2026-01-30T12:01:00Z"
}
```

**Generate Prompts:**

Request:
```json
POST /api/analysis/{id}/generate-prompts/
{
    "platforms": ["midjourney", "dalle", "stable_diffusion"]
}
```

Response:
```json
{
    "prompts": [
        {
            "platform": "midjourney",
            "prompt_text": "Sustainable fashion lifestyle, organic cotton garments, earth tones, natural lighting, artisan workshop background, eco-friendly aesthetic, professional product photography, warm golden hour light --q 2 --s 750 --ar 16:9",
            "parameters": {
                "quality": 2,
                "stylize": 750,
                "aspect_ratio": "16:9"
            }
        },
        {
            "platform": "dalle",
            "prompt_text": "A professional lifestyle photograph of sustainable fashion featuring organic cotton garments in earth tones. The scene takes place in an artisan workshop with natural materials visible in the background. Warm golden hour lighting creates an inviting, eco-friendly aesthetic. Shot with professional photography equipment, shallow depth of field. High quality, detailed textures showing fabric sustainability.",
            "parameters": {}
        }
    ]
}
```

---

## Implementation Roadmap

### Phase 1: Core Infrastructure (Weeks 1-2)

- Set up Django project structure
- Configure PostgreSQL database
- Set up Docker development environment
- Implement user authentication and authorization
- Create base models and migrations
- Set up Celery for async tasks
- Configure Redis for caching

### Phase 2: Content and Image Analysis (Weeks 3-4)

- Implement content analyzer service
- Integrate OCR engine (Tesseract/EasyOCR)
- Set up vision-language model integration
- Implement image analyzer service
- Create object detection pipeline
- Build color palette extraction
- Implement semantic embedding generation

### Phase 3: Relevance Matching (Week 5)

- Implement relevance matcher service
- Build similarity calculation algorithms
- Create mismatch detection logic
- Implement improvement suggestion generator
- Add scoring and threshold configuration

### Phase 4: Prompt Generation Engine (Weeks 6-7)

- Build prompt generator service
- Create prompt template library
- Implement platform-specific formatters
- Build component generators for each prompt section
- Add parameter optimization logic
- Create prompt quality scoring

### Phase 5: API and Frontend (Weeks 8-9)

- Build REST API endpoints
- Create API documentation
- Build frontend upload interface
- Create results visualization dashboard
- Implement prompt download and copy functionality
- Add project management UI

### Phase 6: Testing and Optimization (Week 10)

- Unit testing for all services
- Integration testing
- Load testing and performance optimization
- UI/UX refinement
- Security audit
- Documentation completion

---

## Technical Implementation Details

### OCR Implementation

**Using Tesseract (Free, Multi-language):**

```python
# settings.py
TESSERACT_CMD = '/usr/bin/tesseract'

# image_analyzer/ocr.py
import pytesseract
from PIL import Image

class OCRService:
    def extract_text(self, image_path: str, languages: list = ['eng']) -> dict:
        """
        Extract text from image with confidence scores
        """
        image = Image.open(image_path)
        
        # Preprocess image for better OCR
        image = self.preprocess_image(image)
        
        # Extract text with details
        config = f'--oem 3 --psm 6 -l {"+".join(languages)}'
        data = pytesseract.image_to_data(image, config=config, output_type=pytesseract.Output.DICT)
        
        text = pytesseract.image_to_string(image, config=config)
        
        return {
            'text': text.strip(),
            'confidence': self.calculate_average_confidence(data),
            'word_count': len([w for w in data['text'] if w.strip()]),
            'languages': languages
        }
    
    def preprocess_image(self, image: Image) -> Image:
        """Image preprocessing for better OCR accuracy"""
        # Convert to grayscale
        image = image.convert('L')
        
        # Optional: Apply thresholding, noise reduction
        # Using Pillow ImageEnhance or OpenCV
        
        return image
```

### Vision-Language Model Integration

**Using OpenAI GPT-4 Vision:**

```python
# image_analyzer/vision_models.py
import openai
import base64

class GPT4VisionService:
    def __init__(self):
        openai.api_key = settings.OPENAI_API_KEY
    
    def analyze_image(self, image_path: str, prompt: str) -> dict:
        """
        Analyze image using GPT-4 Vision
        """
        with open(image_path, 'rb') as image_file:
            image_data = base64.b64encode(image_file.read()).decode('utf-8')
        
        response = openai.ChatCompletion.create(
            model="gpt-4-vision-preview",
            messages=[
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": prompt},
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:image/jpeg;base64,{image_data}"
                            }
                        }
                    ]
                }
            ],
            max_tokens=1000
        )
        
        return {
            'description': response.choices[0].message.content,
            'model': 'gpt-4-vision',
            'tokens_used': response.usage.total_tokens
        }
```

**Using Claude 3.5 Sonnet Vision:**

```python
import anthropic

class ClaudeVisionService:
    def __init__(self):
        self.client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
    
    def analyze_image(self, image_path: str, prompt: str) -> dict:
        """
        Analyze image using Claude Vision
        """
        with open(image_path, 'rb') as image_file:
            image_data = base64.b64encode(image_file.read()).decode('utf-8')
        
        message = self.client.messages.create(
            model="claude-3-5-sonnet-20241022",
            max_tokens=1024,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "image",
                            "source": {
                                "type": "base64",
                                "media_type": "image/jpeg",
                                "data": image_data
                            }
                        },
                        {
                            "type": "text",
                            "text": prompt
                        }
                    ]
                }
            ]
        )
        
        return {
            'description': message.content[0].text,
            'model': 'claude-3-5-sonnet',
            'tokens_used': message.usage.input_tokens + message.usage.output_tokens
        }
```

### Semantic Embedding Generation

**Using OpenAI Embeddings:**

```python
# content_analyzer/embeddings.py
import openai

class EmbeddingService:
    def __init__(self):
        openai.api_key = settings.OPENAI_API_KEY
        self.model = "text-embedding-3-large"
    
    def generate_embedding(self, text: str) -> list:
        """
        Generate semantic embedding for text
        """
        response = openai.Embedding.create(
            model=self.model,
            input=text
        )
        
        return response['data'][0]['embedding']
    
    def cosine_similarity(self, embedding1: list, embedding2: list) -> float:
        """
        Calculate cosine similarity between embeddings
        """
        import numpy as np
        
        vec1 = np.array(embedding1)
        vec2 = np.array(embedding2)
        
        cosine_sim = np.dot(vec1, vec2) / (np.linalg.norm(vec1) * np.linalg.norm(vec2))
        
        return float(cosine_sim)
```

### Celery Task Implementation

**Async Processing:**

```python
# tasks.py
from celery import shared_task
from .services import (
    ContentAnalyzerService,
    ImageAnalyzerService,
    RelevanceMatcherService,
    PromptGeneratorService
)

@shared_task
def analyze_project_async(project_id: int, content_id: int, image_id: int):
    """
    Run complete analysis pipeline asynchronously
    """
    # Initialize services
    content_analyzer = ContentAnalyzerService()
    image_analyzer = ImageAnalyzerService()
    relevance_matcher = RelevanceMatcherService()
    prompt_generator = PromptGeneratorService()
    
    # Get objects
    project = Project.objects.get(id=project_id)
    content = ContentInput.objects.get(id=content_id)
    image = ImageInput.objects.get(id=image_id)
    
    # Analyze content
    content_analysis = content_analyzer.analyze_content(content.content_text)
    content.extracted_keywords = content_analysis['keywords']
    content.semantic_embedding = content_analysis['embedding']
    content.save()
    
    # Analyze image
    image_analysis = image_analyzer.analyze_image(
        image.image_file.path,
        image.is_screenshot
    )
    image.ocr_text = image_analysis['ocr_text']
    image.visual_description = image_analysis['visual_description']
    image.detected_objects = image_analysis['detected_objects']
    image.color_palette = image_analysis['color_palette']
    image.save()
    
    # Calculate relevance
    relevance_data = relevance_matcher.calculate_relevance(
        content_analysis,
        image_analysis
    )
    
    # Create analysis record
    analysis = RelevanceAnalysis.objects.create(
        project=project,
        content_input=content,
        image_input=image,
        relevance_score=relevance_data['relevance_score'],
        is_aligned=relevance_data['is_aligned'],
        mismatch_details=relevance_data['mismatch_details'],
        improvement_suggestions=relevance_data['improvement_suggestions'],
        analysis_metadata=relevance_data['scores_breakdown']
    )
    
    # Generate prompts for multiple platforms
    platforms = ['midjourney', 'dalle', 'stable_diffusion', 'flux']
    
    for platform in platforms:
        prompt_data = prompt_generator.generate_master_prompt(
            content_analysis,
            image_analysis,
            relevance_data,
            platform
        )
        
        GeneratedPrompt.objects.create(
            relevance_analysis=analysis,
            platform=platform,
            prompt_text=prompt_data['prompt_text'],
            prompt_structure=prompt_data['prompt_components'],
            negative_prompts=prompt_data['negative_prompts'],
            parameters=prompt_data['parameters'],
            prompt_quality_score=prompt_data['estimated_quality_score']
        )
    
    # Update project status
    project.status = 'completed'
    project.save()
    
    return {
        'project_id': project_id,
        'analysis_id': analysis.id,
        'status': 'completed'
    }
```

---

## Frontend Implementation

### Upload Interface HTML

```html
<div class="upload-container">
    <h1>New Analysis Project</h1>
    
    <form id="upload-form" method="post" enctype="multipart/form-data">
        {% csrf_token %}
        
        <div class="form-section">
            <label for="content-text">Content Text</label>
            <textarea id="content-text" name="content_text" 
                      placeholder="Paste your content here..." 
                      rows="8" required></textarea>
        </div>
        
        <div class="form-section">
            <label for="image-upload">Image or Screenshot</label>
            <input type="file" id="image-upload" name="image_file" 
                   accept="image/*" required>
            
            <div class="checkbox">
                <input type="checkbox" id="is-screenshot" name="is_screenshot">
                <label for="is-screenshot">This is a screenshot (extract text)</label>
            </div>
        </div>
        
        <div class="preview-section" id="preview-section" style="display:none;">
            <h3>Preview</h3>
            <img id="image-preview" src="" alt="Image preview">
        </div>
        
        <button type="submit" class="btn-primary">Analyze Content & Image</button>
    </form>
</div>

<script>
    // Image preview
    document.getElementById('image-upload').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                document.getElementById('image-preview').src = e.target.result;
                document.getElementById('preview-section').style.display = 'block';
            };
            reader.readAsDataURL(file);
        }
    });
    
    // Form submission
    document.getElementById('upload-form').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        
        fetch('/api/projects/create-and-analyze/', {
            method: 'POST',
            body: formData,
            headers: {
                'X-CSRFToken': document.querySelector('[name=csrfmiddlewaretoken]').value
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.status === 'processing') {
                window.location.href = `/projects/${data.project_id}/results/`;
            }
        });
    });
</script>
```

### Results Dashboard HTML

```html
<div class="results-container">
    <div class="analysis-summary">
        <h2>Analysis Results</h2>
        
        <div class="score-card">
            <h3>Relevance Score</h3>
            <div class="score-display">
                <div class="score-circle" data-score="{{ analysis.relevance_score }}">
                    {{ analysis.relevance_score|floatformat:2 }}
                </div>
            </div>
            <p class="alignment-status {% if analysis.is_aligned %}aligned{% else %}misaligned{% endif %}">
                {% if analysis.is_aligned %}
                    ✓ Content and image are well-aligned
                {% else %}
                    ⚠ Improvements recommended
                {% endif %}
            </p>
        </div>
        
        {% if not analysis.is_aligned %}
        <div class="mismatch-details">
            <h3>Identified Mismatches</h3>
            <ul>
                {% for element in analysis.mismatch_details.missing_elements %}
                <li>Missing: {{ element }}</li>
                {% endfor %}
                
                {% if analysis.mismatch_details.style_mismatch %}
                <li>Style inconsistency detected</li>
                {% endif %}
            </ul>
        </div>
        
        <div class="improvement-suggestions">
            <h3>Improvement Suggestions</h3>
            <ul>
                {% for suggestion in analysis.improvement_suggestions %}
                <li>{{ suggestion }}</li>
                {% endfor %}
            </ul>
        </div>
        {% endif %}
    </div>
    
    <div class="generated-prompts">
        <h2>Generated Master Prompts</h2>
        
        {% for prompt in prompts %}
        <div class="prompt-card">
            <div class="prompt-header">
                <h3>{{ prompt.platform|title }}</h3>
                <span class="quality-score">Quality: {{ prompt.prompt_quality_score|floatformat:1 }}/10</span>
            </div>
            
            <div class="prompt-content">
                <pre>{{ prompt.prompt_text }}</pre>
            </div>
            
            {% if prompt.negative_prompts %}
            <div class="negative-prompts">
                <h4>Negative Prompts:</h4>
                <pre>{{ prompt.negative_prompts }}</pre>
            </div>
            {% endif %}
            
            {% if prompt.parameters %}
            <div class="parameters">
                <h4>Parameters:</h4>
                <code>{{ prompt.parameters|json }}</code>
            </div>
            {% endif %}
            
            <div class="prompt-actions">
                <button class="btn-copy" data-prompt-id="{{ prompt.id }}">
                    Copy Prompt
                </button>
                <button class="btn-download" data-prompt-id="{{ prompt.id }}">
                    Download
                </button>
            </div>
        </div>
        {% endfor %}
    </div>
</div>

<script>
    // Copy to clipboard functionality
    document.querySelectorAll('.btn-copy').forEach(button => {
        button.addEventListener('click', function() {
            const promptText = this.closest('.prompt-card').querySelector('pre').textContent;
            
            navigator.clipboard.writeText(promptText).then(() => {
                this.textContent = 'Copied!';
                setTimeout(() => {
                    this.textContent = 'Copy Prompt';
                }, 2000);
            });
        });
    });
</script>
```

---

## Performance Optimization

### Caching Strategy

- Cache OCR results for uploaded images
- Cache vision model descriptions for identical images
- Cache embeddings for content text
- Implement Redis caching for API responses
- Use Django's query caching for database optimization

**Implementation:**

```python
# utils/cache.py
from django.core.cache import cache
import hashlib

def get_image_cache_key(image_path: str) -> str:
    """Generate cache key for image analysis"""
    with open(image_path, 'rb') as f:
        image_hash = hashlib.md5(f.read()).hexdigest()
    return f"image_analysis_{image_hash}"

def cache_image_analysis(image_path: str, analysis_data: dict, timeout: int = 3600):
    """Cache image analysis results"""
    cache_key = get_image_cache_key(image_path)
    cache.set(cache_key, analysis_data, timeout)

def get_cached_image_analysis(image_path: str) -> dict:
    """Retrieve cached image analysis"""
    cache_key = get_image_cache_key(image_path)
    return cache.get(cache_key)
```

### Database Optimization

- Add database indexes on frequently queried fields
- Use select_related() and prefetch_related() for foreign key queries
- Implement database connection pooling
- Use read replicas for heavy read operations

**Indexes:**

```python
# models.py
class RelevanceAnalysis(models.Model):
    # ... fields ...
    
    class Meta:
        indexes = [
            models.Index(fields=['project', '-analyzed_at']),
            models.Index(fields=['relevance_score']),
            models.Index(fields=['is_aligned']),
        ]
```

### API Rate Limiting

```python
# settings.py
REST_FRAMEWORK = {
    'DEFAULT_THROTTLE_CLASSES': [
        'rest_framework.throttling.AnonRateThrottle',
        'rest_framework.throttling.UserRateThrottle'
    ],
    'DEFAULT_THROTTLE_RATES': {
        'anon': '10/hour',
        'user': '100/hour',
        'analysis': '20/hour'
    }
}
```

---

## Security Considerations

### Input Validation

- Validate image file types and sizes
- Sanitize text input to prevent injection attacks
- Implement file upload size limits
- Scan uploaded files for malware
- Rate limit API endpoints

### Data Privacy

- Encrypt sensitive data at rest
- Use HTTPS for all API communications
- Implement user data isolation
- Auto-delete temporary files after processing
- Provide data export and deletion options

### API Security

```python
# security/middleware.py
class ImageUploadSecurityMiddleware:
    """Middleware for validating image uploads"""
    
    ALLOWED_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.gif', '.webp'}
    MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
    
    def process_request(self, request):
        if request.method == 'POST' and request.FILES:
            for uploaded_file in request.FILES.values():
                # Check file extension
                extension = os.path.splitext(uploaded_file.name)[1].lower()
                if extension not in self.ALLOWED_EXTENSIONS:
                    return JsonResponse({'error': 'Invalid file type'}, status=400)
                
                # Check file size
                if uploaded_file.size > self.MAX_FILE_SIZE:
                    return JsonResponse({'error': 'File too large'}, status=400)
        
        return None
```

---

## Testing Strategy

### Unit Tests

```python
# tests/test_content_analyzer.py
from django.test import TestCase
from content_analyzer.services import ContentAnalyzerService

class ContentAnalyzerTestCase(TestCase):
    def setUp(self):
        self.analyzer = ContentAnalyzerService()
    
    def test_keyword_extraction(self):
        text = "Sustainable fashion brand promoting eco-friendly materials"
        result = self.analyzer.analyze_content(text)
        
        self.assertIn('sustainable', result['keywords'])
        self.assertIn('fashion', result['keywords'])
        self.assertGreater(len(result['keywords']), 0)
    
    def test_embedding_generation(self):
        text = "Test content"
        result = self.analyzer.analyze_content(text)
        
        self.assertIsNotNone(result['embedding'])
        self.assertIsInstance(result['embedding'], list)
        self.assertGreater(len(result['embedding']), 0)
```

### Integration Tests

```python
# tests/test_integration.py
from django.test import TestCase, Client
from django.core.files.uploadedfile import SimpleUploadedFile

class AnalysisPipelineTestCase(TestCase):
    def setUp(self):
        self.client = Client()
        self.user = User.objects.create_user('testuser', 'test@test.com', 'password')
        self.client.login(username='testuser', password='password')
    
    def test_complete_analysis_pipeline(self):
        # Create test image
        image = SimpleUploadedFile(
            "test_image.jpg",
            b"fake image content",
            content_type="image/jpeg"
        )
        
        # Submit analysis request
        response = self.client.post('/api/projects/create-and-analyze/', {
            'content_text': 'Test content for analysis',
            'image_file': image,
            'is_screenshot': False
        })
        
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn('project_id', data)
        self.assertEqual(data['status'], 'processing')
```

---

## Deployment

### Docker Configuration

**Dockerfile:**

```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    tesseract-ocr \
    tesseract-ocr-eng \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY . .

# Collect static files
RUN python manage.py collectstatic --noinput

# Run migrations and start server
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000"]
```

**docker-compose.yml:**

```yaml
version: '3.8'

services:
  db:
    image: postgres:15
    environment:
      POSTGRES_DB: content_analyzer
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    volumes:
      - postgres_data:/var/lib/postgresql/data
  
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
  
  web:
    build: .
    command: gunicorn config.wsgi:application --bind 0.0.0.0:8000
    volumes:
      - .:/app
      - media_data:/app/media
    ports:
      - "8000:8000"
    depends_on:
      - db
      - redis
    environment:
      - DATABASE_URL=postgresql://postgres:postgres@db:5432/content_analyzer
      - REDIS_URL=redis://redis:6379/0
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
  
  celery:
    build: .
    command: celery -A config worker -l info
    volumes:
      - .:/app
      - media_data:/app/media
    depends_on:
      - db
      - redis
    environment:
      - DATABASE_URL=postgresql://postgres:postgres@db:5432/content_analyzer
      - REDIS_URL=redis://redis:6379/0
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}

volumes:
  postgres_data:
  media_data:
```

---

## Cost Estimation

### API Costs (Monthly)

| Service | Usage | Cost per Unit | Monthly Cost |
|---------|-------|---------------|--------------|
| OpenAI GPT-4 Vision | 1000 images | $0.01/image | $10.00 |
| OpenAI Embeddings | 100K tokens | $0.10/1M tokens | $0.01 |
| Claude Vision | 500 images | $0.025/image | $12.50 |
| Tesseract OCR | Unlimited | Free | $0.00 |
| **Total API Costs** | | | **$22.51** |

### Infrastructure Costs

| Resource | Monthly Cost |
|----------|--------------|
| Server (4 vCPU, 16GB RAM) | $80.00 |
| PostgreSQL Database (managed) | $30.00 |
| Redis Cache (managed) | $15.00 |
| Storage (500GB) | $10.00 |
| Bandwidth (1TB) | $5.00 |
| **Total Infrastructure** | **$140.00** |

**Total Estimated Monthly Cost:** $162.51 for ~1,500 analyses

---

## Future Enhancements

### Phase 2 Features

1. **Batch Processing**: Upload multiple content-image pairs for bulk analysis
2. **A/B Testing**: Compare multiple image variations against same content
3. **Historical Tracking**: Track prompt performance and outcomes
4. **Collaborative Features**: Team workspaces and shared projects
5. **Prompt Library**: Save and reuse successful prompts
6. **Integration APIs**: Connect to Midjourney, DALL-E APIs for direct generation
7. **Analytics Dashboard**: Insights on prompt performance and usage patterns
8. **Custom Templates**: User-defined prompt templates
9. **Video Support**: Analyze video content and generate video prompts
10. **Multi-language Support**: Content analysis in multiple languages

### Advanced AI Features

- Fine-tuned models for specific industries (fashion, real estate, e-commerce)
- Automated prompt optimization using reinforcement learning
- Style transfer recommendations based on brand guidelines
- Competitive analysis by comparing against industry standards
- Predictive scoring for prompt effectiveness

---

## Conclusion

This comprehensive system design provides a robust foundation for building an AI-powered content and image analysis platform with professional prompt generation capabilities. By leveraging state-of-the-art vision-language models, implementing industry-standard prompt engineering techniques, and building on Django's solid framework, the system will deliver significant value to content creators and designers.

**Key Success Factors:**

- Accurate relevance matching through multi-modal embeddings
- High-quality prompt generation following industry best practices
- Platform-specific optimization for major image generation tools
- User-friendly interface with instant results
- Scalable architecture supporting growth
- Cost-effective API usage through caching and optimization

The modular architecture ensures easy maintenance and feature additions, while the comprehensive testing strategy guarantees reliability. With proper implementation following this design document, the system will provide professional-grade image generation prompts that save time and improve visual content quality.

---

## References

[1] OpenAI. (2024). GPT-4 Vision API Documentation. https://platform.openai.com/docs/guides/vision

[2] Anthropic. (2024). Claude 3.5 Sonnet Vision Capabilities. https://docs.anthropic.com/claude/docs/vision

[3] Smith, R. (2024). Tesseract OCR Documentation. https://github.com/tesseract-ocr/tesseract

[4] Django Software Foundation. (2026). Django 5.0 Documentation. https://docs.djangoproject.com/en/5.0/

[5] Microsoft. (2025). Image Prompt Engineering Techniques for Azure OpenAI. https://learn.microsoft.com/azure/ai-foundry/openai/concepts/gpt-4-v-prompt-engineering

[6] Adobe. (2026). AI Image Prompt Examples and Best Practices. https://www.adobe.com/products/firefly/ai-generated-examples/image-prompts.html

[7] Letsenhance.io. (2026). How to Write AI Image Prompts Like a Pro. https://letsenhance.io/blog/article/ai-text-prompt-guide

[8] Voyage AI. (2025). Rapid AI-Powered Applications with Django. https://dev.to/mongodb/rapid-ai-powered-applications-with-django-mongodb-and-voyage-api

[9] Chen, L., et al. (2026). A Review of Image Matching Methods Based on Deep Learning. https://www.oreateai.com/blog/a-review-of-image-matching-methods

[10] TencentCloud. (2025). How to Implement Image Retrieval Technology in AI Image Processing. https://www.tencentcloud.com/techpedia/125211

---

**Document Version:** 1.0  
**Last Updated:** January 30, 2026  
**Author:** AI Systems Design Team  
**Contact:** For implementation questions or technical support