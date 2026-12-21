import json
import time
from typing import Any

import requests

TRUNCgil_URL = "https://finans.truncgil.com/today.json"
BACKUP_URL = "http://localhost:3000/api/rates"
HAREM_SOCKET_URL = "wss://socket.haremaltin.com/socket.io/?EIO=4&transport=websocket"


def get_json(url, timeout=10):
    r = requests.get(url, timeout=timeout, headers={"User-Agent": "Mozilla/5.0", "Accept": "application/json"})
    r.raise_for_status()
    return r.json()


def to_num(v: Any):
    s = str(v or "").strip()
    if not s:
        return None
    # Turkish format: 1.234,56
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


def pick_truncgil(data: dict, key: str):
    row = data.get(key) or {}
    alis = row.get("Alış") or row.get("Alis") or row.get("alis")
    satis = row.get("Satış") or row.get("Satis") or row.get("satis")
    return {
        "code": key,
        "alis": alis,
        "satis": satis,
        "alis_num": to_num(alis),
        "satis_num": to_num(satis),
        "degisim": row.get("Değişim") or row.get("Degisim"),
    }


def fetch_market():
    data = get_json(TRUNCgil_URL, timeout=10)
    return {
        "usd": pick_truncgil(data, "USD"),
        "eur": pick_truncgil(data, "EUR"),
        "ayar22": pick_truncgil(data, "22-ayar-bilezik"),
        "gram24": pick_truncgil(data, "gram-altin"),
        "gram_has": pick_truncgil(data, "gram-has-altin"),
        "source": "truncgil-live",
    }


def main():
    print("Canli piyasa verisi testi (USD/EUR/22 Ayar/24 Ayar). Kapatmak icin CTRL+C", flush=True)

    # Ilk kanit
    try:
        backup = get_json(BACKUP_URL, timeout=8)
        print("BACKUP_JSON=" + json.dumps(backup, ensure_ascii=False), flush=True)
    except Exception as e:
        print("BACKUP_HATA=" + str(e), flush=True)

    last = None
    while True:
        try:
            payload: dict[str, Any] = {"ts": int(time.time())}
            try:
                payload["market"] = fetch_market()
            except Exception as e:
                payload["market_error"] = str(e)

            current = json.dumps(payload.get("market"), ensure_ascii=False, sort_keys=True)
            if current != last:
                print("DATA_JSON=" + json.dumps(payload, ensure_ascii=False), flush=True)
                last = current

            time.sleep(1)  # saniye bazli kontrol
        except KeyboardInterrupt:
            print("KAPATILDI", flush=True)
            break
        except Exception as e:
            print("DONGU_HATA=" + str(e), flush=True)
            time.sleep(1)


if __name__ == "__main__":
    main()
