---
id: alpha-simulation-settings
module: m6
order: 2
minutes: 35
terms: simulation, region, universe, delay, decay, neutralization, truncation, pasteurization
vi.title: Cấu hình mô phỏng: Region, Universe, Delay, Decay, Neutralization, Truncation
en.title: Simulation settings: Region, Universe, Delay, Decay, Neutralization, Truncation
vi.summary: Mỗi cấu hình làm gì với alpha của bạn, tác động lên Sharpe và turnover ra sao, và vì sao nên giữ cố định một bộ cấu hình khi so sánh ý tưởng.
en.summary: What each setting does to your alpha, how it moves Sharpe and turnover, and why to hold one settings block fixed while comparing ideas.
---
::: vi
## 1. Bản chất

Cùng một biểu thức có thể cho kết quả rất khác dưới các cấu hình khác nhau. Cấu hình quyết định: giao dịch **ở đâu** (Region, Universe), **khi nào** (Delay), tín hiệu **mượt** đến đâu (Decay), loại bỏ **rủi ro chung** nào (Neutralization), và **tập trung** tối đa bao nhiêu (Truncation).

> [!warn]
> Tài liệu cấu hình chính thức nằm trong BRAIN Learn và cần đăng nhập. Mô tả dưới đây lấy từ ghi chú cộng đồng (WorldQuant Introduction), 101 Formulaic Alphas và các repo IQC công khai. Hãy đối chiếu giá trị mặc định và tuỳ chọn thực tế trên nền tảng.

## 2. Cách hoạt động

| Cấu hình | Theo ghi chú cộng đồng | Tác động điển hình |
| --- | --- | --- |
| Region | thị trường, ví dụ USA, CHN | hành vi và dữ liệu khác nhau theo khu vực |
| Universe | “Subset of stocks ranked by liquidity. Smaller = more liquid” (TOP3000…TOP200) | vũ trụ nhỏ: thanh khoản cao, ít cơ hội hơn |
| Delay | delay 1 giao dịch buổi sáng bằng dữ liệu hôm qua; delay 0 giao dịch cuối ngày bằng dữ liệu hôm nay | delay 0 thường tốt hơn nhưng tiêu chí nộp khắt khe hơn |
| Decay | “Linearly decays data over specified number of days” | turnover giảm, tín hiệu chậm hơn |
| Neutralization | trọng số tổng bằng 0 trong mỗi nhóm: Market, Sector, Industry, Subindustry | giảm rủi ro chung, thường tăng Sharpe |
| Truncation | “Maximum daily weight of each stock” | tránh dồn vốn vào một cổ phiếu |
| Pasteurization | tuỳ chọn On/Off, thường để On | đọc định nghĩa trong BRAIN Learn |

Một repo IQC 2026 khuyên giữ cố định một bộ, ví dụ: USA, TOP3000, delay 1, Subindustry, decay 4, truncation 0,08, khi so sánh nhiều công thức. Lý do: thay đổi cả công thức lẫn cấu hình cùng lúc khiến bạn không biết cái gì tạo ra cải thiện, và nhân số lần thử (kiểm định bội).

## 3. Toán

Decay tuyến tính $d$ ngày áp lên tín hiệu $s$:

$$[[f-decay-linear]] \tilde s_t=\frac{\sum_{k=0}^{d-1}(d-k)\,s_{t-k}}{\sum_{k=0}^{d-1}(d-k)}$$

Truncation với ngưỡng $c$: $w_i\leftarrow\operatorname{clip}(w_i,-c,c)$ rồi chuẩn hoá lại (lặp đến khi ổn định).

Neutralization theo nhóm: $w_i\leftarrow w_i-\bar w_{G(i)}$. Nhóm càng mịn (Subindustry so với Market) càng loại nhiều rủi ro chung, nhưng mỗi nhóm có ít cổ phiếu hơn nên trung bình nhóm nhiễu hơn.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(31)
T, N = 700, 500
dates = pd.bdate_range("2021-01-04", periods=T)
industry = rng.integers(0, 20, N)
ind_ret = rng.normal(0, 0.01, (T, 20))[:, industry]                    # industry shocks
slow = np.zeros((T, N)); slow[0] = rng.normal(size=N)
for t in range(1, T):
    slow[t] = 0.98 * slow[t - 1] + np.sqrt(1 - 0.98**2) * rng.normal(size=N)
ret = pd.DataFrame(ind_ret + 0.0003 * np.roll(slow, 1, axis=0) + rng.normal(0, 0.015, (T, N)), index=dates)
signal = pd.DataFrame(slow + 1.5 * rng.normal(size=(T, N)) + 0.8 * ind_ret / 0.01, index=dates)   # noisy + industry-contaminated

def run(sig, decay=1, neutral="market", trunc=0.05):
    if decay > 1:
        wts = np.arange(decay, 0, -1, dtype=float)
        sig = sig.rolling(decay).apply(lambda x: np.dot(x[::-1], wts) / wts.sum(), raw=True)
    if neutral == "industry":
        sig = sig - sig.T.groupby(industry).transform("mean").T
    w = sig.sub(sig.mean(axis=1), axis=0)
    w = w.div(w.abs().sum(axis=1), axis=0).clip(-trunc, trunc)
    w = w.div(w.abs().sum(axis=1), axis=0)
    pnl = (w * ret.shift(-1)).sum(axis=1).iloc[decay:-1]
    to = w.diff().abs().sum(axis=1).iloc[decay + 1:].mean()
    return round(float(np.sqrt(252) * pnl.mean() / pnl.std()), 2), round(float(to), 3)

for cfg in [dict(), dict(neutral="industry"), dict(neutral="industry", decay=5)]:
    print(cfg or "market, decay 1", "-> Sharpe, turnover:", run(signal, **cfg))
```

Trung hoà theo ngành loại bỏ phần nhiễu ngành trong tín hiệu nên Sharpe tăng; decay làm turnover giảm mạnh.

## 5. Kết nối với BRAIN

Thử cùng một biểu thức với ba cấu hình và ghi lại kết quả vào nhật ký:

```brain
rank(-ts_delta(close, 5) / close)
```

1. Neutralization Market, decay 0 hoặc 1.
2. Neutralization Subindustry, cùng decay.
3. Subindustry, decay 4–5.

So sánh Sharpe, Turnover, Fitness. Đây là cách nhanh nhất để “cảm” được từng cấu hình.

## 6. Bẫy thường gặp

- Tối ưu cấu hình cho từng alpha đến từng giá trị: overfit.
- Decay quá cao cho tín hiệu ngắn hạn: tín hiệu đến muộn, Sharpe mất.
- Universe nhỏ để Sharpe đẹp hơn nhưng alpha không còn tổng quát.
- Quên cấu hình khi so sánh hai alpha: so sánh không công bằng.

## 7. Kiểm tra nhanh

```quiz
? Tăng Decay thường tác động thế nào?
+ Turnover giảm, tín hiệu phản ứng chậm hơn
- Turnover tăng, Sharpe chắc chắn tăng
- Không ảnh hưởng gì
> Trung bình có trọng số của nhiều ngày làm trọng số thay đổi chậm hơn.

? Neutralization Subindustry so với Market khác nhau thế nào?
- Market loại nhiều rủi ro chung hơn
+ Subindustry trừ trung bình trong nhóm nhỏ hơn, loại cả rủi ro ngành chi tiết
- Không khác nhau
> Nhóm càng mịn, càng nhiều phần chung bị loại bỏ.

? Vì sao nên giữ cố định bộ cấu hình khi so sánh nhiều công thức?
+ Để biết cải thiện đến từ công thức, và tránh nhân số lần thử
- Vì BRAIN không cho đổi cấu hình
- Để turnover luôn thấp
> Đổi nhiều thứ cùng lúc vừa khó diễn giải vừa làm tăng rủi ro overfit.
```

## 8. Đọc thêm

- [WorldQuant Introduction (ghi chú cộng đồng)](https://roger2389.github.io/WorldQuant-Introduction/): mô tả Universe, Decay, Delay, Truncation, Neutralization.
- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991): định nghĩa delay-0, delay-1, decay_linear, indneutralize.
- Lab tương tác: [Phòng lab](#labs) (Decay, turnover và phí).
::: en
## 1. Core idea

The same expression can perform very differently under different settings. Settings decide **where** you trade (Region, Universe), **when** (Delay), how **smooth** the signal is (Decay), which **common risks** are removed (Neutralization), and how **concentrated** the book may get (Truncation).

> [!warn]
> The official settings documentation lives in BRAIN Learn behind a login. The descriptions below come from community notes (WorldQuant Introduction), 101 Formulaic Alphas and public IQC repos. Check the actual defaults and options on the platform.

## 2. How it works

| Setting | Per community notes | Typical effect |
| --- | --- | --- |
| Region | the market, e.g. USA, CHN | behaviour and data differ by region |
| Universe | "Subset of stocks ranked by liquidity. Smaller = more liquid" (TOP3000…TOP200) | small universe: more liquid, fewer opportunities |
| Delay | delay 1 trades in the morning on yesterday's data; delay 0 trades in the evening on today's | delay 0 usually performs better but has stricter submission criteria |
| Decay | "Linearly decays data over specified number of days" | lower turnover, slower signal |
| Neutralization | weights sum to zero within each group: Market, Sector, Industry, Subindustry | removes common risk, often raises Sharpe |
| Truncation | "Maximum daily weight of each stock" | avoids piling into one stock |
| Pasteurization | an On/Off option, usually On | read the definition in BRAIN Learn |

A 2026 IQC repo recommends holding one block fixed, e.g. USA, TOP3000, delay 1, Subindustry, decay 4, truncation 0.08, while comparing formulas. The reason: changing formula and settings at once hides what caused an improvement and multiplies your trials (multiple testing).

## 3. Mathematics

Linear decay over $d$ days applied to signal $s$:

$$[[f-decay-linear]] \tilde s_t=\frac{\sum_{k=0}^{d-1}(d-k)\,s_{t-k}}{\sum_{k=0}^{d-1}(d-k)}$$

Truncation at threshold $c$: $w_i\leftarrow\operatorname{clip}(w_i,-c,c)$, then re-scale (repeat until stable).

Group neutralization: $w_i\leftarrow w_i-\bar w_{G(i)}$. Finer groups (Subindustry versus Market) remove more common risk, but each group holds fewer stocks, so group means are noisier.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(31)
T, N = 700, 500
dates = pd.bdate_range("2021-01-04", periods=T)
industry = rng.integers(0, 20, N)
ind_ret = rng.normal(0, 0.01, (T, 20))[:, industry]                    # industry shocks
slow = np.zeros((T, N)); slow[0] = rng.normal(size=N)
for t in range(1, T):
    slow[t] = 0.98 * slow[t - 1] + np.sqrt(1 - 0.98**2) * rng.normal(size=N)
ret = pd.DataFrame(ind_ret + 0.0003 * np.roll(slow, 1, axis=0) + rng.normal(0, 0.015, (T, N)), index=dates)
signal = pd.DataFrame(slow + 1.5 * rng.normal(size=(T, N)) + 0.8 * ind_ret / 0.01, index=dates)   # noisy + industry-contaminated

def run(sig, decay=1, neutral="market", trunc=0.05):
    if decay > 1:
        wts = np.arange(decay, 0, -1, dtype=float)
        sig = sig.rolling(decay).apply(lambda x: np.dot(x[::-1], wts) / wts.sum(), raw=True)
    if neutral == "industry":
        sig = sig - sig.T.groupby(industry).transform("mean").T
    w = sig.sub(sig.mean(axis=1), axis=0)
    w = w.div(w.abs().sum(axis=1), axis=0).clip(-trunc, trunc)
    w = w.div(w.abs().sum(axis=1), axis=0)
    pnl = (w * ret.shift(-1)).sum(axis=1).iloc[decay:-1]
    to = w.diff().abs().sum(axis=1).iloc[decay + 1:].mean()
    return round(float(np.sqrt(252) * pnl.mean() / pnl.std()), 2), round(float(to), 3)

for cfg in [dict(), dict(neutral="industry"), dict(neutral="industry", decay=5)]:
    print(cfg or "market, decay 1", "-> Sharpe, turnover:", run(signal, **cfg))
```

Industry neutralization strips the industry noise from the signal, so Sharpe rises; decay cuts turnover sharply.

## 5. BRAIN connection

Run one expression under three settings and log the results:

```brain
rank(-ts_delta(close, 5) / close)
```

1. Neutralization Market, decay 0 or 1.
2. Neutralization Subindustry, same decay.
3. Subindustry, decay 4–5.

Compare Sharpe, Turnover, Fitness. It is the fastest way to "feel" each setting.

## 6. Pitfalls

- Tuning settings per alpha to the last digit: overfitting.
- Too much decay on a short-term signal: it arrives late and Sharpe fades.
- Shrinking the universe for a nicer Sharpe while losing generality.
- Comparing two alphas under different settings: an unfair comparison.

## 7. Quick check

```quiz
? What does raising Decay usually do?
+ Lowers turnover and slows the signal
- Raises turnover and surely raises Sharpe
- Nothing
> A weighted average over several days makes weights change more slowly.

? How does Subindustry neutralization differ from Market?
- Market removes more common risk
+ Subindustry subtracts means within smaller groups, removing finer industry risk too
- No difference
> Finer groups remove more of the shared component.

? Why hold the settings fixed while comparing formulas?
+ To know the improvement came from the formula and to avoid multiplying trials
- BRAIN does not allow changes
- To keep turnover low
> Changing many things at once is hard to interpret and raises overfitting risk.
```

## 8. Further reading

- [WorldQuant Introduction (community notes)](https://roger2389.github.io/WorldQuant-Introduction/): Universe, Decay, Delay, Truncation, Neutralization.
- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991): definitions of delay-0, delay-1, decay_linear, indneutralize.
- Interactive: [Labs](#labs) (decay, turnover and costs).
