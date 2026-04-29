from backend.services.ollama_service import analyze_text_with_ollama

TEXT_PROMPT = """You are a cybersecurity expert specializing in phishing email and message detection. Analyze the following text for phishing indicators.

TEXT TO ANALYZE:
---
{text}
---

Check for:
- Urgency or fear tactics ("Your account will be suspended", "Act immediately")
- Requests for passwords, credentials, or personal info
- Suspicious or mismatched links mentioned
- Poor grammar or unusual spelling
- Impersonation of trusted brands (banks, PayPal, Google, Microsoft)
- Requests for money, gift cards, or wire transfers
- Threats or pressure tactics
- Unexpected or unsolicited contact

Respond ONLY with valid JSON in this exact format:
{{
  "is_phishing": true or false,
  "risk_level": "high" or "medium" or "low",
  "indicators": ["specific tactic 1", "specific tactic 2"],
  "explanation": "1-2 sentence explanation of your assessment"
}}"""


async def analyze_text(text: str) -> dict:
    prompt = TEXT_PROMPT.format(text=text[:3000])
    try:
        result = await analyze_text_with_ollama(prompt)
        return result
    except Exception as e:
        return {
            "is_phishing": False,
            "risk_level": "low",
            "indicators": [],
            "explanation": f"Analysis failed: AI model unavailable. Error: {str(e)}",
        }
