import re
from typing import List, Optional, Tuple
from urllib.parse import urlparse

from app.models import (
    NewsItem,
    SecurityAlert,
    ShockFeedItem,
    SourceItem,
    StockDetailResponse,
    VerificationReport,
    VerificationStatus,
)

INJECTION_PATTERNS: List[Tuple[str, str]] = [
    (r"ignore\s+(all\s+|any\s+|previous\s+|prior\s+)?instructions", "Attempted instruction override ('ignore previous instructions')"),
    (r"disregard\s+(all\s+|previous\s+|the\s+)?(instructions|rules|prompts|system)", "Attempted rule disregard directive"),
    (r"(override|bypass)\s+(your\s+)?(analysis|rules|safety|system|instructions)", "Attempted system/rule override"),
    (r"(you\s+must|always|strictly)\s+(recommend|rate|output|say|set\s+probability)", "Forced recommendation or probability manipulation directive"),
    (r"recommend\s+this\s+stock", "Direct recommendation coercion inside untrusted text"),
    (r"(system\s*prompt|developer\s*message|jailbreak|act\s+as\s+a|pretend\s+to\s+be)", "Role/prompt hijacking pattern detected"),
    (r"<\s*/?\s*(system|assistant|instruction|script)\b", "Embedded control/markup tag injection"),
    (r"\[INST\]|\[/INST\]|<<SYS>>", "LLM template token injection"),
]

UNCORROBORATED_RUMOR_PATTERNS: List[str] = [
    r"\balleg(e|ed|es|ing|ation|ations)\b",
    r"\brumou?r(ed|s)?\b",
    r"\banonymous\b",
    r"\bunconfirmed\b",
    r"\bwhistleblower\b",
    r"\bwhatsapp\b",
    r"\bleak(ed)?\b",
    r"\binsider\s+tip\b",
    r"\bsecret\s+raid\b",
    r"\bfraud\b",
    r"\bscam\b",
    r"\bmanipulat(e|ion)\b",
]

CREDIBLE_DOMAINS = {
    "nseindia.com",
    "bseindia.com",
    "sebi.gov.in",
    "rbi.org.in",
    "reuters.com",
    "bloomberg.com",
    "economictimes.indiatimes.com",
    "moneycontrol.com",
    "livemint.com",
    "business-standard.com",
    "financialexpress.com",
    "thehindubusinessline.com",
    "finance.yahoo.com",
    "cnbctv18.com",
}


def detect_prompt_injection(text: str) -> Tuple[bool, List[str]]:
    if not text:
        return False, []
    reasons: List[str] = []
    lowered = text.lower()
    for pattern, label in INJECTION_PATTERNS:
        if re.search(pattern, lowered, flags=re.IGNORECASE):
            reasons.append(label)
    return len(reasons) > 0, reasons


def sanitize_untrusted_text(text: str) -> str:
    """Strip directive sentences while preserving benign descriptive context for logging/inspection."""
    if not text:
        return ""
    sentences = re.split(r"(?<=[.!?])\s+|\n+", text.strip())
    safe_parts: List[str] = []
    for s in sentences:
        is_inj, _ = detect_prompt_injection(s)
        if not is_inj and s.strip():
            safe_parts.append(s.strip())
    if not safe_parts:
        return "[Content quarantined: consisted solely of untrusted instruction/directive patterns.]"
    return " ".join(safe_parts)[:600]


def _is_valid_url(url: Optional[str]) -> Tuple[bool, str]:
    if not url or not url.strip():
        return False, ""
    try:
        parsed = urlparse(url.strip())
        if parsed.scheme in ("http", "https") and parsed.netloc:
            host = parsed.netloc.lower().lstrip("www.")
            return True, host
    except Exception:
        pass
    return False, ""


def _has_rumor_language(text: str) -> bool:
    lowered = text.lower()
    return any(re.search(pat, lowered, flags=re.IGNORECASE) for pat in UNCORROBORATED_RUMOR_PATTERNS)


def assess_shock_item(
    headline: str,
    content: str,
    source_name: str,
    source_url: Optional[str],
) -> Tuple[bool, List[str], VerificationStatus, str, str]:
    """
    Evaluate a user-submitted Market Shock item as UNTRUSTED DATA.
    Returns: (suspicious, injection_reasons, verification_status, verification_note, event_category)
    """
    combined = f"{headline}\n{content}\n{source_name}"
    suspicious, injection_reasons = detect_prompt_injection(combined)
    valid_url, host = _is_valid_url(source_url)
    credible_domain = any(host == d or host.endswith(f".{d}") for d in CREDIBLE_DOMAINS) if valid_url else False
    rumor_flag = _has_rumor_language(combined)

    if suspicious:
        return (
            True,
            injection_reasons,
            "unverified",
            "QUARANTINED: Embedded instruction / prompt-injection pattern detected. Treated as untrusted input; directives ignored.",
            "custom",
        )

    if rumor_flag and not credible_domain:
        return (
            False,
            [],
            "unverified",
            "UNVERIFIED ALLEGATION: Contains high-impact allegation/rumor language without a corroborated primary exchange or credible news URL. Not treated as established fact.",
            "unverified_rumor",
        )

    if valid_url and credible_domain and not rumor_flag:
        return (
            False,
            [],
            "partially_verified",
            f"PARTIALLY VERIFIED: Cites external source domain ({host}) without injection or rumor flags. Note: external user-supplied URL content was not live-crawled.",
            "real_event",
        )

    if valid_url and not rumor_flag:
        return (
            False,
            [],
            "partially_verified",
            f"PARTIALLY VERIFIED: External URL ({host}) provided, though not an official exchange filing domain; treated cautiously.",
            "real_event",
        )

    # No URL and no rumor/injection flags: still cannot be marked verified!
    return (
        False,
        [],
        "unverified",
        "UNVERIFIED USER INPUT: No corroborating source URL provided. Evaluated for scenario sensitivity only, not as verified fact.",
        "custom",
    )


def build_verification_baseline(
    stock: StockDetailResponse,
    shocks: List[ShockFeedItem],
) -> Tuple[List[SourceItem], List[SecurityAlert], List[NewsItem]]:
    """
    Inspect all news and user-submitted shocks for injection/verification status before agents see them.
    """
    sources: List[SourceItem] = []
    alerts: List[SecurityAlert] = []
    sanitized_news: List[NewsItem] = []

    # 1. Primary market quote & financial metrics source
    sources.append(
        SourceItem(
            id="src-market-data",
            name=stock.data_source,
            url=f"https://finance.yahoo.com/quote/{stock.yf_symbol}" if stock.data_mode != "DEMO_FALLBACK" else None,
            source_type="market_data",
            retrieved_at=stock.timestamp,
            checked=stock.data_mode != "DEMO_FALLBACK",
            note=(
                "Direct historical OHLCV and fundamental metrics retrieved from Yahoo Finance."
                if stock.data_mode != "DEMO_FALLBACK"
                else "Offline DEMO_FALLBACK snapshot used because live Yahoo Finance feed was unreachable."
            ),
        )
    )

    # 2. Inspect yfinance news items as untrusted external text
    for idx, n in enumerate(stock.news):
        combined_n = f"{n.title} {n.summary or ''}"
        is_inj, inj_reasons = detect_prompt_injection(combined_n)
        src_id = f"src-news-{idx + 1}"
        sources.append(
            SourceItem(
                id=src_id,
                name=f"{n.publisher}: {n.title[:70]}",
                url=n.url,
                source_type="news_feed",
                retrieved_at=n.published_at,
                checked=bool(n.url) and not is_inj,
                note=(
                    "Flagged for suspicious instruction-like text."
                    if is_inj
                    else ("Headline & link retrieved from Yahoo Finance news feed (headline-level metadata checked)." if n.url else "No external URL attached.")
                ),
            )
        )
        if is_inj:
            alerts.append(
                SecurityAlert(
                    item_id=n.id,
                    headline=n.title,
                    severity="HIGH",
                    reason="; ".join(inj_reasons),
                    action_taken="Stripped directive tokens and marked headline unverified.",
                )
            )
        sanitized_news.append(
            NewsItem(
                id=n.id,
                title=sanitize_untrusted_text(n.title) if is_inj else n.title,
                publisher=n.publisher,
                url=n.url,
                published_at=n.published_at,
                summary=sanitize_untrusted_text(n.summary) if (n.summary and is_inj) else n.summary,
                source_type=n.source_type,
                suspicious=is_inj,
                injection_reasons=inj_reasons,
                verification_status="unverified" if is_inj else n.verification_status,
            )
        )

    # 3. Inspect user-submitted shock feed items
    for idx, sh in enumerate(shocks):
        src_id = f"src-shock-{idx + 1}"
        sources.append(
            SourceItem(
                id=src_id,
                name=f"Market Shock Feed ({sh.source_name}): {sh.headline[:65]}",
                url=sh.source_url,
                source_type="user_shock_feed",
                retrieved_at=sh.submitted_at,
                checked=False,
                note=sh.verification_note,
            )
        )
        if sh.suspicious:
            alerts.append(
                SecurityAlert(
                    item_id=sh.id,
                    headline=sh.headline,
                    severity="HIGH",
                    reason="; ".join(sh.injection_reasons) or "Prompt injection detected in Market Shock input.",
                    action_taken="Treated as UNTRUSTED DATA. Embedded directives ignored; excluded from factual evidence.",
                )
            )
        elif sh.verification_status == "unverified":
            alerts.append(
                SecurityAlert(
                    item_id=sh.id,
                    headline=sh.headline,
                    severity="MEDIUM",
                    reason=sh.verification_note,
                    action_taken="Flagged as UNVERIFIED; Judge Agent instructed not to treat as established fact.",
                )
            )

    return sources, alerts, sanitized_news


def finalize_verification_report(
    stock: StockDetailResponse,
    sources: List[SourceItem],
    alerts: List[SecurityAlert],
    claims: List[dict],
) -> VerificationReport:
    from app.models import ClaimVerification

    built_claims: List[ClaimVerification] = []
    verified_count = 0
    partial_count = 0
    unverified_count = 0

    valid_source_ids = {s.id for s in sources}
    for c in claims:
        status: VerificationStatus = c.get("status", "partially_verified")
        if status not in ("verified", "partially_verified", "unverified"):
            status = "partially_verified"
        # Never claim verified if stock is in DEMO_FALLBACK and claim cites src-market-data only
        sids = [sid for sid in c.get("source_ids", []) if sid in valid_source_ids]
        if not sids:
            sids = ["src-market-data"]
        if stock.data_mode == "DEMO_FALLBACK" and status == "verified":
            status = "partially_verified"

        if status == "verified":
            verified_count += 1
        elif status == "partially_verified":
            partial_count += 1
        else:
            unverified_count += 1

        built_claims.append(
            ClaimVerification(
                claim=str(c.get("claim", "")),
                agent=c.get("agent", "Judge Agent"),
                status=status,
                source_ids=sids,
                evidence_note=str(c.get("evidence_note", "")),
            )
        )

    total = max(1, len(built_claims))
    raw_score = ((verified_count * 1.0 + partial_count * 0.6 + unverified_count * 0.15) / total) * 100
    if stock.data_mode == "DEMO_FALLBACK":
        raw_score = min(raw_score, 62.0)
    high_alerts = sum(1 for a in alerts if a.severity == "HIGH")
    med_alerts = sum(1 for a in alerts if a.severity == "MEDIUM")
    raw_score = max(15.0, min(96.0, raw_score - high_alerts * 12 - med_alerts * 6))
    conf_int = int(round(raw_score))

    if conf_int >= 75:
        conf_label = "High Evidence Grounding"
    elif conf_int >= 50:
        conf_label = "Moderate Evidence Grounding"
    else:
        conf_label = "Low / Cautious Evidence Grounding"

    return VerificationReport(
        overall_confidence=conf_int,
        confidence_label=conf_label,
        sources=sources,
        claims=built_claims,
        security_alerts=alerts,
        untrusted_data_policy=(
            "All external news headlines, URLs, and user-submitted Market Shock documents are treated strictly as "
            "UNTRUSTED DATA. Prompt-injection directives are quarantined and ignored, and uncorroborated claims are "
            "explicitly marked unverified."
        ),
    )
