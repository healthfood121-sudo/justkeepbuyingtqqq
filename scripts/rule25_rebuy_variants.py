"""
rule25_rebuy_variants.py — (탐색용, 터미널 출력만) 25% 룰의 '재매수 방식'을 바꾸면 긴 하락장 약점이 줄어드나

배경: 긴 하락장(2000·2008 등)에서 25% 룰은 중간 반등에 200일선 위 15일로 다시 샀다가, 1년 최고 종가가 아직 옛 고점이라
      조금만 빠져도 −25% 아래가 되어 또 판다 (export_rule_vs_ema_episodes.py 참고).
매도 기준(1년 최고 종가 −25%)은 그대로, 재매수와 재매수 뒤 매도 기준만 바꾼다.

  BASE    지금 규칙: 200일선 위 15일 연속 → 매수
  D30     200일선 위 30일 연속 → 매수 (기존 민감도 검증에 있던 값, 비교용)
  RESET   재매수 뒤에는 '최고 종가'를 재매수한 날부터 다시 잰다 (옛 고점 무시)
  RISE    200일선 위 15일 연속 + 200일선 자체가 올라가는 중(20거래일 전보다 높음)일 때만 매수
  HYB     재매수 뒤 1년 최고 종가를 새로 넘기 전까지는 S0처럼 판다(200일선 아래 15일 연속), 넘긴 뒤엔 다시 −25%
  LOCK63  재매수 뒤 63거래일(약 3개월) 동안은 팔지 않는다
  RESETRISE  RESET + RISE

계산: export_rule_vs_ema_yearly 와 같음 (나스닥100 종가로 판단, 신호 다음 거래일 종가 매매, TQQQ with_costs, 현금 이자,
      세후 = 같은 해 실현 이익 22%, 수수료 0.1%). 1972-02 ~ 데이터 끝, 1원 굴리기(인출 없음).
구간 성적: rule_vs_ema_episodes.json 의 하락장(급락·짧은 조정·긴 하락) 창과 출렁장 해를 그대로 씀.

실행: python scripts/rule25_rebuy_variants.py
"""
import json
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from data_loader import load_ndx_prices
from export_rule_vs_ema_yearly import START, simulate

ROOT = Path(__file__).resolve().parent.parent
EP = json.loads((ROOT / "web/public/data/rule_vs_ema_episodes.json").read_text(encoding="utf-8"))

VARIANTS = ["BASE", "D30", "RESET", "RISE", "HYB", "LOCK63", "RESETRISE"]
LABEL = {
    "BASE": "지금 규칙 (200일선 위 15일)", "D30": "200일선 위 30일", "RESET": "재매수 뒤 최고가 새로 재기",
    "RISE": "200일선이 오를 때만 재매수", "HYB": "전고점 회복 전엔 S0로 팔기", "LOCK63": "재매수 뒤 3개월 안 팔기",
    "RESETRISE": "새로 재기 + 200일선 오를 때만",
}


def states(closes, ema, v):
    n = len(closes)
    inv = np.zeros(n, dtype=bool)
    hold = bool(closes[START] >= ema[START])
    below = above = 0
    pend = None
    trades = []
    last_buy = -10**9          # 마지막 재매수 실행일
    recovering = False         # HYB: 재매수 뒤 1년 최고가를 아직 못 넘김
    days = 30 if v == "D30" else 15
    for t in range(START, n):
        e = ema[t]
        if closes[t] < e:
            below += 1; above = 0
        elif closes[t] > e:
            above += 1; below = 0
        else:
            below = above = 0
        lo = t - 251
        if v in ("RESET", "RESETRISE") and last_buy > lo:
            lo = last_buy
        peak = closes[max(0, lo):t + 1].max()
        if v == "HYB" and recovering and closes[t] >= closes[max(0, t - 251):t + 1].max() and t > last_buy:
            recovering = False
        if v == "HYB" and recovering:
            sell_sig = below >= 15
        elif v == "LOCK63" and t - last_buy < 63:
            sell_sig = False
        else:
            sell_sig = closes[t] < peak * 0.75
        buy_sig = above >= days
        if v in ("RISE", "RESETRISE"):
            buy_sig = buy_sig and ema[t] > ema[t - 20]
        fired = False
        if pend is not None and t >= pend[1]:
            act, _, sig_t = pend
            if act == "sell" and hold:
                hold, below, fired = False, 0, True
                trades.append((sig_t, t, "매도"))
            elif act == "buy" and not hold:
                hold, above, fired = True, 0, True
                trades.append((sig_t, t, "매수"))
                last_buy = t
                recovering = True
            pend = None
        if pend is None and not fired:
            if hold and sell_sig:
                pend = ("sell", t + 1, t)
            elif not hold and buy_sig:
                pend = ("buy", t + 1, t)
        inv[t] = hold
    return inv, trades


def main():
    d = load_ndx_prices("with_costs")
    closes, dates, px = d["closes"], d["dates"], d["ndx3x"]
    ema, fed = d["ema200"], d["fed_monthly"]
    keys = sorted(fed)
    cash_r = np.array([max(0.0, (fed.get(x.strftime("%Y-%m")) or fed[keys[-1]]) / 100 - 0.004) / 252 * (1 - 0.154)
                       for x in dates])
    n = len(closes)
    yrs = (n - 1 - START) / 252
    idx = lambda s: int(np.searchsorted(dates.values, np.datetime64(s)))
    cagr = lambda v: ((v[-1] / v[START]) ** (1 / yrs) - 1) * 100

    def mdd(v):
        s = v[START:]
        return (s / np.maximum.accumulate(s) - 1).min() * 100

    # 구간 창
    wins = {"fast": [], "short": [], "long": []}
    for e in EP["episodes"]:
        if e["partial"]:
            continue
        wins[e["group"]].append((e["key"], idx(e["peak"]), idx(e["end"])))
    chop = []
    for c in EP["chop"]:
        y = c["y"]
        ix = [t for t in range(START, n) if dates[t].year == y]
        chop.append((str(y), ix[0] - 1, ix[-1]))
    wins["chop"] = chop

    print(f"{dates[START].date()} ~ {dates[-1].date()} ({yrs:.1f}년) · 세전 / 세후 / 세후+수수료 0.1% · 1원 굴리기\n")
    print(f"{'재매수 방식':24s} 연평균  세후  세후+수수료  최대낙폭  매도  | 구간 평균(고점→바닥 1년 뒤)  급락   짧은조정  긴하락  출렁장")
    res = {}
    for v in VARIANTS:
        inv, tr = states(closes, ema, v)
        val, val_tax = simulate(px, inv, cash_r, dates)
        _, val_net = simulate(px, inv, cash_r, dates, fee=0.001)
        g = {k: np.mean([val[b] / val[a] - 1 for _, a, b in w]) * 100 for k, w in wins.items()}
        per = {k: [(nm, round((val[b] / val[a] - 1) * 100, 1)) for nm, a, b in w] for k, w in wins.items()}
        res[v] = per
        sells = sum(1 for x in tr if x[2] == "매도")
        print(f"{LABEL[v]:24s} {cagr(val):5.2f}% {cagr(val_tax):5.2f}% {cagr(val_net):6.2f}%   {mdd(val):6.1f}%  {sells:3d}  |"
              f"                              {g['fast']:+6.1f} {g['short']:+7.1f} {g['long']:+7.1f} {g['chop']:+7.1f}")
    print("\n긴 하락 6번 하나씩 (BASE → 각 방식)")
    for i, (nm, _) in enumerate(res["BASE"]["long"]):
        print(f"  {nm:6s} " + "  ".join(f"{v} {res[v]['long'][i][1]:+6.1f}" for v in VARIANTS))
    print("\n급락 4번")
    for i, (nm, _) in enumerate(res["BASE"]["fast"]):
        print(f"  {nm:6s} " + "  ".join(f"{v} {res[v]['fast'][i][1]:+6.1f}" for v in VARIANTS))
    print("\n짧은 조정에서 BASE와 달라진 곳")
    for i, (nm, b) in enumerate(res["BASE"]["short"]):
        diff = [f"{v} {res[v]['short'][i][1]:+6.1f}" for v in VARIANTS if abs(res[v]['short'][i][1] - b) > 0.5]
        if diff:
            print(f"  {nm:6s} BASE {b:+6.1f}  " + "  ".join(diff))


def sp500_check():
    """규칙을 고를 때 안 본 S&P500 (3배 합성, 기준금리 자료가 있는 1955년부터)으로 같은 비교."""
    import withdrawal_rule_sensitivity as W
    tq, _, closes, ema, dates, rp, _, _ = W.load_market("sp500_1927_now.csv", False, 252)
    s0 = int(np.searchsorted(dates.values, np.datetime64("1955-01-03"))) - START   # 잘라서 START가 1955년이 되게
    tq, closes, ema, rp, dates = tq[s0:], closes[s0:], ema[s0:], rp[s0:], dates[s0:]
    n = len(closes)
    yrs = (n - 1 - START) / 252
    cagr = lambda v: ((v[-1] / v[START]) ** (1 / yrs) - 1) * 100
    print(f"\nS&P500 3배 합성 · {dates[START].date()} ~ {dates[-1].date()} ({yrs:.1f}년) — 규칙을 고를 때 안 본 데이터")
    print(f"{'재매수 방식':24s} 연평균  세후  세후+수수료  최대낙폭  매도")
    for v in VARIANTS:
        inv, tr = states(closes, ema, v)
        val, val_tax = simulate(tq, inv, rp, dates)
        _, val_net = simulate(tq, inv, rp, dates, fee=0.001)
        s = val[START:]
        mdd = (s / np.maximum.accumulate(s) - 1).min() * 100
        print(f"{LABEL[v]:24s} {cagr(val):5.2f}% {cagr(val_tax):5.2f}% {cagr(val_net):6.2f}%   {mdd:6.1f}%  {sum(1 for x in tr if x[2] == '매도'):3d}")


if __name__ == "__main__":
    main()
    sp500_check()
