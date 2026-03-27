import google.generativeai as genai
from app.config import settings
import base64
import io

_configured = False


def _ensure_configured():
    global _configured
    if not _configured and settings.GEMINI_API_KEY and settings.GEMINI_API_KEY != "your-gemini-api-key":
        genai.configure(api_key=settings.GEMINI_API_KEY)
        _configured = True


from typing import Optional, List, Any

async def generate_image_from_prompt(prompt: str, user_context: Optional[dict] = None, user_image_data: Optional[str] = None) -> dict:
    """
    Generate an image using Gemini API, possibly using a user's uploaded photo as context.
    Returns dict with 'image_data' (base64) and 'mime_type'.
    """
    _ensure_configured()

    if not _configured:
        # Return a placeholder response when API key is not set
        return {
            "image_data": None,
            "mime_type": "image/png",
            "prompt_used": prompt,
            "mock": True,
            "message": "LookMa Magic is ready! Set GEMINI_API_KEY in .env to enable real magic.",
        }

    try:
        # Use Gemini model for image generation (multimodal)
        model = genai.GenerativeModel("gemini-2.0-flash-exp-image-generation")

        # Build a rich prompt incorporating user context
        full_prompt = _build_prompt(prompt, user_context)
        
        # Prepare content parts
        content_parts: List[Any] = [full_prompt]
        
        if user_image_data:
            try:
                # Expecting base64 string
                image_bytes = base64.b64decode(user_image_data)
                content_parts.append({
                    "mime_type": "image/jpeg",
                    "data": image_bytes
                })
                # Adjust prompt to mention reference image
                content_parts[0] += " Transform the uploaded person's face and likeness into this style."
            except Exception:
                pass

        response = model.generate_content(content_parts)

        # Extract image from response
        if response.candidates and response.candidates[0].content.parts:
            for part in response.candidates[0].content.parts:
                if hasattr(part, "inline_data") and part.inline_data:
                    return {
                        "image_data": base64.b64encode(part.inline_data.data).decode("utf-8"),
                        "mime_type": part.inline_data.mime_type or "image/png",
                        "prompt_used": full_prompt,
                        "mock": False,
                    }

        return {
            "image_data": None,
            "mime_type": "image/png",
            "prompt_used": full_prompt,
            "mock": False,
            "message": "No image was generated. Try adjusting the prompt.",
        }

    except Exception as e:
        return {
            "image_data": None,
            "mime_type": "image/png",
            "prompt_used": prompt,
            "mock": False,
            "message": f"Generation failed: {str(e)}",
        }


def _build_prompt(base_prompt: str, user_context: Optional[dict] = None) -> str:
    """Build a rich prompt with user context for personalization."""
    prompt_parts = [base_prompt]

    if user_context:
        if user_context.get("nickname"):
            prompt_parts.append(f"Personalize for a person named {user_context['nickname']}.")
        if user_context.get("gender"):
            prompt_parts.append(f"The person identifies as {user_context['gender']}.")

    prompt_parts.append("Make the image vibrant, high-quality, and culturally authentic for an Indian audience.")
    prompt_parts.append("The image should be suitable for social media sharing. Created with LookMa Magic.")

    return " ".join(prompt_parts)
