---
id: eval-turnover-decay
module: m8
order: 4
minutes: 30
terms: turnover, decay, ts-decay-linear, transaction-cost, margin, trade-when, ic-decay
labs: decay
vi.title: Turnover, decay và chi phí giao dịch
en.title: Turnover, decay and trading costs
vi.summary: Mọi tín hiệu là phần chậm có ích cộng nhiễu nhanh vô ích; làm mượt giữ phần chậm, giảm turnover, và thường làm alpha tốt hơn sau phí. Các công cụ: decay, ts_decay_linear, trade_when.
en.summary: Every signal is a useful slow part plus useless fast noise; smoothing keeps the slow part, cuts turnover, and often improves the alpha after costs. Tools: decay, ts_decay_linear, trade_when.
---
::: vi
## 1. Bản chất

Turnover là phần trăm danh mục mua bán lại mỗi ngày. Nó tốn phí theo tỷ lệ: turnover 50%/ngày với chi phí 5 bps mỗi đồng giao dịch tốn khoảng $0{,}5\times5\times252\approx630$ bps (6,3%) mỗi năm. Một alpha có lợi suất 10%/năm trước phí có thể còn rất ít sau phí.

Nhiều tín hiệu đổi nhanh vì **nhiễu**, không vì thông tin. Làm mượt (decay) lọc bớt nhiễu: turnover giảm mạnh, còn thông tin thật (thay đổi chậm) phần lớn được giữ.

## 2. Cách hoạt động

Kéo thanh decay và phí:

```lab
decay
```

- Không phí: Sharpe có thể tăng (khi nhiễu nhanh lớn so với phần chậm) hoặc giảm (khi tín hiệu ngắn hạn bị trễ).
- Có phí: Sharpe sau phí thường tăng khi decay tăng đến một mức, rồi giảm khi tín hiệu quá trễ.
- Turnover (đường đứt) giảm nhanh ngay từ các mức decay đầu.

Ba công cụ trên BRAIN:
- Cấu hình **Decay**: làm mượt cả alpha.
- `ts_decay_linear(x, d)` hoặc `ts_mean(x, d)`: làm mượt một phần biểu thức.
- `trade_when` (theo ghi chú cộng đồng, nhóm “Reduces turnover”): chỉ đổi vị thế khi điều kiện vào lệnh đúng.

## 3. Toán

$$[[f-turnover]] \mathrm{TO}_t=\frac{\sum_i|w_{i,t}-w_{i,t-1}|}{\sum_i|w_{i,t}|}$$

Với tín hiệu $s_t=a_t+\varepsilon_t$ ($a$ chậm, AR(1) hệ số $\phi$ gần 1; $\varepsilon$ nhiễu trắng), trung bình $d$ ngày làm phương sai nhiễu giảm khoảng $d$ lần trong khi phần chậm gần như giữ nguyên. Lợi nhuận sau phí:

$$\mathrm{PnL}^{\text{net}}_t=\mathrm{PnL}_t-c\cdot\sum_i|w_{i,t}-w_{i,t-1}|$$

với $c$ là chi phí mỗi đồng giao dịch.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(43)
T, N, phi = 750, 300, 0.97
slow = np.zeros((T, N)); slow[0] = rng.normal(size=N)
for t in range(1, T):
    slow[t] = phi * slow[t - 1] + np.sqrt(1 - phi**2) * rng.normal(size=N)
signal = pd.DataFrame(slow + 2.0 * rng.normal(size=(T, N)))          # slow edge + fast noise
ret = pd.DataFrame(0.00025 * np.roll(slow, 1, axis=0) + rng.normal(0, 0.02, (T, N)))

def evaluate(sig, cost_bps):
    w = sig.sub(sig.mean(axis=1), axis=0)
    w = w.div(w.abs().sum(axis=1), axis=0)
    trade = w.diff().abs().sum(axis=1)
    pnl = (w * ret.shift(-1)).sum(axis=1) - cost_bps / 1e4 * trade
    pnl = pnl.iloc[25:-1]
    return np.sqrt(252) * pnl.mean() / pnl.std(), trade.iloc[25:].mean()

for d in [1, 3, 5, 10, 20]:
    wts = np.arange(1, d + 1, dtype=float)
    smooth = signal.rolling(d).apply(lambda v: v @ wts / wts.sum(), raw=True) if d > 1 else signal
    sr0, to = evaluate(smooth, 0)
    sr5, _ = evaluate(smooth, 5)
    print(f"decay {d:2d}: turnover={to:.2f}  Sharpe before cost={sr0:5.2f}  after 5bps={sr5:5.2f}")
```

Trong ví dụ, nhiễu nhanh lớn nên làm mượt cải thiện cả Sharpe trước phí; với phí 5 bps, không decay thì lỗ, decay 10–20 ngày vẫn lãi.

## 5. Kết nối với BRAIN

```brain
ts_decay_linear(rank(-ts_delta(close, 5) / close), 4)
```

```brain
rank(ts_mean(volume / adv20, 10)) * rank(-ts_delta(close, 10) / close)
```

Biểu thức đầu làm mượt toàn bộ tín hiệu đảo chiều; biểu thức thứ hai làm mượt riêng phần “khối lượng bất thường” vốn rất nhiễu theo ngày.

> [!warn]
> Tham số và cú pháp của `trade_when` cần tra trong BRAIN Learn; khoá này chưa kiểm chứng được định nghĩa chính thức.

## 6. Bẫy thường gặp

- Decay quá mức với tín hiệu ngắn hạn: IC đã tắt trước khi vị thế được xây xong.
- Tối ưu decay để Fitness đẹp mà không nhìn Sharpe sau phí.
- Quên rằng turnover dưới 12,5% không làm Fitness tăng thêm (theo công thức cộng đồng).
- Làm mượt bằng `ts_mean` trên dữ liệu có NaN: cửa sổ ngắn lại không như mong đợi.

## 7. Kiểm tra nhanh

```quiz
? Turnover 50%/ngày, phí 5 bps mỗi đồng giao dịch. Chi phí mỗi năm xấp xỉ?
- 0,25%
+ 6,3%
- 63%
> 0,5 × 0,0005 × 252 ≈ 0,063.

? Vì sao decay thường làm Sharpe **sau phí** tốt hơn?
+ Vì nó lọc nhiễu nhanh, giảm mạnh turnover và phí, trong khi giữ phần lớn tín hiệu chậm
- Vì nó tăng IC ngày 1
- Vì BRAIN miễn phí cho alpha decay cao
> Phí tỷ lệ với turnover; phần thông tin thật thay đổi chậm nên ít bị mất.

? Khi nào decay cao làm hại alpha?
+ Khi tín hiệu là ngắn hạn và IC tắt nhanh
- Khi tín hiệu dựa trên dữ liệu cơ bản theo quý
- Không bao giờ
> Làm mượt tín hiệu ngắn hạn khiến vị thế đến muộn sau khi lợi thế đã biến mất.
```

## 8. Đọc thêm

- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991): định nghĩa decay_linear; mục 3 về turnover và lợi suất.
- [WorldQuant Introduction (ghi chú cộng đồng)](https://roger2389.github.io/WorldQuant-Introduction/): các toán tử giảm turnover.
- Lab: [Phòng lab](#labs).
::: en
## 1. Core idea

Turnover is the share of the book traded each day. It costs proportionally: 50% daily turnover at 5 bps per dollar traded costs about $0.5\times5\times252\approx630$ bps (6.3%) a year. An alpha earning 10% a year before costs may keep little after them.

Many signals change quickly because of **noise**, not information. Smoothing (decay) filters some of that noise: turnover falls sharply while the real (slow-moving) information is largely kept.

## 2. How it works

Drag the decay and cost sliders:

```lab
decay
```

- With no cost: Sharpe may rise (when fast noise is large relative to the slow part) or fall (when a short-term signal lags).
- With costs: post-cost Sharpe usually rises with decay up to a point, then falls when the signal lags too much.
- Turnover (dashed) drops quickly over the first decay levels.

Three tools on BRAIN:
- The **Decay** setting: smooths the whole alpha.
- `ts_decay_linear(x, d)` or `ts_mean(x, d)`: smooth part of an expression.
- `trade_when` (per community notes, in the "Reduces turnover" group): change positions only when an entry condition holds.

## 3. Mathematics

$$[[f-turnover]] \mathrm{TO}_t=\frac{\sum_i|w_{i,t}-w_{i,t-1}|}{\sum_i|w_{i,t}|}$$

For a signal $s_t=a_t+\varepsilon_t$ ($a$ slow, AR(1) with $\phi$ near 1; $\varepsilon$ white noise), a $d$-day average cuts the noise variance about $d$-fold while barely touching the slow part. Post-cost profit:

$$\mathrm{PnL}^{\text{net}}_t=\mathrm{PnL}_t-c\cdot\sum_i|w_{i,t}-w_{i,t-1}|$$

with $c$ the cost per dollar traded.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(43)
T, N, phi = 750, 300, 0.97
slow = np.zeros((T, N)); slow[0] = rng.normal(size=N)
for t in range(1, T):
    slow[t] = phi * slow[t - 1] + np.sqrt(1 - phi**2) * rng.normal(size=N)
signal = pd.DataFrame(slow + 2.0 * rng.normal(size=(T, N)))          # slow edge + fast noise
ret = pd.DataFrame(0.00025 * np.roll(slow, 1, axis=0) + rng.normal(0, 0.02, (T, N)))

def evaluate(sig, cost_bps):
    w = sig.sub(sig.mean(axis=1), axis=0)
    w = w.div(w.abs().sum(axis=1), axis=0)
    trade = w.diff().abs().sum(axis=1)
    pnl = (w * ret.shift(-1)).sum(axis=1) - cost_bps / 1e4 * trade
    pnl = pnl.iloc[25:-1]
    return np.sqrt(252) * pnl.mean() / pnl.std(), trade.iloc[25:].mean()

for d in [1, 3, 5, 10, 20]:
    wts = np.arange(1, d + 1, dtype=float)
    smooth = signal.rolling(d).apply(lambda v: v @ wts / wts.sum(), raw=True) if d > 1 else signal
    sr0, to = evaluate(smooth, 0)
    sr5, _ = evaluate(smooth, 5)
    print(f"decay {d:2d}: turnover={to:.2f}  Sharpe before cost={sr0:5.2f}  after 5bps={sr5:5.2f}")
```

In this example the fast noise is large, so smoothing helps even before costs; at 5 bps, no decay loses money while 10–20 days of decay still profit.

## 5. BRAIN connection

```brain
ts_decay_linear(rank(-ts_delta(close, 5) / close), 4)
```

```brain
rank(ts_mean(volume / adv20, 10)) * rank(-ts_delta(close, 10) / close)
```

The first smooths the whole reversal signal; the second smooths only the "abnormal volume" part, which is very noisy day to day.

> [!warn]
> Check the arguments and syntax of `trade_when` in BRAIN Learn; this course could not verify its official definition.

## 6. Pitfalls

- Over-decaying a short-term signal: the IC is gone before the position is built.
- Tuning decay for a nice Fitness without looking at post-cost Sharpe.
- Forgetting that turnover below 12.5% does not raise Fitness further (per the community formula).
- Smoothing with `ts_mean` over NaN-ridden data: windows effectively shrink.

## 7. Quick check

```quiz
? 50% daily turnover, 5 bps cost per dollar traded. Annual cost, roughly?
- 0.25%
+ 6.3%
- 63%
> 0.5 × 0.0005 × 252 ≈ 0.063.

? Why does decay often improve **post-cost** Sharpe?
+ It filters fast noise, cutting turnover and costs sharply while keeping most of the slow signal
- It raises the day-1 IC
- BRAIN waives costs for high-decay alphas
> Costs scale with turnover; real information changes slowly and is barely lost.

? When does heavy decay hurt an alpha?
+ When the signal is short-term and its IC fades fast
- When the signal uses quarterly fundamentals
- Never
> Smoothing a short-term signal makes positions arrive after the edge is gone.
```

## 8. Further reading

- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991): the decay_linear definition; section 3 on turnover and returns.
- [WorldQuant Introduction (community notes)](https://roger2389.github.io/WorldQuant-Introduction/): turnover-reducing operators.
- Interactive: [Labs](#labs).
