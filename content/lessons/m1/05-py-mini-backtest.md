---
id: py-mini-backtest
module: m1
order: 5
minutes: 40
terms: alpha-what, dollar-neutral, pnl, turnover, sharpe-ratio, drawdown, truncation, backtest
vi.title: Tự viết một bộ mô phỏng alpha mini
en.title: Build a mini alpha simulator
vi.summary: Biến tín hiệu thành trọng số, trọng số thành PnL, rồi tính Sharpe, turnover và drawdown: những gì BRAIN làm sau khi bạn bấm Simulate.
en.summary: Turn a signal into weights, weights into PnL, then compute Sharpe, turnover and drawdown: what BRAIN does after you press Simulate.
---
::: vi
## 1. Bản chất

Khi bạn bấm “Simulate” trên BRAIN, nền tảng làm bốn việc: tính biểu thức cho mọi cổ phiếu mọi ngày, biến kết quả thành **trọng số** danh mục, nhân trọng số với **lợi suất kỳ sau** để ra PnL, rồi tóm tắt PnL thành các chỉ số. Tự viết phiên bản mini giúp bạn hiểu từng con số BRAIN trả về đến từ đâu.

## 2. Cách hoạt động

1. **Tín hiệu** $s_{t,i}$: giá trị biểu thức.
2. **Trung hoà**: trừ trung bình ngày để tổng long bằng tổng short.
3. **Chuẩn hoá**: chia cho tổng trị tuyệt đối để tổng vốn (gross) bằng 1.
4. **Giới hạn** (truncation): không cổ phiếu nào vượt quá một tỷ trọng tối đa, rồi chuẩn hoá lại.
5. **PnL**: trọng số cuối ngày $t$ nhân lợi suất ngày $t+1$.
6. **Chỉ số**: Sharpe, lợi suất năm, turnover, drawdown.

## 3. Toán

Trọng số sau trung hoà và chuẩn hoá:

$$w_{t,i}=\frac{s_{t,i}-\bar{s}_t}{\sum_j|s_{t,j}-\bar{s}_t|}$$

PnL và turnover:

$$[[f-pnl]] \mathrm{PnL}_{t+1}=\sum_i w_{t,i}\,R_{t+1,i}$$

$$[[f-turnover]] \mathrm{TO}_t=\frac{\sum_i|w_{t,i}-w_{t-1,i}|}{\sum_i|w_{t,i}|}$$

Sharpe năm: $\mathrm{SR}=\sqrt{252}\;\overline{\mathrm{PnL}}/\sigma(\mathrm{PnL})$. Drawdown tại $t$: đỉnh PnL cộng dồn trước đó trừ giá trị hiện tại.

## 4. Python

```python
import numpy as np
import pandas as pd

def to_weights(signal, max_weight=0.05):
    s = signal.sub(signal.mean(axis=1), axis=0)                # market-neutral
    w = s.div(s.abs().sum(axis=1), axis=0)                     # gross = 1
    for _ in range(5):                                         # truncation, then re-scale
        w = w.clip(-max_weight, max_weight)
        w = w.sub(w.mean(axis=1), axis=0)
        w = w.div(w.abs().sum(axis=1), axis=0)
    return w

def simulate(signal, returns, max_weight=0.05):
    w = to_weights(signal, max_weight)
    pnl = (w * returns.shift(-1)).sum(axis=1, min_count=1).dropna()   # weights at t, returns at t+1
    turnover = w.diff().abs().sum(axis=1).iloc[1:].mean()
    cum = pnl.cumsum()
    return {
        "sharpe": np.sqrt(252) * pnl.mean() / pnl.std(),
        "annual_return": 252 * pnl.mean(),
        "turnover": turnover,
        "max_drawdown": (cum.cummax() - cum).max(),
    }

rng = np.random.default_rng(5)
T, N = 750, 400
dates = pd.bdate_range("2021-01-04", periods=T)
cols = [f"S{i:03d}" for i in range(N)]
edge = pd.DataFrame(rng.normal(size=(T, N)), index=dates, columns=cols)       # a hidden predictor
returns = 0.001 * edge.shift(1) + pd.DataFrame(rng.normal(0, 0.02, (T, N)), index=dates, columns=cols)

good = simulate(edge, returns)                          # knows the predictor
noise = simulate(pd.DataFrame(rng.normal(size=(T, N)), index=dates, columns=cols), returns)
print({k: round(float(v), 3) for k, v in good.items()})
print({k: round(float(v), 3) for k, v in noise.items()})
```

Tín hiệu `edge` có IC khoảng 0,05 với lợi suất ngày sau và cho Sharpe khoảng 16, khớp với $\IC\sqrt{N}\sqrt{252}=0{,}05\times20\times15{,}9\approx15{,}9$ của Fundamental Law (bài 8.2). Đó là thế giới lý tưởng: cổ phiếu độc lập, không phí. Tín hiệu ngẫu nhiên cho Sharpe quanh 0. Cả hai có turnover rất cao vì tín hiệu đổi hoàn toàn mỗi ngày.

## 5. Kết nối với BRAIN

| Bước mini | Cấu hình / chỉ số BRAIN |
| --- | --- |
| trừ trung bình ngày | Neutralization (Market) |
| `max_weight` | Truncation |
| `returns.shift(-1)` | Delay 1 |
| `sharpe`, `turnover`, `max_drawdown` | Sharpe, Turnover, Drawdown |

> [!warn]
> Mô phỏng thật của BRAIN có thêm nhiều chi tiết (booksize, cách tính Returns trên nửa booksize, xử lý NaN, Decay, Pasteurization). Bộ mini này chỉ để hiểu cơ chế; không kỳ vọng ra đúng con số BRAIN.

```brain
rank(-ts_delta(close, 3))
```

Hãy thử biểu thức trên BRAIN, rồi tự tạo tín hiệu tương tự trong Python (đảo chiều 3 ngày) trên dữ liệu thật của bạn và so sánh hình dạng đường PnL.

## 6. Bẫy thường gặp

- **Quên `shift(-1)`**: nhân trọng số với lợi suất cùng ngày tạo ra Sharpe khổng lồ giả.
- **Không có phí giao dịch**: turnover 100% mỗi ngày với phí 5 bps tiêu tốn khoảng 12,6% mỗi năm.
- **Cộng dồn lợi suất theo kiểu nhân**: với danh mục long–short gross cố định, PnL theo ngày được **cộng**, không nhân.
- **Vũ trụ sống sót**: chỉ dùng cổ phiếu còn tồn tại hôm nay làm backtest đẹp giả tạo.

## 7. Kiểm tra nhanh

```quiz
? Trong bộ mô phỏng, vì sao chia trọng số cho tổng trị tuyệt đối?
- Để tổng trọng số bằng 1
+ Để tổng vốn sử dụng (gross) bằng 1, mọi ngày cùng quy mô
- Để trọng số luôn dương
> Sau trung hoà tổng trọng số bằng 0; chia cho tổng trị tuyệt đối giữ gross exposure cố định.

? Turnover 100% mỗi ngày, phí 5 bps mỗi đồng giao dịch, khoảng bao nhiêu phí mỗi năm?
- 1,26%
+ 12,6%
- 0,05%
> 252 ngày × 1,0 × 0,0005 = 0,126, tức khoảng 12,6% gross mỗi năm.

? Dòng nào trong mô phỏng tương ứng với Delay 1?
+ `returns.shift(-1)`: trọng số ngày t nhân lợi suất ngày t+1
- `w.diff()`
- `s.abs().sum(axis=1)`
> Delay 1 nghĩa là tín hiệu từ dữ liệu ngày t được giao dịch và hưởng lợi suất ngày sau.
```

## 8. Đọc thêm

- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991), mục 3: cách tác giả tính Sharpe, turnover và cents-per-share.
- [WorldQuant Introduction (ghi chú cộng đồng)](https://roger2389.github.io/WorldQuant-Introduction/): định nghĩa Sharpe, Turnover, Returns, Drawdown trên BRAIN.
::: en
## 1. Core idea

When you press "Simulate" on BRAIN, the platform does four things: evaluates the expression for every stock and day, turns the result into portfolio **weights**, multiplies weights by **next-period returns** to get PnL, and summarizes PnL into metrics. Writing a mini version shows where every BRAIN number comes from.

## 2. How it works

1. **Signal** $s_{t,i}$: the expression's value.
2. **Neutralize**: subtract the day's mean so longs equal shorts.
3. **Scale**: divide by the sum of absolute values so gross exposure is 1.
4. **Truncate**: cap each stock at a maximum weight, then re-scale.
5. **PnL**: end-of-day-$t$ weights times day-$t+1$ returns.
6. **Metrics**: Sharpe, annual return, turnover, drawdown.

## 3. Mathematics

Weights after neutralizing and scaling:

$$w_{t,i}=\frac{s_{t,i}-\bar{s}_t}{\sum_j|s_{t,j}-\bar{s}_t|}$$

PnL and turnover:

$$[[f-pnl]] \mathrm{PnL}_{t+1}=\sum_i w_{t,i}\,R_{t+1,i}$$

$$[[f-turnover]] \mathrm{TO}_t=\frac{\sum_i|w_{t,i}-w_{t-1,i}|}{\sum_i|w_{t,i}|}$$

Annual Sharpe: $\mathrm{SR}=\sqrt{252}\;\overline{\mathrm{PnL}}/\sigma(\mathrm{PnL})$. Drawdown at $t$: the previous peak of cumulative PnL minus its current value.

## 4. Python

```python
import numpy as np
import pandas as pd

def to_weights(signal, max_weight=0.05):
    s = signal.sub(signal.mean(axis=1), axis=0)                # market-neutral
    w = s.div(s.abs().sum(axis=1), axis=0)                     # gross = 1
    for _ in range(5):                                         # truncation, then re-scale
        w = w.clip(-max_weight, max_weight)
        w = w.sub(w.mean(axis=1), axis=0)
        w = w.div(w.abs().sum(axis=1), axis=0)
    return w

def simulate(signal, returns, max_weight=0.05):
    w = to_weights(signal, max_weight)
    pnl = (w * returns.shift(-1)).sum(axis=1, min_count=1).dropna()   # weights at t, returns at t+1
    turnover = w.diff().abs().sum(axis=1).iloc[1:].mean()
    cum = pnl.cumsum()
    return {
        "sharpe": np.sqrt(252) * pnl.mean() / pnl.std(),
        "annual_return": 252 * pnl.mean(),
        "turnover": turnover,
        "max_drawdown": (cum.cummax() - cum).max(),
    }

rng = np.random.default_rng(5)
T, N = 750, 400
dates = pd.bdate_range("2021-01-04", periods=T)
cols = [f"S{i:03d}" for i in range(N)]
edge = pd.DataFrame(rng.normal(size=(T, N)), index=dates, columns=cols)       # a hidden predictor
returns = 0.001 * edge.shift(1) + pd.DataFrame(rng.normal(0, 0.02, (T, N)), index=dates, columns=cols)

good = simulate(edge, returns)                          # knows the predictor
noise = simulate(pd.DataFrame(rng.normal(size=(T, N)), index=dates, columns=cols), returns)
print({k: round(float(v), 3) for k, v in good.items()})
print({k: round(float(v), 3) for k, v in noise.items()})
```

The `edge` signal has an IC of about 0.05 with next-day returns and earns a Sharpe near 16, matching the Fundamental Law's $\IC\sqrt{N}\sqrt{252}=0.05\times20\times15.9\approx15.9$ (lesson 8.2). That is an ideal world: independent stocks, no costs. The random signal's Sharpe sits near 0. Both have very high turnover because the signal changes completely every day.

## 5. BRAIN connection

| Mini step | BRAIN setting / metric |
| --- | --- |
| subtract the daily mean | Neutralization (Market) |
| `max_weight` | Truncation |
| `returns.shift(-1)` | Delay 1 |
| `sharpe`, `turnover`, `max_drawdown` | Sharpe, Turnover, Drawdown |

> [!warn]
> BRAIN's real simulator has more detail (booksize, Returns measured on half the booksize, NaN handling, Decay, Pasteurization). This mini version explains the mechanism; do not expect it to reproduce BRAIN's numbers.

```brain
rank(-ts_delta(close, 3))
```

Try this expression on BRAIN, then build the same 3-day reversal signal in Python on your own data and compare the shape of the PnL curves.

## 6. Pitfalls

- **Forgetting `shift(-1)`**: weights times same-day returns gives a huge fake Sharpe.
- **No trading costs**: 100% daily turnover at 5 bps costs about 12.6% a year.
- **Compounding a long–short book**: with fixed gross exposure, daily PnL is **added**, not multiplied.
- **Survivor universe**: using only stocks alive today flatters the backtest.

## 7. Quick check

```quiz
? Why does the simulator divide weights by the sum of absolute values?
- So the weights sum to 1
+ So gross exposure equals 1 and every day has the same size
- So weights are always positive
> After neutralization weights sum to 0; dividing by the absolute sum fixes gross exposure.

? With 100% daily turnover and 5 bps cost per dollar traded, roughly how much is lost per year?
- 1.26%
+ 12.6%
- 0.05%
> 252 days × 1.0 × 0.0005 = 0.126, about 12.6% of gross per year.

? Which line of the simulator corresponds to Delay 1?
+ `returns.shift(-1)`: day-t weights times day-t+1 returns
- `w.diff()`
- `s.abs().sum(axis=1)`
> Delay 1 means a signal from day-t data is traded and earns the next day's return.
```

## 8. Further reading

- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991), section 3: how the author computes Sharpe, turnover and cents-per-share.
- [WorldQuant Introduction (community notes)](https://roger2389.github.io/WorldQuant-Introduction/): definitions of Sharpe, Turnover, Returns, Drawdown on BRAIN.
