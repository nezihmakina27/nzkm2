import json
import re
import time
from typing import Any

import requests

# Harem/serbest (foreks) kaynakları
SOURCES = {
    "usd_try": {
        "name": "USD/TRY (Serbest Piyasa)",
        "url": "https://www.foreks.com/dolar/",
    },
    "eur_try_harem": {
        "name": "EUR/TRY (HAREM)",
        "url": "https://www.foreks.com/sembol-detay/o2036/eurtry-hrm/harem-euro-turk-lirasi/",
    },
    "gram_altin_24ayar": {
        "name": "Gram Altın 24 Ayar (Serbest Piyasa)",
        "url": "https://www.foreks.com/sembol-detay/o15/gr-altinser/serbest-piyasa-altin-tl-gr/",
    },
    "ayar22": {
        "name": "22 Ayar Bilezik (Gram/TL)",
        "url": "https://www.foreks.com/sembol-detay/o31/22-ayar/22-ayar-bilezik-gram-tl/",
    },
    "gram_has_altin": {
        "name": "Gram Has Altın",
        "url": "https://www.foreks.com/sembol-detay/o389/gram-has-altin/gram-has-altin/",
    },
}

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7",
}


def to_num(v: Any):
    s = str(v or "").strip()
    if not s:
        return None
    # Turkish format 1.234,56
    if "," in s and "." in s:
        if s.rfind(",") > s.rfind("."):
            s = s.replace(".", "").replace(",", ".")
        else:
            s = s.replace(",", "")
    elif "," in s:
        s = s.replace(".", "").replace(",", ".")
    try:
        return float(s)
    except Exception:
        return None


def fetch_one(key: str, meta: dict):
    r = requests.get(meta["url"], headers=HEADERS, timeout=10)
    r.raise_for_status()
    html = r.text
    title_m = re.search(r"<h1[^>]*>(.*?)</h1>", html, re.S | re.I)
    title = re.sub(r"\s+", " ", title_m.group(1)).strip() if title_m else meta["name"]

    alis = satis = None
    m = re.search(r"Alış[^0-9]*([0-9\.,]+)\s*TL.*?Satış[^0-9]*([0-9\.,]+)\s*TL", html, re.S | re.I)
    if m:
        alis, satis = m.group(1), m.group(2)

    # fallback: try to get main price
    price_m = re.search(r"<h2[^>]*>\s*([0-9\.,]+)\s*</h2>", html, re.S | re.I)
    last = price_m.group(1) if price_m else (satis or alis)

    return {
        "key": key,
        "name": title,
        "alis": alis,
        "satis": satis,
        "alis_num": to_num(alis),
        "satis_num": to_num(satis),
        "last": last,
        "last_num": to_num(last),
        "url": meta["url"],
    }


def fetch_all():
    out = {}
    errors = {}
    for key, meta in SOURCES.items():
        try:
            out[key] = fetch_one(key, meta)
        except Exception as e:
            errors[key] = str(e)[:160]
    return out, errors


def main():
    print("Foreks/Harem canli piyasa basladi. Kapatmak icin CTRL+C", flush=True)
    last_line = None
    while True:
        try:
            data, errors = fetch_all()
            payload = {"ts": int(time.time()), "ok": bool(data), "data": data, "errors": errors}
            line = json.dumps(payload, ensure_ascii=False, sort_keys=True)
            if line != last_line:
                print("DATA_JSON=" + json.dumps(payload, ensure_ascii=False), flush=True)
                last_line = line
            else:
                print("ALIVE_JSON=" + json.dumps({"ts": payload["ts"], "ok": payload["ok"], "usd": (data.get("usd_try") or {}).get("satis"), "eur": (data.get("eur_try_harem") or {}).get("satis"), "gram24": (data.get("gram_altin_24ayar") or {}).get("satis"), "ayar22": (data.get("ayar22") or {}).get("satis")}, ensure_ascii=False), flush=True)
            time.sleep(2)
        except KeyboardInterrupt:
            print("KAPATILDI", flush=True)
            break
        except Exception as e:
            print("DONGU_HATA=" + str(e), flush=True)
            time.sleep(2)


if __name__ == "__main__":
    main()
