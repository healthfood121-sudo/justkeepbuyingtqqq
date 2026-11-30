"""
export_rule_vs_ema_yearly.py — 25% 룰 · S0(200일선 15일) · 200일선 즉시(1일) 세 매매 규칙을 해마다 비교

세 규칙 (모두 나스닥100 종가로 판단, 신호 다음 거래일 종가에 TQQQ 전량 매매 — 사이트 신호와 같은 방식)
  RULE25  1년(252거래일) 최고 종가 −25% 아래로 마감 → 매도 / 현금일 때 200일선 위 15일 연속 → 매수
  S0      200일선 아래 15일 연속 → 매도 / 위 15일 연속 → 매수
  E1      200일선 아래로 마감 → 매도 / 위로 마감 → 매수 (연속일 1)
비교용: TQQQ 계속 보유, 나스닥100 1배 보유
TQQQ: data_loader 합성가격 with_costs (운용보수 + 스왑금리). 현금 이자 = 연방기금금리 −0.4%p, 이자소득세 15.4% 뗀 뒤.
세후: 같은 해 실현 손익을 합쳐 이익이면 22% (기본공제 250만원은 금액 크기에 따라 달라 빼지 않음, 다음 해로 넘기는 손실 없음).
      계속 보유는 마지막 날 전부 판다고 보고 22%.

출력: web/public/data/rule_vs_ema_yearly.json
  meta, summary(전략별 전체 기간), years(연도별 수익률·하락폭·유형·매매 횟수), curve(월말 누적), trades(전략별 매매 기록)
실행: python scripts/export_rule_vs_ema_yearly.py
"""
import json
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from data_loader import load_ndx_prices

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "web/public/data/rule_vs_ema_yearly.json"
START = 252          # 1년 최고 종가·200일선이 준비된 뒤부터
TAX = 0.22
FEE = 0.001        # 매매 1번(매도 또는 매수)마다 수수료·호가 차이 0.1%

STRATS = [
    ("RULE25", "25% 룰", "1년 최고 종가보다 25% 아래로 마감하면 매도, 현금일 때 200일 평균선 위로 15일 연속 마감하면 매수"),
    ("S0", "S0 (200일선 15일)", "200일 평균선 아래로 15일 연속 마감하면 매도, 위로 15일 연속 마감하면 매수"),
    ("E1", "200일선 즉시", "200일 평균선 아래로 마감하면 다음 거래일 매도, 위로 마감하면 다음 거래일 매수"),
]


def states(closes, ema, peaks, kind):
    """그날 종가 이후 보유 여부 + 매매 기록. export_withdrawal_signal.run_machine과 같은 상태 머신."""
    tf = 1 if kind == "E1" else 15
    n = len(closes)
    inv = np.zeros(n, dtype=bool)
    hold = bool(closes[START] >= ema[START])
    below = above = 0
    pend = None
    trades = []
    for t in range(START, n):
        e = ema[t]
        if closes[t] < e:
            below += 1; above = 0
        elif closes[t] > e:
            above += 1; below = 0
        else:
            below = above = 0
        sell_sig = (closes[t] < peaks[t] * 0.75) if kind == "RULE25" else below >= tf
        buy_sig = above >= tf
        fired = False
        if pend is not None and t >= pend[1]:
            act, _, sig_t = pend
            if act == "sell" and hold:
                hold, below, fired = False, 0, True
                trades.append((sig_t, t, "매도"))
            elif act == "buy" and not hold:
                hold, above, fired = True, 0, True
                trades.append((sig_t, t, "매수"))
            pend = None
        if pend is None and not fired:
            if hold and sell_sig:
                pend = ("sell", t + 1, t)
            elif not hold and buy_sig:
                pend = ("buy", t + 1, t)
        inv[t] = hold
    return inv, trades


def simulate(px, inv, cash_r, dates, fee=0.0):
    """1원으로 시작. 반환: 세전 가치 경로, 세후 가치 경로(실현 이익에 연 단위 22%, fee>0이면 매매마다 수수료)."""
    n = len(px)
    v = np.ones(n); va = np.ones(n)
    # 세후: 주식 수·현금·취득가를 따로 굴린다
    hold = bool(inv[START])
    sh = 1.0 / px[START] if hold else 0.0
    cash = 0.0 if hold else 1.0
    basis = 1.0 if hold else 0.0
    year, yr_gain, yr_tax = dates[START].year, 0.0, 0.0
    for t in range(START + 1, n):
        if dates[t].year != year:
            year, yr_gain, yr_tax = dates[t].year, 0.0, 0.0
        held = inv[t - 1]
        v[t] = v[t - 1] * (px[t] / px[t - 1] if held else 1 + cash_r[t])
        if hold and not held:                        # 어제 종가에 판 것
            proceeds = sh * px[t - 1] * (1 - fee)
            yr_gain += proceeds - basis
            due = TAX * max(0.0, yr_gain)
            cash, sh, basis, hold = proceeds - (due - yr_tax), 0.0, 0.0, False
            yr_tax = due
        elif not hold and held:
            sh, basis, cash, hold = cash * (1 - fee) / px[t - 1], cash, 0.0, True
        if not hold:
            cash *= 1 + cash_r[t]
        va[t] = sh * px[t] + cash
    # 마지막 날 들고 있으면 판다고 보고 세금
    if hold:
        g = yr_gain + sh * px[-1] - basis
        va[-1] = sh * px[-1] - (TAX * max(0.0, g) - yr_tax)
    return v, va


def main():
    d = load_ndx_prices("with_costs")
    closes, dates, px, p1 = d["closes"], d["dates"], d["ndx3x"], d["ndx1x"]
    ema, peaks, fed = d["ema200"], d["trail_peaks"], d["fed_monthly"]
    keys = sorted(fed)
    cash_r = np.array([max(0.0, (fed.get(x.strftime("%Y-%m")) or fed[keys[-1]]) / 100 - 0.004) / 252 * (1 - 0.154)
                       for x in dates])
    n = len(closes)
    yrs_total = (n - 1 - START) / 252

    vals, vals_tax, vals_net, invs, trades = {}, {}, {}, {}, {}
    for k, _, _ in STRATS:
        inv, tr = states(closes, ema, peaks, k)
        invs[k], trades[k] = inv, tr
        vals[k], vals_tax[k] = simulate(px, inv, cash_r, dates)
        _, vals_net[k] = simulate(px, inv, cash_r, dates, fee=FEE)
    tq = px / px[START]
    nd = p1 / p1[START]
    tq_tax = tq.copy(); tq_tax[-1] = tq[-1] - TAX * max(0.0, tq[-1] - 1)

    def mdd(v):
        s = v[START:]
        return float((s / np.maximum.accumulate(s) - 1).min() * 100)

    def cagr(v):
        return float((v[-1] / v[START]) ** (1 / yrs_total) - 1) * 100

    # 연도별
    year_idx = {}
    for t in range(START, n):
        year_idx.setdefault(dates[t].year, []).append(t)
    years = []
    for y, idx in sorted(year_idx.items()):
        a = max(START, idx[0] - 1)                  # 전년 마지막 거래일(첫해는 시작일)
        b = idx[-1]
        ret = lambda v: round(float(v[b] / v[a] - 1) * 100, 1)
        seg = closes[a:b + 1]                       # 전년 말 종가부터 그해 마지막 종가까지
        dd = float((seg / np.maximum.accumulate(seg) - 1).min() * 100)   # 그해 안에서의 최대 하락폭
        ndr = float(closes[b] / closes[a] - 1) * 100
        typ = "crash" if dd <= -25 else ("dip" if dd <= -15 else "up")   # 순탄 / 조정 / 폭락
        r = {k: ret(vals[k]) for k, _, _ in STRATS}
        cnt = {k: sum(1 for (_, ex, _) in trades[k] if dates[ex].year == y) for k, _, _ in STRATS}
        hi = max(r.values())
        winners = [k for k, _, _ in STRATS if hi - r[k] < 0.5]       # 0.5%p 안은 같은 것으로
        years.append({
            "y": y, "partial": bool(y == dates[START].year or y == dates[-1].year),
            "ndx": round(ndr, 1), "dd": round(dd, 1), "type": typ,
            "r": r, "tq": ret(tq), "cnt": cnt,
            "win": winners if len(winners) < len(STRATS) else [],    # 셋 다 같으면 빈칸
            "held": {k: round(float(invs[k][idx].mean()) * 100) for k, _, _ in STRATS},
        })

    # 월말 누적 (차트)
    curve = []
    last_m = None
    for t in range(START, n):
        m = dates[t].strftime("%Y-%m")
        if t == n - 1 or dates[t + 1].strftime("%Y-%m") != m:
            curve.append({"d": m, **{k: round(float(vals[k][t]), 4) for k, _, _ in STRATS},
                          "TQ": round(float(tq[t]), 4), "NDX": round(float(nd[t]), 4)})
            last_m = m

    summary = {}
    for k, name, _ in STRATS:
        y_ok = [x for x in years if not x["partial"]]
        summary[k] = {
            "cagr": round(cagr(vals[k]), 2), "cagrTax": round(cagr(vals_tax[k]), 2), "cagrNet": round(cagr(vals_net[k]), 2),
            "mdd": round(mdd(vals[k]), 1), "multiple": round(float(vals[k][-1]), 1),
            "sells": sum(1 for x in trades[k] if x[2] == "매도"),
            "heldPct": round(float(invs[k][START:].mean()) * 100, 1),
            "winYears": sum(1 for x in y_ok if k in x["win"] and len(x["win"]) == 1),
            "worstYear": min((x["r"][k], x["y"]) for x in y_ok),
            "bestYear": max((x["r"][k], x["y"]) for x in y_ok),
        }
    summary["TQ"] = {"cagr": round(cagr(tq), 2), "cagrTax": round(cagr(tq_tax), 2), "mdd": round(mdd(tq), 1),
                     "multiple": round(float(tq[-1]), 1)}
    summary["NDX"] = {"cagr": round(cagr(nd), 2), "mdd": round(mdd(nd), 1), "multiple": round(float(nd[-1]), 1)}

    # 유형별 집계 (완결 연도)
    by_type = {}
    for typ in ("up", "dip", "crash"):
        ys = [x for x in years if x["type"] == typ and not x["partial"]]
        by_type[typ] = {
            "n": len(ys),
            "avg": {k: round(float(np.mean([x["r"][k] for x in ys])), 1) for k, _, _ in STRATS} | {"tq": round(float(np.mean([x["tq"] for x in ys])), 1)},
            "wins": {k: sum(1 for x in ys if x["win"] == [k] or (k in x["win"] and len(x["win"]) == 1)) for k, _, _ in STRATS},
            "tie": sum(1 for x in ys if not x["win"]),
            "trades": {k: round(float(np.mean([x["cnt"][k] for x in ys])), 1) for k, _, _ in STRATS},
        }

    tr_out = {}
    for k, _, _ in STRATS:
        rows = []
        for i, (s, ex, act) in enumerate(trades[k]):
            # 지수 값은 1985년 이음 보정으로 실제 지수와 단위가 달라 넣지 않는다 (비율만)
            row = {"sig": str(dates[s].date()), "d": str(dates[ex].date()), "a": act,
                   "vsEma": round(float(closes[ex] / ema[ex] - 1) * 100, 1),
                   "dd": round(float(closes[ex] / peaks[ex] - 1) * 100, 1)}
            if act == "매수" and i > 0 and trades[k][i - 1][2] == "매도":
                # 판 뒤 다시 살 때까지 나스닥100 변화 (+면 더 비싸게 다시 산 것 = 헛매매)
                row["vsSell"] = round(float(closes[ex] / closes[trades[k][i - 1][1]] - 1) * 100, 1)
                row["days"] = int(ex - trades[k][i - 1][1])
            rows.append(row)
        tr_out[k] = rows
        summary[k]["whipsaw"] = sum(1 for r in rows if r.get("vsSell", -1) > 0)
        summary[k]["rebuys"] = sum(1 for r in rows if "vsSell" in r)

    out = {
        "meta": {
            "start": str(dates[START].date()), "end": str(dates[-1].date()), "years": round(yrs_total, 1),
            "strategies": [{"k": k, "name": nm, "rule": rule} for k, nm, rule in STRATS],
            "note": "TQQQ 합성가격(운용보수+스왑금리), 신호 다음 거래일 종가 매매, 현금은 연방기금금리−0.4%p 세후 이자. "
                    "세후는 같은 해 실현 이익 22%(기본공제 제외). 세후+수수료는 매매 1번마다 0.1% 추가.",
        },
        "summary": summary, "byType": by_type, "years": years, "curve": curve, "trades": tr_out,
    }
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"저장: {OUT.relative_to(ROOT)} ({OUT.stat().st_size / 1024:.0f} KB)  {out['meta']['start']} ~ {out['meta']['end']}")
    for k, nm, _ in STRATS:
        s = summary[k]
        print(f"  {nm:16s} 연 {s['cagr']:5.2f}% (세후 {s['cagrTax']:5.2f}%, 세후+수수료 {s['cagrNet']:5.2f}%) · 최대 낙폭 {s['mdd']:6.1f}% · {s['multiple']:>9,.1f}배 · "
              f"매도 {s['sells']:3d}번 · 보유 {s['heldPct']}% · 혼자 이긴 해 {s['winYears']} · 최악 {s['worstYear']} · 최고 {s['bestYear']}")
    for k in ("TQ", "NDX"):
        print(f"  {k:16s} 연 {summary[k]['cagr']:5.2f}% · 최대 낙폭 {summary[k]['mdd']:6.1f}% · {summary[k]['multiple']:,.1f}배")
    for typ, b in by_type.items():
        print(f"  [{typ}] {b['n']}년  평균 {b['avg']}  혼자 이김 {b['wins']}  셋 같음 {b['tie']}  매매 {b['trades']}")


if __name__ == "__main__":
    main()
