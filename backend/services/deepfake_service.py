import base64
import os
import tempfile
import cv2
from backend.services.ollama_service import analyze_image_with_ollama

DEEPFAKE_PROMPT = """You are an expert in detecting AI-generated images and deepfake media. Carefully examine this image for signs of synthetic generation or facial manipulation.

Look for these indicators:
- Unnatural skin texture: too smooth, waxy, or plasticky appearance
- Blurry or inconsistent edges around hair, ears, or face boundaries
- Lighting and shadow inconsistencies on the face
- Asymmetric or unnatural eye reflections (catchlights)
- Teeth or hair rendering artifacts
- Unnatural facial proportions or geometry
- Background distortions or smearing near face edges
- Over-sharpened or AI-upscaled textures

Respond ONLY with valid JSON in this exact format:
{{
  "is_deepfake": true or false,
  "confidence": "high" or "medium" or "low",
  "indicators": ["specific visual artifact 1", "specific visual artifact 2"],
  "explanation": "1-2 sentence explanation of your findings"
}}"""


def image_to_base64(path: str) -> str:
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode("utf-8")


def extract_video_frames(video_path: str, num_frames: int = 4) -> list:
    cap = cv2.VideoCapture(video_path)
    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    if total == 0:
        cap.release()
        return []

    indices = [int(i * total / num_frames) for i in range(num_frames)]
    frames_b64 = []

    with tempfile.TemporaryDirectory() as tmpdir:
        for idx in indices:
            cap.set(cv2.CAP_PROP_POS_FRAMES, idx)
            ret, frame = cap.read()
            if ret:
                path = os.path.join(tmpdir, f"frame_{idx}.jpg")
                cv2.imwrite(path, frame)
                frames_b64.append(image_to_base64(path))

    cap.release()
    return frames_b64


async def analyze_image(file_path: str) -> dict:
    try:
        image_b64 = image_to_base64(file_path)
        result = await analyze_image_with_ollama(DEEPFAKE_PROMPT, image_b64)
        result["media_type"] = "image"
        return result
    except Exception as e:
        return {
            "is_deepfake": False,
            "confidence": "low",
            "indicators": [],
            "explanation": f"Analysis failed: {str(e)}",
            "media_type": "image",
        }


async def analyze_video(file_path: str) -> dict:
    frames = extract_video_frames(file_path, num_frames=4)
    if not frames:
        return {
            "is_deepfake": False,
            "confidence": "low",
            "indicators": [],
            "explanation": "Could not extract frames from the video file.",
            "media_type": "video",
        }

    results = []
    for frame_b64 in frames:
        try:
            r = await analyze_image_with_ollama(DEEPFAKE_PROMPT, frame_b64)
            results.append(r)
        except Exception:
            continue

    if not results:
        return {
            "is_deepfake": False,
            "confidence": "low",
            "indicators": [],
            "explanation": "Frame analysis failed.",
            "media_type": "video",
        }

    deepfake_count = sum(1 for r in results if r.get("is_deepfake", False))
    all_indicators = []
    for r in results:
        all_indicators.extend(r.get("indicators", []))
    unique_indicators = list(dict.fromkeys(all_indicators))[:6]

    confidence_votes = [r.get("confidence", "low") for r in results]
    confidence = max(set(confidence_votes), key=confidence_votes.count)

    return {
        "is_deepfake": deepfake_count > len(results) / 2,
        "confidence": confidence,
        "indicators": unique_indicators,
        "explanation": f"Analyzed {len(results)} video frames. {deepfake_count}/{len(results)} frames showed deepfake indicators.",
        "media_type": "video",
        "frames_analyzed": len(results),
        "deepfake_frames": deepfake_count,
    }
