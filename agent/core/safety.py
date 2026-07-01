"""
AutoApply AI — URL Safety Checker
Detects phishing, fake scholarship sites, and suspicious URLs
"""

import ssl
import socket
import re
from urllib.parse import urlparse
from typing import List

from models.schemas import SafetyResult


# Known fake/scam scholarship domains
KNOWN_FAKE_DOMAINS = {
    "scholarshipsindia-fake.com",
    "free-govt-scholarship.in",
    "nsploan.com",
    "nsp-scholarship-apply.com",
    "govt-free-money.in",
    "scholarship-india-free.com",
    "instant-scholarship.com",
    "pmscholarship-apply.in",
}

# Known legitimate domains (whitelist)
TRUSTED_DOMAINS = {
    "scholarships.gov.in",        # NSP
    "nsp.gov.in",                 # NSP alternate
    "digilocker.gov.in",
    "ugc.ac.in",
    "aicte-india.org",
    "cbse.gov.in",
    "unstop.com",
    "internshala.com",
    "naukri.com",
    "linkedin.com",
    "google.com",
    "forms.google.com",
    "docs.google.com",
    "typeform.com",
    "jotform.com",
    "localhost",                   # Local development/demo
}


class SafetyChecker:
    """Checks URL safety before allowing AI agent to interact"""

    async def check_url(self, url: str) -> SafetyResult:
        """
        Comprehensive URL safety check.
        Returns SafetyResult with score 0-100 and verdict.
        """
        issues: List[str] = []
        score = 100

        try:
            parsed = urlparse(url)
            domain = parsed.netloc.lower().replace("www.", "")
            scheme = parsed.scheme.lower()
        except Exception:
            return SafetyResult(
                safe=False, score=0,
                verdict="DANGEROUS 🚨",
                issues=["Invalid URL format"]
            )

        # Check 1: Must be HTTP/HTTPS (or file:// for local testing)
        if scheme not in ("http", "https", "file"):
            return SafetyResult(
                safe=False, score=0,
                verdict="DANGEROUS 🚨",
                issues=["Not a web URL"]
            )

        # Allow file:// URLs (local test forms)
        if scheme == "file":
            return SafetyResult(
                safe=True, score=100,
                verdict="LOCAL FILE ✅",
                issues=[]
            )

        # Check 2: Known fake domains
        if domain in KNOWN_FAKE_DOMAINS:
            return SafetyResult(
                safe=False, score=0,
                verdict="DANGEROUS 🚨",
                issues=["Known fake/scam scholarship website! Do NOT enter your data."]
            )

        # Check 3: Trusted domain whitelist
        for trusted in TRUSTED_DOMAINS:
            if domain == trusted or domain.endswith("." + trusted):
                return SafetyResult(
                    safe=True, score=100,
                    verdict="TRUSTED ✅",
                    issues=[]
                )

        # Check 4: HTTPS required
        if scheme != "https":
            issues.append("No HTTPS — your data may not be encrypted")
            score -= 30

        # Check 5: SSL certificate check
        try:
            ctx = ssl.create_default_context()
            with socket.create_connection((domain, 443), timeout=5) as sock:
                with ctx.wrap_socket(sock, server_hostname=domain) as ssock:
                    cert = ssock.getpeercert()
                    # Check if cert is valid
                    if not cert:
                        issues.append("SSL certificate could not be verified")
                        score -= 25
        except ssl.SSLError:
            issues.append("Invalid SSL certificate")
            score -= 30
        except socket.timeout:
            issues.append("Server took too long to respond")
            score -= 10
        except Exception:
            issues.append("Could not verify SSL certificate")
            score -= 15

        # Check 6: Suspicious URL patterns
        suspicious_patterns = [
            (r"free.?scholarship", "Contains 'free scholarship' — likely scam"),
            (r"instant.?money", "Contains 'instant money' — likely scam"),
            (r"guaranteed.?govt", "Contains 'guaranteed govt' — likely scam"),
            (r"100.?percent.?free", "Claims '100% free' — suspicious"),
            (r"apply.?now.?cash", "Contains 'apply now cash' — likely scam"),
            (r"whatsapp.*group", "WhatsApp group link — not a form"),
            (r"t\.me/", "Telegram link — not a form"),
        ]
        for pattern, message in suspicious_patterns:
            if re.search(pattern, url.lower()):
                issues.append(message)
                score -= 20
                break

        # Check 7: Domain age (heuristic - new TLDs are riskier)
        risky_tlds = [".xyz", ".top", ".click", ".work", ".buzz", ".gq", ".ml", ".cf"]
        for tld in risky_tlds:
            if domain.endswith(tld):
                issues.append(f"Uses risky domain extension ({tld})")
                score -= 15
                break

        # Check 8: Very long or encoded domain
        if len(domain) > 50:
            issues.append("Unusually long domain name")
            score -= 10

        # Check 9: IP address instead of domain
        if re.match(r'^\d+\.\d+\.\d+\.\d+$', domain):
            issues.append("Uses IP address instead of domain name")
            score -= 25

        # Clamp score
        score = max(0, min(100, score))

        # Determine verdict
        if score >= 80:
            verdict = "SAFE ✅"
        elif score >= 60:
            verdict = "CAUTION ⚠️"
        elif score >= 40:
            verdict = "RISKY ⚠️"
        else:
            verdict = "DANGEROUS 🚨"

        return SafetyResult(
            safe=score >= 50,
            score=score,
            verdict=verdict,
            issues=issues
        )


# Singleton
safety_checker = SafetyChecker()
