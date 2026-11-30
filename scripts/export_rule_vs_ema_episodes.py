"""
export_rule_vs_ema_episodes.py — 25% 룰 · S0 · 200일선 즉시를 '하락장 하나하나'와 '출렁장'으로 나눠 비교

하락장: web/public/data/slowdown.json 의 21번(나스닥100 −15% 이상, 고점·바닥 날짜·원인). 구간마다
  하락 구간(고점 종가 → 바닥 종가), 반등 1년(바닥 → 252거래일 뒤), 합계(고점 → 바닥 1년 뒤) 수익률과 매매 횟수·날짜.
  묶음: 급락(바닥까지 3개월 이하 & −25% 이상) / 짧은 조정(1년 미만 & −25% 미만) / 길게 빠진 하락(바닥까지 1년 이상)
출렁장: 큰 하락이 없었는데(그해 최대 하락 20% 미만, 위 하락장 창과 30% 넘게 겹치지 않음) 200일선 즉시가 한 해 8번 이상 매매한 해.
세 규칙·계산 방식은 export_rule_vs_ema_yearly.py 와 같음 (세전, 인출 없음).

출력: web/public/data/rule_vs_ema_episodes.json
실행: python scripts/export_rule_vs_ema_episodes.py
"""
import json
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from data_loader import load_ndx_prices
from export_rule_vs_ema_yearly import STRATS, START, states, simulate

ROOT = Path(__file__).resolve().parent.parent
SLOW = ROOT / "web/public/data/slowdown.json"
OUT = ROOT / "web/public/data/rule_vs_ema_episodes.json"
KS = [k for k, _, _ in STRATS]

NAMES = {  # 화면용 짧은 이름
    "1973": "1973~74 오일쇼크·우량주 거품", "1978": "1978 금리 인상", "1980": "1980 볼커 금리 급등",
    "1981": "1981~82 깊은 침체", "1983": "1983~84 기술주 과열 해소", "1986": "1986 성장 둔화",
    "1987": "1987 블랙 먼데이", "1989": "1989 저축대부조합 위기", "1990": "1990 걸프전·침체",
    "1992": "1992 기술주 조정", "1994": "1994 채권 대학살", "1997a": "1997 봄 기술주 조정",
    "1997b": "1997 아시아 외환위기", "1998": "1998 러시아·LTCM", "2000": "2000~02 닷컴 거품 붕괴",
    "2007": "2007~09 금융위기", "2015": "2015~16 위안화 쇼크", "2018": "2018 금리 인상·무역전쟁",
    "2020": "2020 코로나", "2021": "2021~22 물가·금리 급등", "2025": "2025 관세 전쟁",
}


def group_of(months, depth):
    if months >= 12:
        return "long"
    if depth <= -25 and months <= 3:
        return "fast"
    return "short"


def main():
    d = load_ndx_prices("with_costs")
    closes, dates, px, p1 = d["closes"], d["dates"], d["ndx3x"], d["ndx1x"]
    ema, peaks, fed = d["ema200"], d["trail_peaks"], d["fed_monthly"]
    keys = sorted(fed)
    cash_r = np.array([max(0.0, (fed.get(x.strftime("%Y-%m")) or fed[keys[-1]]) / 100 - 0.004) / 252 * (1 - 0.154)
                       for x in dates])
    n = len(closes)
    vals, trades = {}, {}
    for k in KS:
        inv, tr = states(closes, ema, peaks, k)
        trades[k] = tr
        vals[k], _ = simulate(px, inv, cash_r, dates)
    vals["TQ"], vals["NDX"] = px, p1
    idx = lambda s: int(np.searchsorted(dates.values, np.datetime64(s)))

    def seg(a, b):
        return {k: round(float(vals[k][b] / vals[k][a] - 1) * 100, 1) for k in KS + ["TQ", "NDX"]}

    def tr_in(k, a, b):
        return [{"sig": str(dates[s].date()), "d": str(dates[e].date()), "a": act} for s, e, act in trades[k] if a < e <= b]

    def winner(r):
        hi = max(r[k] for k in KS)
        w = [k for k in KS if hi - r[k] < 0.5]
        return w if len(w) < len(KS) else []

    slow = json.loads(SLOW.read_text(encoding="utf-8"))["rows"]
    eps = []
    busy = set()
    for r in slow:
        a, b = idx(r["peak"]), idx(r["trough"])
        if a < START:
            continue
        c = min(n - 1, b + 252)
        busy.update(range(a, c + 1))
        down, up, tot = seg(a, b), seg(b, c), seg(a, c)
        eps.append({
            "key": r["key"], "name": NAMES.get(r["key"], r["key"]), "cause": r["cause"], "kind": r["type"],
            "group": group_of(r["months"], r["ndx"]),
            "peak": r["peak"], "trough": r["trough"], "end": str(dates[c].date()), "partial": c == n - 1,
            "months": r["months"], "depth": r["ndx"], "recoverMonths": r["recoverMonths"],
            "down": down, "up": up, "total": tot, "win": winner(tot),
            "cnt": {k: len(tr_in(k, a, c)) for k in KS},
            "trades": {k: tr_in(k, a, c) for k in KS},
        })

    # 출렁장: 해마다 (하락장 창과 겹치지 않고, 그해 최대 하락 20% 미만, 즉시 매매 8번 이상)
    chop = []
    year_idx = {}
    for t in range(START, n):
        year_idx.setdefault(dates[t].year, []).append(t)
    for y, ix in sorted(year_idx.items()):
        if y in (dates[START].year, dates[-1].year):
            continue
        a, b = ix[0] - 1, ix[-1]
        segc = closes[a:b + 1]
        dd = float((segc / np.maximum.accumulate(segc) - 1).min() * 100)
        cnt = {k: len(tr_in(k, a, b)) for k in KS}
        overlap = sum(1 for t in ix if t in busy) / len(ix)
        if dd > -20 and cnt["E1"] >= 8 and overlap < 0.3:          # 하락장 창과 30% 넘게 겹치면 뺀다
            tot = seg(a, b)
            chop.append({"y": y, "dd": round(dd, 1), "total": tot, "win": winner(tot), "cnt": cnt,
                         "near": round(float(np.mean(np.abs(closes[ix] / ema[ix] - 1) < 0.03)) * 100),  # 200일선 ±3% 안에 있던 날 비율
                         "trades": {k: tr_in(k, a, b) for k in KS}})

    # 묶음별 요약
    groups = {}
    for g in ("fast", "short", "long"):
        es = [e for e in eps if e["group"] == g and not e["partial"]]
        groups[g] = {
            "n": len(es), "keys": [e["key"] for e in es],
            "down": {k: round(float(np.mean([e["down"][k] for e in es])), 1) for k in KS + ["TQ", "NDX"]},
            "up": {k: round(float(np.mean([e["up"][k] for e in es])), 1) for k in KS + ["TQ", "NDX"]},
            "total": {k: round(float(np.mean([e["total"][k] for e in es])), 1) for k in KS + ["TQ", "NDX"]},
            "wins": {k: sum(1 for e in es if e["win"] == [k]) for k in KS},
            "cnt": {k: round(float(np.mean([e["cnt"][k] for e in es])), 1) for k in KS},
        }
    groups["chop"] = {
        "n": len(chop), "keys": [str(c["y"]) for c in chop],
        "total": {k: round(float(np.mean([c["total"][k] for c in chop])), 1) for k in KS + ["TQ", "NDX"]},
        "wins": {k: sum(1 for c in chop if c["win"] == [k]) for k in KS},
        "cnt": {k: round(float(np.mean([c["cnt"][k] for c in chop])), 1) for k in KS},
    }

    out = {"meta": {"start": str(dates[START].date()), "end": str(dates[-1].date()),
                    "note": "세전, 인출 없음, TQQQ 합성가격(운용보수+스왑금리), 신호 다음 거래일 종가 매매. 반등 1년 = 바닥 종가부터 252거래일."},
           "groups": groups, "episodes": eps, "chop": chop}
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"저장: {OUT.relative_to(ROOT)} ({OUT.stat().st_size / 1024:.0f} KB)")
    for g, v in groups.items():
        print(f"[{g}] {v['n']}번 {v['keys']}")
        for f in ("down", "up", "total"):
            if f in v:
                print(f"   {f:5s} " + "  ".join(f"{k} {v[f][k]:+7.1f}" for k in KS + ["TQ", "NDX"]))
        print(f"   이김 {v['wins']}  매매 {v['cnt']}")
    for e in eps:
        print(f"{e['name']:22s} {e['group']:5s} 하락 {e['depth']}% {e['months']}개월 | 하락 " +
              " ".join(f"{e['down'][k]:+6.1f}" for k in KS) + " | 반등 " + " ".join(f"{e['up'][k]:+6.1f}" for k in KS) +
              " | 합계 " + " ".join(f"{e['total'][k]:+6.1f}" for k in KS) + f" | 매매 {e['cnt']} 이김 {e['win']}")
    for c in chop:
        print(f"출렁 {c['y']} dd {c['dd']} 200선±3% {c['near']}% | " + " ".join(f"{c['total'][k]:+6.1f}" for k in KS) + f" 매매 {c['cnt']} 이김 {c['win']}")


if __name__ == "__main__":
    main()
