import math
import time
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional, Tuple

import yfinance as yf

from app.models import (
    HistoricalPoint,
    MarketIndex,
    MarketOverviewResponse,
    NewsItem,
    StockDetailResponse,
    StockHistoryResponse,
    StockMetrics,
    StockSummaryCard,
)

IST = timezone(timedelta(hours=5, minutes=30))

SUGGESTED_TICKERS = ["RELIANCE", "TCS", "INFY", "HDFCBANK"]

KNOWN_INDIAN_STOCKS: Dict[str, Dict[str, Any]] = {
    "RELIANCE": {
        "company_name": "Reliance Industries Limited",
        "sector": "Energy & Digital Conglomerate",
        "industry": "Oil & Gas Refining, Telecom & Retail",
        "price": 1284.50,
        "prev_close": 1271.20,
        "market_cap": 17380000000000,
        "pe_ratio": 25.4,
        "forward_pe": 22.1,
        "pb_ratio": 2.15,
        "week52_high": 1608.80,
        "week52_low": 1201.50,
        "dividend_yield": 0.0039,
        "roe": 0.096,
        "profit_margin": 0.078,
        "revenue_growth": 0.084,
        "debt_to_equity": 41.2,
        "beta": 1.06,
        "description": "Reliance Industries Limited operates across hydrocarbon exploration, refining and petrochemicals, organized retail (Reliance Retail), and digital telecommunications services (Jio Platforms) in India.",
    },
    "TCS": {
        "company_name": "Tata Consultancy Services Limited",
        "sector": "Information Technology",
        "industry": "IT Services & Consulting",
        "price": 4142.80,
        "prev_close": 4118.40,
        "market_cap": 14980000000000,
        "pe_ratio": 30.8,
        "forward_pe": 27.6,
        "pb_ratio": 15.2,
        "week52_high": 4592.25,
        "week52_low": 3591.50,
        "dividend_yield": 0.0142,
        "roe": 0.512,
        "profit_margin": 0.194,
        "revenue_growth": 0.062,
        "debt_to_equity": 8.4,
        "beta": 0.72,
        "description": "Tata Consultancy Services Limited provides global IT consulting, enterprise software, cloud transformation, and business process services across banking, retail, manufacturing, and telecom.",
    },
    "INFY": {
        "company_name": "Infosys Limited",
        "sector": "Information Technology",
        "industry": "IT Services & Digital Transformation",
        "price": 1896.35,
        "prev_close": 1912.10,
        "market_cap": 7870000000000,
        "pe_ratio": 28.1,
        "forward_pe": 25.4,
        "pb_ratio": 8.7,
        "week52_high": 1991.45,
        "week52_low": 1358.35,
        "dividend_yield": 0.0205,
        "roe": 0.318,
        "profit_margin": 0.168,
        "revenue_growth": 0.051,
        "debt_to_equity": 9.8,
        "beta": 0.84,
        "description": "Infosys Limited delivers next-generation digital services, AI platforms (Topaz), cloud infrastructure, and enterprise consulting across North America, Europe, and India.",
    },
    "HDFCBANK": {
        "company_name": "HDFC Bank Limited",
        "sector": "Financial Services",
        "industry": "Private Sector Banking",
        "price": 1764.90,
        "prev_close": 1752.25,
        "market_cap": 13440000000000,
        "pe_ratio": 19.6,
        "forward_pe": 17.8,
        "pb_ratio": 2.85,
        "week52_high": 1880.00,
        "week52_low": 1363.55,
        "dividend_yield": 0.0112,
        "roe": 0.164,
        "profit_margin": 0.242,
        "revenue_growth": 0.145,
        "debt_to_equity": None,
        "beta": 0.91,
        "description": "HDFC Bank Limited is India's largest private-sector bank by market capitalization, offering retail banking, wholesale lending, treasury operations, and digital payments following its merger with HDFC Ltd.",
    },
    "ICICIBANK": {
        "company_name": "ICICI Bank Limited",
        "sector": "Financial Services",
        "industry": "Private Sector Banking",
        "price": 1312.40,
        "prev_close": 1301.80,
        "market_cap": 9250000000000,
        "pe_ratio": 19.2,
        "forward_pe": 17.4,
        "pb_ratio": 3.18,
        "week52_high": 1362.35,
        "week52_low": 985.50,
        "dividend_yield": 0.0076,
        "roe": 0.181,
        "profit_margin": 0.251,
        "revenue_growth": 0.162,
        "debt_to_equity": None,
        "beta": 0.94,
        "description": "ICICI Bank Limited provides retail, SME, and corporate banking, treasury, and digital financial services across India and select international centers.",
    },
    "SBIN": {
        "company_name": "State Bank of India",
        "sector": "Financial Services",
        "industry": "Public Sector Banking",
        "price": 842.60,
        "prev_close": 849.10,
        "market_cap": 7520000000000,
        "pe_ratio": 10.6,
        "forward_pe": 9.8,
        "pb_ratio": 1.72,
        "week52_high": 912.00,
        "week52_low": 600.65,
        "dividend_yield": 0.0162,
        "roe": 0.175,
        "profit_margin": 0.195,
        "revenue_growth": 0.128,
        "debt_to_equity": None,
        "beta": 1.12,
        "description": "State Bank of India is India's largest public-sector banking and financial services institution, serving retail, corporate, agricultural, and institutional clients nationwide.",
    },
    "TATAMOTORS": {
        "company_name": "Tata Motors Limited",
        "sector": "Automobile & EV",
        "industry": "Automobiles & Commercial Vehicles",
        "price": 798.20,
        "prev_close": 811.75,
        "market_cap": 2938000000000,
        "pe_ratio": 9.4,
        "forward_pe": 10.2,
        "pb_ratio": 2.85,
        "week52_high": 1179.00,
        "week52_low": 717.70,
        "dividend_yield": 0.0075,
        "roe": 0.278,
        "profit_margin": 0.072,
        "revenue_growth": 0.048,
        "debt_to_equity": 89.4,
        "beta": 1.28,
        "description": "Tata Motors Limited designs and manufactures passenger vehicles, electric vehicles, commercial fleets, and luxury vehicles through Jaguar Land Rover.",
    },
    "BHARTIARTL": {
        "company_name": "Bharti Airtel Limited",
        "sector": "Telecommunications",
        "industry": "Wireless & Broadband Telecom",
        "price": 1618.75,
        "prev_close": 1602.30,
        "market_cap": 9210000000000,
        "pe_ratio": 58.2,
        "forward_pe": 39.4,
        "pb_ratio": 9.4,
        "week52_high": 1779.00,
        "week52_low": 1068.00,
        "dividend_yield": 0.0049,
        "roe": 0.145,
        "profit_margin": 0.089,
        "revenue_growth": 0.132,
        "debt_to_equity": 195.0,
        "beta": 0.85,
        "description": "Bharti Airtel Limited is a leading integrated telecommunications provider operating mobile 4G/5G networks, enterprise connectivity, and broadband services across India and Africa.",
    },
    "ITC": {
        "company_name": "ITC Limited",
        "sector": "Consumer Goods (FMCG)",
        "industry": "FMCG, Hotels, Paperboards & Agribusiness",
        "price": 472.15,
        "prev_close": 469.90,
        "market_cap": 5900000000000,
        "pe_ratio": 28.4,
        "forward_pe": 25.9,
        "pb_ratio": 7.9,
        "week52_high": 528.50,
        "week52_low": 399.35,
        "dividend_yield": 0.0291,
        "roe": 0.285,
        "profit_margin": 0.276,
        "revenue_growth": 0.074,
        "debt_to_equity": 0.4,
        "beta": 0.64,
        "description": "ITC Limited is a diversified Indian conglomerate with market leadership in FMCG packaged foods, personal care, cigarettes, paperboards, and agribusiness.",
    },
    "LT": {
        "company_name": "Larsen & Toubro Limited",
        "sector": "Infrastructure & Engineering",
        "industry": "Engineering, Procurement & Construction",
        "price": 3648.00,
        "prev_close": 3615.40,
        "market_cap": 5010000000000,
        "pe_ratio": 36.2,
        "forward_pe": 30.8,
        "pb_ratio": 5.6,
        "week52_high": 3963.50,
        "week52_low": 3175.00,
        "dividend_yield": 0.0077,
        "roe": 0.154,
        "profit_margin": 0.059,
        "revenue_growth": 0.158,
        "debt_to_equity": 124.0,
        "beta": 1.09,
        "description": "Larsen & Toubro Limited is an Indian multinational EPC conglomerate executing large-scale infrastructure, power, defence, and heavy engineering projects.",
    },
}

DEMO_INDICES = {
    "^NSEI": {
        "name": "NIFTY 50",
        "price": 24618.70,
        "change": 112.35,
        "change_percent": 0.46,
    },
    "^BSESN": {
        "name": "SENSEX",
        "price": 81508.45,
        "change": 364.80,
        "change_percent": 0.45,
    },
}


class _TTLCache:
    def __init__(self, ttl_seconds: int = 120):
        self.ttl = ttl_seconds
        self._store: Dict[str, Tuple[float, Any]] = {}

    def get(self, key: str) -> Optional[Any]:
        item = self._store.get(key)
        if not item:
            return None
        ts, val = item
        if time.time() - ts > self.ttl:
            del self._store[key]
            return None
        return val

    def set(self, key: str, val: Any) -> None:
        self._store[key] = (time.time(), val)


_cache = _TTLCache(ttl_seconds=120)


def now_ist_iso() -> str:
    return datetime.now(IST).strftime("%Y-%m-%d %H:%M:%S IST")


def normalize_ticker(raw: str) -> Tuple[str, str]:
    cleaned = raw.strip().upper().replace("NSE:", "").replace("BSE:", "")
    if cleaned.startswith("^"):
        return cleaned, cleaned
    if cleaned.endswith(".NS") or cleaned.endswith(".BO"):
        base = cleaned.rsplit(".", 1)[0]
        return base, cleaned
    return cleaned, f"{cleaned}.NS"


def _safe_float(val: Any) -> Optional[float]:
    if val is None:
        return None
    try:
        f = float(val)
        if math.isnan(f) or math.isinf(f):
            return None
        return round(f, 4)
    except (TypeError, ValueError):
        return None


def _compute_history_stats(points: List[HistoricalPoint]) -> Dict[str, Optional[float]]:
    if len(points) < 5:
        return {
            "return_1m_pct": None,
            "return_3m_pct": None,
            "annualized_volatility_pct": None,
            "max_drawdown_3m_pct": None,
        }
    closes = [p.close for p in points if p.close > 0]
    if len(closes) < 5:
        return {
            "return_1m_pct": None,
            "return_3m_pct": None,
            "annualized_volatility_pct": None,
            "max_drawdown_3m_pct": None,
        }

    latest = closes[-1]
    idx_1m = max(0, len(closes) - 22)
    return_1m = round(((latest - closes[idx_1m]) / closes[idx_1m]) * 100, 2)
    return_3m = round(((latest - closes[0]) / closes[0]) * 100, 2)

    daily_returns: List[float] = []
    for i in range(1, len(closes)):
        if closes[i - 1] > 0:
            daily_returns.append((closes[i] - closes[i - 1]) / closes[i - 1])

    vol_pct: Optional[float] = None
    if len(daily_returns) >= 5:
        mean_r = sum(daily_returns) / len(daily_returns)
        var = sum((r - mean_r) ** 2 for r in daily_returns) / (len(daily_returns) - 1)
        vol_pct = round(math.sqrt(var) * math.sqrt(252) * 100, 2)

    peak = closes[0]
    max_dd = 0.0
    for c in closes:
        if c > peak:
            peak = c
        if peak > 0:
            dd = ((c - peak) / peak) * 100.0
            if dd < max_dd:
                max_dd = dd

    return {
        "return_1m_pct": return_1m,
        "return_3m_pct": return_3m,
        "annualized_volatility_pct": vol_pct,
        "max_drawdown_3m_pct": round(abs(max_dd), 2),
    }


def _generate_demo_history(base_ticker: str, days: int = 65) -> List[HistoricalPoint]:
    meta = KNOWN_INDIAN_STOCKS.get(base_ticker)
    end_price = meta["price"] if meta else 1000.0
    seed = sum(ord(ch) for ch in base_ticker)
    points: List[HistoricalPoint] = []
    today = datetime.now(IST).date()

    # Deterministic smooth walk ending cleanly at end_price
    raw_series: List[float] = []
    val = end_price * 0.94
    for i in range(days):
        wave = math.sin((i + seed) * 0.27) * 0.011 + math.cos((i + seed) * 0.13) * 0.006
        drift = 0.0011
        val = val * (1.0 + drift + wave)
        raw_series.append(val)

    scale = end_price / raw_series[-1] if raw_series else 1.0
    cur_date = today - timedelta(days=int(days * 1.45))
    idx = 0
    while idx < days:
        cur_date += timedelta(days=1)
        if cur_date.weekday() >= 5:
            continue
        close = round(raw_series[idx] * scale, 2)
        prev = round(raw_series[max(0, idx - 1)] * scale, 2)
        high = round(max(close, prev) * 1.011, 2)
        low = round(min(close, prev) * 0.989, 2)
        vol = int(1200000 + ((idx * 971 + seed * 313) % 2400000))
        points.append(
            HistoricalPoint(
                date=cur_date.strftime("%Y-%m-%d"),
                open=prev,
                high=high,
                low=low,
                close=close,
                volume=vol,
            )
        )
        idx += 1
    return points


def _parse_yf_news(raw_news: Any, base_ticker: str) -> List[NewsItem]:
    items: List[NewsItem] = []
    if not raw_news or not isinstance(raw_news, list):
        return items

    for idx, entry in enumerate(raw_news[:6]):
        if not isinstance(entry, dict):
            continue
        # Handle both legacy yfinance dict and newer nested 'content' dict
        content = entry.get("content") if isinstance(entry.get("content"), dict) else entry
        title = content.get("title") or entry.get("title") or ""
        if not title:
            continue

        publisher = "Market Wire"
        provider = content.get("provider")
        if isinstance(provider, dict) and provider.get("displayName"):
            publisher = str(provider["displayName"])
        elif entry.get("publisher"):
            publisher = str(entry["publisher"])

        url = None
        canon = content.get("canonicalUrl") or content.get("clickThroughUrl")
        if isinstance(canon, dict) and canon.get("url"):
            url = str(canon["url"])
        elif entry.get("link"):
            url = str(entry["link"])

        pub_date = content.get("pubDate") or ""
        if not pub_date and entry.get("providerPublishTime"):
            try:
                dt = datetime.fromtimestamp(int(entry["providerPublishTime"]), tz=IST)
                pub_date = dt.strftime("%Y-%m-%d %H:%M IST")
            except Exception:
                pub_date = "Recent"
        if not pub_date:
            pub_date = "Recent"

        summary = content.get("summary") or content.get("description")
        items.append(
            NewsItem(
                id=f"yf-news-{base_ticker}-{idx}",
                title=str(title),
                publisher=publisher,
                url=url,
                published_at=str(pub_date),
                summary=str(summary)[:320] if summary else None,
                source_type="yfinance_news",
                suspicious=False,
                verification_status="partially_verified" if url else "unverified",
            )
        )
    return items


def _fetch_yf_history_sync(yf_symbol: str, period: str = "3mo") -> List[HistoricalPoint]:
    ticker_obj = yf.Ticker(yf_symbol)
    hist = ticker_obj.history(period=period, interval="1d", timeout=6)
    if hist is None or hist.empty:
        return []
    points: List[HistoricalPoint] = []
    for dt_idx, row in hist.iterrows():
        close_val = _safe_float(row.get("Close"))
        if close_val is None:
            continue
        open_val = _safe_float(row.get("Open")) or close_val
        high_val = _safe_float(row.get("High")) or close_val
        low_val = _safe_float(row.get("Low")) or close_val
        vol_raw = row.get("Volume")
        vol_int = int(vol_raw) if vol_raw is not None and not math.isnan(float(vol_raw)) else 0
        date_str = dt_idx.strftime("%Y-%m-%d") if hasattr(dt_idx, "strftime") else str(dt_idx)[:10]
        points.append(
            HistoricalPoint(
                date=date_str,
                open=round(open_val, 2),
                high=round(high_val, 2),
                low=round(low_val, 2),
                close=round(close_val, 2),
                volume=vol_int,
            )
        )
    return points


def fetch_stock_history(raw_ticker: str, period: str = "3mo") -> StockHistoryResponse:
    base_ticker, yf_symbol = normalize_ticker(raw_ticker)
    valid_periods = {"1mo": 22, "3mo": 65, "6mo": 125, "1y": 250}
    norm_period = period if period in valid_periods else "3mo"
    cache_key = f"hist:{yf_symbol}:{norm_period}"
    cached = _cache.get(cache_key)
    if cached:
        return cached

    ts = now_ist_iso()
    try:
        points = _fetch_yf_history_sync(yf_symbol, norm_period)
        if points:
            resp = StockHistoryResponse(
                ticker=base_ticker,
                yf_symbol=yf_symbol,
                period=norm_period,
                points=points,
                data_mode="LIVE_OR_DELAYED",
                data_source=f"Yahoo Finance ({yf_symbol})",
                timestamp=ts,
            )
            _cache.set(cache_key, resp)
            return resp
    except Exception:
        pass

    # Fallback ONLY for known stocks and clearly labeled DEMO_FALLBACK
    demo_days = valid_periods.get(norm_period, 65)
    points = _generate_demo_history(base_ticker, days=demo_days) if base_ticker in KNOWN_INDIAN_STOCKS else []
    resp = StockHistoryResponse(
        ticker=base_ticker,
        yf_symbol=yf_symbol,
        period=norm_period,
        points=points,
        data_mode="DEMO_FALLBACK",
        data_source="SIGNAL AI Demo Historical Series (Live feed unavailable)",
        timestamp=ts,
    )
    _cache.set(cache_key, resp)
    return resp


def fetch_stock_detail(raw_ticker: str) -> Optional[StockDetailResponse]:
    base_ticker, yf_symbol = normalize_ticker(raw_ticker)
    cache_key = f"detail:{yf_symbol}"
    cached = _cache.get(cache_key)
    if cached:
        return cached

    ts = now_ist_iso()
    try:
        ticker_obj = yf.Ticker(yf_symbol)
        hist_points = _fetch_yf_history_sync(yf_symbol, "3mo")
        info: Dict[str, Any] = {}
        try:
            info = ticker_obj.info or {}
        except Exception:
            info = {}

        fast = None
        try:
            fast = ticker_obj.fast_info
        except Exception:
            fast = None

        current_price = (
            _safe_float(info.get("currentPrice"))
            or _safe_float(info.get("regularMarketPrice"))
            or (_safe_float(getattr(fast, "last_price", None)) if fast else None)
            or (hist_points[-1].close if hist_points else None)
        )
        prev_close = (
            _safe_float(info.get("previousClose"))
            or _safe_float(info.get("regularMarketPreviousClose"))
            or (_safe_float(getattr(fast, "previous_close", None)) if fast else None)
            or (hist_points[-2].close if len(hist_points) >= 2 else None)
        )

        if current_price is not None:
            change = round(current_price - prev_close, 2) if prev_close else None
            change_pct = round((change / prev_close) * 100, 2) if (change is not None and prev_close) else None
            stats = _compute_history_stats(hist_points)
            known = KNOWN_INDIAN_STOCKS.get(base_ticker, {})
            company_name = (
                info.get("longName")
                or info.get("shortName")
                or known.get("company_name")
                or f"{base_ticker} (NSE)"
            )
            news_raw = []
            try:
                news_raw = ticker_obj.news or []
            except Exception:
                news_raw = []

            resp = StockDetailResponse(
                ticker=base_ticker,
                yf_symbol=yf_symbol,
                company_name=str(company_name),
                exchange=str(info.get("exchange") or "NSE"),
                sector=str(info.get("sector") or known.get("sector") or "Indian Equities"),
                industry=str(info.get("industry") or known.get("industry") or "Listed Equity"),
                currency=str(info.get("currency") or "INR"),
                current_price=round(current_price, 2),
                previous_close=round(prev_close, 2) if prev_close else None,
                change=change,
                change_percent=change_pct,
                day_high=_safe_float(info.get("dayHigh")) or (hist_points[-1].high if hist_points else None),
                day_low=_safe_float(info.get("dayLow")) or (hist_points[-1].low if hist_points else None),
                volume=int(info.get("volume")) if info.get("volume") else (hist_points[-1].volume if hist_points else None),
                description=str(info.get("longBusinessSummary") or known.get("description") or f"{company_name} is listed on Indian equity markets ({yf_symbol})."),
                metrics=StockMetrics(
                    pe_ratio=_safe_float(info.get("trailingPE")) or known.get("pe_ratio"),
                    forward_pe=_safe_float(info.get("forwardPE")) or known.get("forward_pe"),
                    pb_ratio=_safe_float(info.get("priceToBook")) or known.get("pb_ratio"),
                    market_cap=_safe_float(info.get("marketCap")) or known.get("market_cap"),
                    fifty_two_week_high=_safe_float(info.get("fiftyTwoWeekHigh")) or known.get("week52_high"),
                    fifty_two_week_low=_safe_float(info.get("fiftyTwoWeekLow")) or known.get("week52_low"),
                    dividend_yield=_safe_float(info.get("dividendYield")) or known.get("dividend_yield"),
                    roe=_safe_float(info.get("returnOnEquity")) or known.get("roe"),
                    profit_margin=_safe_float(info.get("profitMargins")) or known.get("profit_margin"),
                    revenue_growth=_safe_float(info.get("revenueGrowth")) or known.get("revenue_growth"),
                    debt_to_equity=_safe_float(info.get("debtToEquity")) or known.get("debt_to_equity"),
                    beta=_safe_float(info.get("beta")) or known.get("beta"),
                    return_1m_pct=stats["return_1m_pct"],
                    return_3m_pct=stats["return_3m_pct"],
                    annualized_volatility_pct=stats["annualized_volatility_pct"],
                    max_drawdown_3m_pct=stats["max_drawdown_3m_pct"],
                ),
                news=_parse_yf_news(news_raw, base_ticker),
                data_mode="LIVE_OR_DELAYED",
                data_source=f"Yahoo Finance / NSE ({yf_symbol})",
                data_notice="Market quotes via Yahoo Finance (typically 15-min delayed or latest NSE close).",
                timestamp=ts,
            )
            _cache.set(cache_key, resp)
            return resp
    except Exception:
        pass

    # Honest fallback ONLY for known Indian stocks when yfinance is unavailable
    known = KNOWN_INDIAN_STOCKS.get(base_ticker)
    if not known:
        return None

    demo_hist = _generate_demo_history(base_ticker, days=65)
    stats = _compute_history_stats(demo_hist)
    price = known["price"]
    prev = known["prev_close"]
    change = round(price - prev, 2)
    change_pct = round((change / prev) * 100, 2)

    resp = StockDetailResponse(
        ticker=base_ticker,
        yf_symbol=yf_symbol,
        company_name=known["company_name"],
        exchange="NSE",
        sector=known["sector"],
        industry=known["industry"],
        currency="INR",
        current_price=price,
        previous_close=prev,
        change=change,
        change_percent=change_pct,
        day_high=round(price * 1.008, 2),
        day_low=round(price * 0.991, 2),
        volume=3420150,
        description=known["description"],
        metrics=StockMetrics(
            pe_ratio=known["pe_ratio"],
            forward_pe=known["forward_pe"],
            pb_ratio=known["pb_ratio"],
            market_cap=known["market_cap"],
            fifty_two_week_high=known["week52_high"],
            fifty_two_week_low=known["week52_low"],
            dividend_yield=known["dividend_yield"],
            roe=known["roe"],
            profit_margin=known["profit_margin"],
            revenue_growth=known["revenue_growth"],
            debt_to_equity=known["debt_to_equity"],
            beta=known["beta"],
            return_1m_pct=stats["return_1m_pct"],
            return_3m_pct=stats["return_3m_pct"],
            annualized_volatility_pct=stats["annualized_volatility_pct"],
            max_drawdown_3m_pct=stats["max_drawdown_3m_pct"],
        ),
        news=[
            NewsItem(
                id=f"demo-news-{base_ticker}-1",
                title=f"{known['company_name']} quarterly operational metrics & sector commentary (DEMO REFERENCE)",
                publisher="SIGNAL AI Demo Reference",
                url=None,
                published_at="Offline Snapshot",
                summary="Live Yahoo Finance news feed is unreachable in offline mode. Add a custom event in the Market Shock panel to test live feed analysis.",
                source_type="demo_reference",
                suspicious=False,
                verification_status="partially_verified",
            )
        ],
        data_mode="DEMO_FALLBACK",
        data_source="SIGNAL AI Offline Demo Snapshot (Yahoo Finance unreachable)",
        data_notice="DEMO DATA: Live Yahoo Finance feed could not be reached. Displaying clearly labeled illustrative snapshot — NOT live NSE prices.",
        timestamp=ts,
    )
    _cache.set(cache_key, resp)
    return resp


def _fetch_index(symbol: str, display_name: str) -> MarketIndex:
    ts = now_ist_iso()
    cache_key = f"idx:{symbol}"
    cached = _cache.get(cache_key)
    if cached:
        return cached

    try:
        t = yf.Ticker(symbol)
        hist = t.history(period="5d", interval="1d", timeout=5)
        if hist is not None and not hist.empty:
            closes = [float(c) for c in hist["Close"].tolist() if c is not None]
            if closes:
                price = round(closes[-1], 2)
                prev = round(closes[-2], 2) if len(closes) >= 2 else price
                chg = round(price - prev, 2)
                chg_pct = round((chg / prev) * 100, 2) if prev else 0.0
                idx_obj = MarketIndex(
                    symbol=symbol,
                    name=display_name,
                    price=price,
                    change=chg,
                    change_percent=chg_pct,
                    data_mode="LIVE_OR_DELAYED",
                    data_source=f"Yahoo Finance ({symbol})",
                    timestamp=ts,
                )
                _cache.set(cache_key, idx_obj)
                return idx_obj
    except Exception:
        pass

    demo = DEMO_INDICES[symbol]
    idx_obj = MarketIndex(
        symbol=symbol,
        name=display_name,
        price=demo["price"],
        change=demo["change"],
        change_percent=demo["change_percent"],
        data_mode="DEMO_FALLBACK",
        data_source="SIGNAL AI Offline Demo Snapshot",
        timestamp=ts,
    )
    _cache.set(cache_key, idx_obj)
    return idx_obj


def fetch_market_overview() -> MarketOverviewResponse:
    ts = now_ist_iso()
    indices = [
        _fetch_index("^NSEI", "NIFTY 50"),
        _fetch_index("^BSESN", "SENSEX"),
    ]
    suggested: List[StockSummaryCard] = []
    any_demo = any(i.data_mode == "DEMO_FALLBACK" for i in indices)

    for ticker in SUGGESTED_TICKERS:
        detail = fetch_stock_detail(ticker)
        if detail:
            if detail.data_mode == "DEMO_FALLBACK":
                any_demo = True
            suggested.append(
                StockSummaryCard(
                    ticker=detail.ticker,
                    yf_symbol=detail.yf_symbol,
                    company_name=detail.company_name,
                    sector=detail.sector,
                    price=detail.current_price,
                    change=detail.change,
                    change_percent=detail.change_percent,
                    market_cap=detail.metrics.market_cap,
                    pe_ratio=detail.metrics.pe_ratio,
                    data_mode=detail.data_mode,
                    data_source=detail.data_source,
                    timestamp=detail.timestamp,
                )
            )

    note = (
        "DEMO DATA ACTIVE: External market feed unreachable; displaying clearly labeled offline reference snapshots."
        if any_demo
        else "Live/delayed NSE & BSE market data via Yahoo Finance. Quotes may be delayed up to 15 minutes."
    )

    return MarketOverviewResponse(
        indices=indices,
        suggested_stocks=suggested,
        market_status_note=note,
        timestamp=ts,
    )
