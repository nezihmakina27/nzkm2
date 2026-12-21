import json
import random
import time
from pathlib import Path

import requests

PROXY_FILE = Path(__file__).with_name("proxies_working.txt")
TARGET = "https://finans.truncgil.com/today.json"
BACKUP = "http://localhost:3000/api/rates"


def load_proxies():
    if not PROXY_FILE.exists():
        return []
    items = []
    for line in PROXY_FILE.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and ":" in line:
            items.append(line)
    random.shuffle(items)
    return items


def to_num(v):
    s = str(v or "").strip()
    if not s:
        return None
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


def pick(data, key):
    row = data.get(key) or {}
    alis = row.get("Alış") or row.get("alis")
    satis = row.get("Satış") or row.get("satis")
    return {
        "code": key,
        "alis": alis,
        "satis": satis,
        "alis_num": to_num(alis),
        "satis_num": to_num(satis),
        "degisim": row.get("Değişim") or row.get("Degisim"),
    }


def fetch_via_proxy(proxy):
    proxies = {"http": f"http://{proxy}", "https": f"http://{proxy}"}
    r = requests.get(TARGET, proxies=proxies, timeout=7, headers={"User-Agent": "Mozilla/5.0"})
    r.raise_for_status()
    d = r.json()
    return {
        "source": "truncgil-live",
        "proxy": proxy,
        "usd": pick(d, "USD"),
        "eur": pick(d, "EUR"),
        "ayar22": pick(d, "22-ayar-bilezik"),
        "gram24": pick(d, "gram-altin"),
        "gram_has": pick(d, "gram-has-altin"),
    }


def main():
    proxies = load_proxies()
    if not proxies:
        print("PROXY_YOK tools/proxies_working.txt bos", flush=True)
        return

    print(f"Basladi. Proxy sayisi={len(proxies)}. Kapatmak icin CTRL+C", flush=True)
    last = None
    i = 0
    bad = set()

    current = proxies[0]
    while True:
        try:
            proxy = current
            try:
                market = fetch_via_proxy(proxy)
                payload = {"ts": int(time.time()), "ok": True, "market": market}
                line = json.dumps(market, ensure_ascii=False, sort_keys=True)
                if line != last:
                    print("DATA_JSON=" + json.dumps(payload, ensure_ascii=False), flush=True)
                    last = line
                else:
                    # veri aynı ama canlı olduğunu göster
                    print("ALIVE_JSON=" + json.dumps({"ts": payload["ts"], "ok": True, "proxy": proxy, "usd": market["usd"]["satis"], "gram24": market["gram24"]["satis"]}, ensure_ascii=False), flush=True)
                time.sleep(1)  # saniye bazli
            except KeyboardInterrupt:
                raise
            except Exception as e:
                bad.add(proxy)
                print("PROXY_HATA=" + json.dumps({"proxy": proxy, "error": str(e)[:120], "bad_count": len(bad)}, ensure_ascii=False), flush=True)
                # bozuk proxy'yi atla, siradakine gec
                i += 1
                current = proxies[i % len(proxies)]
                time.sleep(0.2)
                continue
        except KeyboardInterrupt:
            print("KAPATILDI", flush=True)
            break
        except Exception as e:
            print("DONGU_HATA=" + str(e), flush=True)
            i += 1
            current = proxies[i % len(proxies)]
            time.sleep(1)
        except KeyboardInterrupt:
            print("KAPATILDI", flush=True)
            break
        except Exception as e:
            print("DONGU_HATA=" + str(e), flush=True)
            time.sleep(1)


if __name__ == "__main__":
    main()
