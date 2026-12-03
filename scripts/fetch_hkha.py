#!/usr/bin/env python3
"""
Fetch latest Hong Kong Housing Authority (HKHA) Public Rental Housing allocation status
and income/asset limits, then update data/prh-data.json when a new month is published.

Uses only the Python standard library so GitHub Actions needs no extra packages.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sys
import urllib.request
from html.parser import HTMLParser
from pathlib import Path

ALLOCATION_URL = "https://www.housingauthority.gov.hk/tc/flat-application/allocation-status/index.html"
LIMITS_URL = "https://www.housingauthority.gov.hk/tc/flat-application/income-and-asset-limits/index.html"
USER_AGENT = "Mozilla/5.0 (compatible; HK-PRH-Tracker/1.0; +https://github.com/framzkfongus-alt/hk-prh-tracker)"

DISTRICTS = ["市區", "擴展市區", "新界", "離島"]
SIZE_MAP = {
    "2人": "2",
    "3人": "3",
    "4人": "4",
    "5人": "5",
    "6人": "6",
    "7人或以上": "7+",
}


class SimpleTableParser(HTMLParser):
    """Extract all HTML tables as lists of rows of cell strings, plus full visible text."""

    def __init__(self) -> None:
        super().__init__()
        self.tables: list[list[list[str]]] = []
        self._in_table = False
        self._in_row = False
        self._in_cell = False
        self._skip_depth = 0
        self._current_table: list[list[str]] = []
        self._current_row: list[str] = []
        self._current_cell: list[str] = []
        self._text_parts: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        tag = tag.lower()
        if tag in ("script", "style", "noscript"):
            self._skip_depth += 1
            return
        if self._skip_depth:
            return
        if tag == "table":
            self._in_table = True
            self._current_table = []
        elif tag == "tr" and self._in_table:
            self._in_row = True
            self._current_row = []
        elif tag in ("td", "th") and self._in_row:
            self._in_cell = True
            self._current_cell = []

    def handle_endtag(self, tag: str) -> None:
        tag = tag.lower()
        if tag in ("script", "style", "noscript") and self._skip_depth:
            self._skip_depth -= 1
            return
        if self._skip_depth:
            return
        if tag in ("td", "th") and self._in_cell:
            self._in_cell = False
            text = re.sub(r"\s+", " ", "".join(self._current_cell)).strip()
            self._current_row.append(text)
        elif tag == "tr" and self._in_row:
            self._in_row = False
            if any(c for c in self._current_row):
                self._current_table.append(self._current_row)
        elif tag == "table" and self._in_table:
            self._in_table = False
            if self._current_table:
                self.tables.append(self._current_table)

    def handle_data(self, data: str) -> None:
        if self._skip_depth:
            return
        self._text_parts.append(data)
        if self._in_cell:
            self._current_cell.append(data)

    @property
    def full_text(self) -> str:
        return re.sub(r"\s+", " ", "".join(self._text_parts))


def fetch_html(url: str, timeout: int = 30) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        raw = resp.read()
        encoding = resp.headers.get_content_charset() or "utf-8"
        return raw.decode(encoding, errors="replace")


def parse_prh_number(cell: str) -> int | None:
    """Convert 'G 1 489 100' or 'G1489100' -> 1489100."""
    m = re.search(r"[GU]\s*([\d\s,]+)", cell)
    if not m:
        return None
    digits = re.sub(r"[^\d]", "", m.group(1))
    return int(digits) if digits else None


def parse_general_family_table(table: list[list[str]]) -> dict[str, dict[str, int]] | None:
    """Detect and parse a 2人..7人或以上 general-family highest-number table."""
    result: dict[str, dict[str, int]] = {}
    for row in table:
        if len(row) < 5:
            continue
        size_key = SIZE_MAP.get(row[0].replace(" ", ""))
        if not size_key:
            continue
        vals = [parse_prh_number(c) for c in row[1:5]]
        if all(v is not None for v in vals):
            result[size_key] = {DISTRICTS[i]: int(vals[i]) for i in range(4)}
    return result if len(result) >= 5 else None


def parse_allocation_page(html: str) -> dict:
    parser = SimpleTableParser()
    parser.feed(html)
    text = parser.full_text

    # Period: 截至2026年10月底
    period_match = re.search(r"截至\s*(\d{4})\s*年\s*(\d{1,2})\s*月底", text)
    if not period_match:
        raise ValueError("Could not find official period (截至YYYY年M月底) on HKHA page.")
    year, month = int(period_match.group(1)), int(period_match.group(2))
    period = f"{year:04d}-{month:02d}"
    period_label = f"截至 {year} 年 {month} 月底"

    # Revised date: 修訂日期: 2026年11月17日
    rev_match = re.search(r"修訂日期\s*[:：]\s*(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日", text)
    revised_date = (
        f"{int(rev_match.group(1)):04d}-{int(rev_match.group(2)):02d}-{int(rev_match.group(3)):02d}"
        if rev_match
        else dt.date.today().isoformat()
    )

    # First two matching general-family tables are (1) Detailed Vetting and (2) Accepted Allocation
    gf_tables = []
    for tbl in parser.tables:
        parsed = parse_general_family_table(tbl)
        if parsed:
            gf_tables.append(parsed)
        if len(gf_tables) == 2:
            break

    if len(gf_tables) < 2:
        raise ValueError(f"Expected 2 general-family tables, found {len(gf_tables)}.")

    # Optional urban transfer thresholds table
    thresholds = []
    for tbl in parser.tables:
        if any("登記日期" in " ".join(r) and "家庭人數" in " ".join(r) for r in tbl):
            for r in tbl[1:]:
                if len(r) >= 3 and ("人" in r[1]):
                    num_match = re.search(r"G\s*(\d+)", r[2])
                    thresholds.append(
                        {
                            "group": r[1],
                            "maxDate": r[0],
                            "maxNo": int(num_match.group(1)) if num_match else 0,
                            "label": r[2],
                        }
                    )
            if thresholds:
                break

    return {
        "period": period,
        "periodLabel": period_label,
        "revisedDate": revised_date,
        "review": gf_tables[0],
        "alloc": gf_tables[1],
        "urbanTransferThresholds": thresholds,
    }


def parse_limits_page(html: str) -> dict | None:
    parser = SimpleTableParser()
    parser.feed(html)
    text = parser.full_text

    eff_match = re.search(r"(\d{4}\s*年\s*\d{1,2}\s*月\s*\d{1,2}\s*日起生效)", text)
    effective = re.sub(r"\s+", "", eff_match.group(1)) if eff_match else None

    for tbl in parser.tables:
        rows_out = []
        for r in tbl:
            if len(r) >= 3 and re.match(r"^\d+人", r[0].replace(" ", "")):
                inc = re.sub(r"[^\d]", "", r[1])
                ast = re.sub(r"[^\d]", "", r[2])
                if inc and ast:
                    rows_out.append({"size": r[0].replace(" ", ""), "income": int(inc), "asset": int(ast)})
        if len(rows_out) >= 6 and rows_out[0]["size"] == "1人":
            return {
                "effectiveDate": f"{effective}" if effective else "以房委會最新公佈為準",
                "table": rows_out,
            }
    return None


def update_dataset(data_path: Path, alloc_data: dict, limits_data: dict | None, dry_run: bool = False) -> bool:
    with data_path.open("r", encoding="utf-8") as f:
        data = json.load(f)

    changed = False
    period = alloc_data["period"]
    profile = data["profile"]
    size_key = str(profile.get("familySize", 4))
    district = profile.get("district", "擴展市區")

    # Update officialLatest
    prev_period = data.get("officialLatest", {}).get("period")
    if (
        prev_period != period
        or data["officialLatest"].get("review") != alloc_data["review"]
        or data["officialLatest"].get("alloc") != alloc_data["alloc"]
    ):
        data["officialLatest"]["period"] = period
        data["officialLatest"]["periodLabel"] = alloc_data["periodLabel"]
        data["officialLatest"]["revisedDate"] = alloc_data["revisedDate"]
        data["officialLatest"]["review"] = alloc_data["review"]
        data["officialLatest"]["alloc"] = alloc_data["alloc"]
        if alloc_data.get("urbanTransferThresholds"):
            data["officialLatest"]["urbanTransferThresholds"] = alloc_data["urbanTransferThresholds"]
        data["meta"]["officialPeriod"] = period
        data["meta"]["officialPeriodLabel"] = alloc_data["periodLabel"]
        data["meta"]["officialRevisedDate"] = alloc_data["revisedDate"]
        changed = True

    # Update history for tracked household size & district
    new_rev = alloc_data["review"][size_key][district]
    new_alloc = alloc_data["alloc"][size_key][district]
    existing_months = {item["month"]: item for item in data["history"]}

    if period not in existing_months:
        data["history"].append(
            {
                "month": period,
                "excelMonth": None,
                "excelReview": None,
                "excelAlloc": None,
                "excelDiffReview": None,
                "excelDiffAlloc": None,
                "excelMa3Review": None,
                "excelMa3Alloc": None,
                "verifiedReview": new_rev,
                "verifiedAlloc": new_alloc,
                "onlineReview": new_rev,
                "onlineAlloc": new_alloc,
                "status": "official_auto",
                "source": f"房委會官網自動抓取 ({alloc_data['revisedDate']})",
                "note": f"GitHub Actions 自動由房委會官網同步（{alloc_data['periodLabel']}）。",
            }
        )
        data["history"].sort(key=lambda x: x["month"])
        changed = True
    elif existing_months[period].get("status") == "official_auto":
        row = existing_months[period]
        if row["verifiedReview"] != new_rev or row["verifiedAlloc"] != new_alloc:
            row["verifiedReview"] = new_rev
            row["verifiedAlloc"] = new_alloc
            row["onlineReview"] = new_rev
            row["onlineAlloc"] = new_alloc
            row["source"] = f"房委會官網自動抓取 ({alloc_data['revisedDate']})"
            changed = True

    if limits_data and limits_data.get("table"):
        if data["incomeAssetLimits"].get("table") != limits_data["table"]:
            data["incomeAssetLimits"]["effectiveDate"] = limits_data["effectiveDate"]
            data["incomeAssetLimits"]["table"] = limits_data["table"]
            changed = True

    if changed:
        data["meta"]["lastUpdated"] = dt.date.today().isoformat()
        if not dry_run:
            with data_path.open("w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
                f.write("\n")

    print(
        f"[HKHA Sync] Period={period} ({alloc_data['revisedDate']}) | "
        f"{size_key}人·{district}: 審查={new_rev:,}, 配房={new_alloc:,} | changed={changed}"
    )
    return changed


def main() -> int:
    ap = argparse.ArgumentParser(description="Sync latest HKHA PRH data into data/prh-data.json")
    ap.add_argument("--data", type=Path, default=Path("data/prh-data.json"))
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    alloc_html = fetch_html(ALLOCATION_URL)
    alloc_data = parse_allocation_page(alloc_html)

    limits_data = None
    try:
        limits_html = fetch_html(LIMITS_URL)
        limits_data = parse_limits_page(limits_html)
    except Exception as exc:
        print(f"[Warning] Could not refresh income/asset limits: {exc}", file=sys.stderr)

    update_dataset(args.data, alloc_data, limits_data, dry_run=args.dry_run)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
