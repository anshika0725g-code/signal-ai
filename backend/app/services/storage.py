import json
import os
import threading
from pathlib import Path
from typing import Any, Dict, List, Optional

from app.models import ResearchReport, ShockFeedItem

DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"
STORE_PATH = DATA_DIR / "store.json"
STARTING_CASH = 100000.0

_lock = threading.Lock()


def _default_store() -> Dict[str, Any]:
    return {
        "history": [],
        "shocks": {},
        "portfolio": {
            "starting_balance": STARTING_CASH,
            "cash_balance": STARTING_CASH,
            "holdings": [],
        },
    }


def _read_store() -> Dict[str, Any]:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not STORE_PATH.exists():
        data = _default_store()
        _write_store_unlocked(data)
        return data
    try:
        with open(STORE_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
        if not isinstance(data, dict):
            return _default_store()
        data.setdefault("history", [])
        data.setdefault("shocks", {})
        data.setdefault(
            "portfolio",
            {
                "starting_balance": STARTING_CASH,
                "cash_balance": STARTING_CASH,
                "holdings": [],
            },
        )
        return data
    except Exception:
        return _default_store()


def _write_store_unlocked(data: Dict[str, Any]) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    tmp_path = STORE_PATH.with_suffix(".tmp")
    with open(tmp_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)
    os.replace(tmp_path, STORE_PATH)


def save_report(report: ResearchReport) -> None:
    with _lock:
        data = _read_store()
        history: List[Dict[str, Any]] = data["history"]
        history.insert(0, report.model_dump())
        data["history"] = history[:50]
        _write_store_unlocked(data)


def list_reports() -> List[ResearchReport]:
    with _lock:
        data = _read_store()
        reports: List[ResearchReport] = []
        for item in data.get("history", []):
            try:
                reports.append(ResearchReport(**item))
            except Exception:
                continue
        return reports


def get_report_by_id(report_id: str) -> Optional[ResearchReport]:
    for r in list_reports():
        if r.report_id == report_id:
            return r
    return None


def get_latest_report_for_ticker(ticker: str) -> Optional[ResearchReport]:
    t_upper = ticker.strip().upper()
    for r in list_reports():
        if r.ticker.upper() == t_upper:
            return r
    return None


def add_shock_item(item: ShockFeedItem) -> List[ShockFeedItem]:
    with _lock:
        data = _read_store()
        shocks_map: Dict[str, List[Dict[str, Any]]] = data.setdefault("shocks", {})
        ticker_list = shocks_map.setdefault(item.ticker.upper(), [])
        ticker_list.insert(0, item.model_dump())
        shocks_map[item.ticker.upper()] = ticker_list[:20]
        _write_store_unlocked(data)
        return [ShockFeedItem(**x) for x in shocks_map[item.ticker.upper()]]


def get_shocks_for_ticker(ticker: str) -> List[ShockFeedItem]:
    with _lock:
        data = _read_store()
        raw = data.get("shocks", {}).get(ticker.upper(), [])
        res: List[ShockFeedItem] = []
        for x in raw:
            try:
                res.append(ShockFeedItem(**x))
            except Exception:
                continue
        return res


def clear_shocks_for_ticker(ticker: str) -> None:
    with _lock:
        data = _read_store()
        if ticker.upper() in data.get("shocks", {}):
            data["shocks"][ticker.upper()] = []
            _write_store_unlocked(data)


def get_portfolio_state() -> Dict[str, Any]:
    with _lock:
        data = _read_store()
        return data["portfolio"]


def save_portfolio_state(portfolio: Dict[str, Any]) -> None:
    with _lock:
        data = _read_store()
        data["portfolio"] = portfolio
        _write_store_unlocked(data)
