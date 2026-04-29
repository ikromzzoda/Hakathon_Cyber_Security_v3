import re
from urllib.parse import urlparse
from backend.services.ollama_service import analyze_text_with_ollama

SUSPICIOUS_TLDS = {".tk", ".ml", ".ga", ".cf", ".gq", ".xyz", ".top", ".click", ".loan", ".work", ".party"}
IP_PATTERN = re.compile(r"^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}")
PHISHING_KEYWORDS = ["login", "signin", "verify", "secure", "account", "update", "bank", "paypal", "amazon", "microsoft", "apple"]

URL_PROMPT = """You are a cybersecurity expert specializing in phishing detection. Analyze this URL for phishing indicators.

URL: {url}

Heuristic pre-checks found: {heuristics}

Evaluate:
- Typosquatting or misleading domain names (e.g. paypa1.com, arnazon.com)
- Suspicious subdomain abuse (e.g. paypal.com.evil.com)
- IP address used instead of domain
- Deceptive paths that mimic legitimate sites
- Excessive URL length or encoding tricks
- Unusual TLDs paired with brand names

Respond ONLY with valid JSON in this exact format:
{{
  "is_phishing": true or false,
  "risk_level": "high" or "medium" or "low",
  "indicators": ["specific indicator 1", "specific indicator 2"],
  "explanation": "1-2 sentence explanation"
}}"""


def get_heuristic_indicators(url: str) -> list:
    indicators = []
    try:
        parsed = urlparse(url)
        domain = parsed.netloc.lower().split(":")[0]

        if IP_PATTERN.match(domain):
            indicators.append("IP address used instead of domain name")

        if len(url) > 100:
            indicators.append(f"Unusually long URL ({len(url)} chars)")

        subdomain_parts = domain.split(".")
        if len(subdomain_parts) > 4:
            indicators.append("Excessive number of subdomains")

        tld = "." + subdomain_parts[-1] if subdomain_parts else ""
        if tld in SUSPICIOUS_TLDS:
            indicators.append(f"Suspicious TLD: {tld}")

        if url.count("%") > 3 or url.count("@") > 0:
            indicators.append("Suspicious URL encoding or @ symbol")

        path_and_query = (parsed.path + "?" + parsed.query).lower()
        for kw in PHISHING_KEYWORDS:
            if kw in domain and kw not in ["login", "secure"]:
                indicators.append(f"Brand keyword in domain: '{kw}'")
                break

        if re.search(r"\d{4,}", domain.replace(".", "")):
            indicators.append("Domain contains unusual numeric sequence")

    except Exception:
        pass

    return indicators


async def analyze_url(url: str) -> dict:
    heuristics = get_heuristic_indicators(url)
    prompt = URL_PROMPT.format(url=url, heuristics=heuristics if heuristics else ["none found"])

    try:
        result = await analyze_text_with_ollama(prompt)
        result["heuristic_indicators"] = heuristics
        return result
    except Exception as e:
        risk = "high" if len(heuristics) >= 3 else "medium" if heuristics else "low"
        return {
            "is_phishing": len(heuristics) >= 2,
            "risk_level": risk,
            "indicators": heuristics,
            "explanation": f"AI model unavailable. Result based on heuristic analysis only.",
            "heuristic_indicators": heuristics,
        }
