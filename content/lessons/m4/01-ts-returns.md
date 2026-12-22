---
id: ts-returns
module: m4
order: 1
minutes: 25
terms: simple-return, log-return, annualization, adjusted-price, forward-return
vi.title: Lợi suất: đơn, log và quy đổi theo năm
en.title: Returns: simple, log and annualized
vi.summary: Hai cách đo lợi suất, khi nào dùng cách nào, và vì sao trung bình nhân 252 còn độ lệch chuẩn nhân căn 252.
en.summary: Two ways to measure returns, when to use each, and why means scale by 252 while standard deviations scale by its square root.
---
::: vi
## 1. Bản chất

Giá không so sánh được giữa các cổ phiếu (giá 10 hay 500 không nói lên gì) và không dừng theo thời gian. **Lợi suất** chuẩn hoá thay đổi giá thành tỷ lệ, so sánh được giữa cổ phiếu và gần như dừng. Hầu hết alpha được xây từ lợi suất hoặc từ tỷ lệ giữa các mức giá.

## 2. Cách hoạt động

| | Lợi suất đơn $R$ | Lợi suất log $r$ |
| --- | --- | --- |
| Định nghĩa | $P_t/P_{t-1}-1$ | $\ln(P_t/P_{t-1})$ |
| Cộng qua **cổ phiếu** (danh mục) | Có | Không |
| Cộng qua **thời gian** | Không (phải nhân) | Có |
| Đối xứng lên/xuống | Không (+10% rồi −10% còn −1%) | Có |

Quy tắc thực hành: PnL danh mục trong một ngày dùng lợi suất đơn; phân tích chuỗi thời gian nhiều ngày của một cổ phiếu dùng lợi suất log. Giá phải được **điều chỉnh** cho chia tách và cổ tức.

## 3. Toán

$$R_t=\frac{P_t}{P_{t-1}}-1,\qquad [[f-log-return]] r_t=\ln\frac{P_t}{P_{t-1}}=\ln(1+R_t)$$

Lợi suất nhiều kỳ:

$$1+R_{t\to t+k}=\prod_{j=1}^{k}(1+R_{t+j}),\qquad r_{t\to t+k}=\sum_{j=1}^{k}r_{t+j}$$

Quy đổi năm, giả định lợi suất ngày độc lập cùng phân phối:

$$[[f-annualization]] \mu_{\text{năm}}=252\,\mu_{\text{ngày}},\qquad \sigma_{\text{năm}}=\sqrt{252}\,\sigma_{\text{ngày}}$$

vì phương sai của tổng $n$ biến độc lập bằng $n$ lần phương sai, còn độ lệch chuẩn chỉ tăng $\sqrt n$.

## 4. Python

```python
import numpy as np
import pandas as pd

p = pd.Series([100, 110, 99], dtype=float)
R = p.pct_change()
r = np.log(p).diff()
print("simple:", R.round(4).tolist(), "-> total", round((1 + R).prod() - 1, 4))
print("log   :", r.round(4).tolist(), "-> total", round(r.sum(), 4), "=", round(np.log(99 / 100), 4))

rng = np.random.default_rng(23)
daily = pd.Series(rng.normal(0.0004, 0.012, 252 * 10))
print("annualized mean :", round(daily.mean() * 252, 4))
print("annualized vol  :", round(daily.std() * np.sqrt(252), 4))
print("annualized Sharpe:", round(daily.mean() / daily.std() * np.sqrt(252), 3))

w = np.array([0.5, -0.5]); R_day = np.array([0.02, -0.01])
print("portfolio return (simple returns add across stocks):", w @ R_day)
```

## 5. Kết nối với BRAIN

- Trường `returns` trên BRAIN là lợi suất ngày đóng cửa–đóng cửa (101 Formulaic Alphas: “daily close-to-close returns”).
- Lợi suất $d$ ngày từ giá: `close / ts_delay(close, d) - 1`; với lợi suất log dùng `log(close / ts_delay(close, d))`.
- Sharpe trên BRAIN được quy đổi năm, tức đã nhân $\sqrt{252}$ (ghi chú cộng đồng: “Avg. Annualized Returns / Annualized Std. Dev.”).

```brain
rank(-log(close / ts_delay(close, 5)))
```

## 6. Bẫy thường gặp

- Tính lợi suất từ giá chưa điều chỉnh: ngày chia tách 2:1 thành “sập 50%”.
- Cộng lợi suất đơn qua thời gian khi biến động lớn.
- Quy đổi Sharpe bằng 252 thay vì $\sqrt{252}$.
- Quên rằng quy tắc $\sqrt{252}$ sai khi lợi suất ngày tự tương quan.

## 7. Kiểm tra nhanh

```quiz
? Giá đi 100 → 110 → 99. Tổng lợi suất log bằng bao nhiêu?
- 0
+ ln(0,99) ≈ −0,01
- −0,1
> Lợi suất log cộng qua thời gian: ln(110/100) + ln(99/110) = ln(99/100).

? Volatility ngày 1,5%. Volatility năm xấp xỉ bao nhiêu?
- 378%
+ Khoảng 23,8%
- 1,5%
> 1,5% × √252 ≈ 1,5% × 15,87 ≈ 23,8%.

? Muốn tính lợi suất một ngày của danh mục nhiều cổ phiếu, dùng loại lợi suất nào?
+ Lợi suất đơn, vì nó cộng có trọng số được qua các cổ phiếu
- Lợi suất log
- Cả hai đều cộng được
> Lợi suất danh mục bằng tổng trọng số × lợi suất đơn; lợi suất log không cộng qua tài sản.
```

## 8. Đọc thêm

- [Forecasting: Principles and Practice](https://otexts.com/fpp3/), chương về biến đổi dữ liệu.
- [Python for Data Analysis, 3E](https://wesmckinney.com/book/), chương time series.
- [Wikipedia: Sharpe ratio](https://en.wikipedia.org/wiki/Sharpe_ratio), phần annualization.
::: en
## 1. Core idea

Prices are not comparable across stocks (a price of 10 or 500 says nothing) and are not stationary. **Returns** turn price changes into ratios that compare across stocks and are roughly stationary. Most alphas are built from returns or from ratios of price levels.

## 2. How it works

| | Simple return $R$ | Log return $r$ |
| --- | --- | --- |
| Definition | $P_t/P_{t-1}-1$ | $\ln(P_t/P_{t-1})$ |
| Adds across **stocks** (portfolio) | Yes | No |
| Adds across **time** | No (multiply) | Yes |
| Symmetric up/down | No (+10% then −10% leaves −1%) | Yes |

Rule of thumb: a portfolio's one-day PnL uses simple returns; multi-day time-series work on one stock uses log returns. Prices must be **adjusted** for splits and dividends.

## 3. Mathematics

$$R_t=\frac{P_t}{P_{t-1}}-1,\qquad [[f-log-return]] r_t=\ln\frac{P_t}{P_{t-1}}=\ln(1+R_t)$$

Multi-period returns:

$$1+R_{t\to t+k}=\prod_{j=1}^{k}(1+R_{t+j}),\qquad r_{t\to t+k}=\sum_{j=1}^{k}r_{t+j}$$

Annualization, assuming i.i.d. daily returns:

$$[[f-annualization]] \mu_{\text{yr}}=252\,\mu_{\text{day}},\qquad \sigma_{\text{yr}}=\sqrt{252}\,\sigma_{\text{day}}$$

because the variance of a sum of $n$ independent variables is $n$ times the variance, so the standard deviation grows only by $\sqrt n$.

## 4. Python

```python
import numpy as np
import pandas as pd

p = pd.Series([100, 110, 99], dtype=float)
R = p.pct_change()
r = np.log(p).diff()
print("simple:", R.round(4).tolist(), "-> total", round((1 + R).prod() - 1, 4))
print("log   :", r.round(4).tolist(), "-> total", round(r.sum(), 4), "=", round(np.log(99 / 100), 4))

rng = np.random.default_rng(23)
daily = pd.Series(rng.normal(0.0004, 0.012, 252 * 10))
print("annualized mean :", round(daily.mean() * 252, 4))
print("annualized vol  :", round(daily.std() * np.sqrt(252), 4))
print("annualized Sharpe:", round(daily.mean() / daily.std() * np.sqrt(252), 3))

w = np.array([0.5, -0.5]); R_day = np.array([0.02, -0.01])
print("portfolio return (simple returns add across stocks):", w @ R_day)
```

## 5. BRAIN connection

- BRAIN's `returns` field is the daily close-to-close return (101 Formulaic Alphas: "daily close-to-close returns").
- A $d$-day return from prices: `close / ts_delay(close, d) - 1`; for log returns use `log(close / ts_delay(close, d))`.
- BRAIN's Sharpe is annualized, i.e. already multiplied by $\sqrt{252}$ (community notes: "Avg. Annualized Returns / Annualized Std. Dev.").

```brain
rank(-log(close / ts_delay(close, 5)))
```

## 6. Pitfalls

- Returns from unadjusted prices: a 2:1 split day becomes a "50% crash".
- Adding simple returns over time when moves are large.
- Annualizing Sharpe with 252 instead of $\sqrt{252}$.
- Forgetting the $\sqrt{252}$ rule fails when daily returns are autocorrelated.

## 7. Quick check

```quiz
? Prices go 100 → 110 → 99. What is the total log return?
- 0
+ ln(0.99) ≈ −0.01
- −0.1
> Log returns add over time: ln(110/100) + ln(99/110) = ln(99/100).

? Daily volatility is 1.5%. What is the annual volatility, roughly?
- 378%
+ About 23.8%
- 1.5%
> 1.5% × √252 ≈ 1.5% × 15.87 ≈ 23.8%.

? Which return should you use for one day's return of a multi-stock portfolio?
+ Simple returns, because they combine linearly across stocks with weights
- Log returns
- Both add up
> Portfolio return = sum of weight × simple return; log returns do not add across assets.
```

## 8. Further reading

- [Forecasting: Principles and Practice](https://otexts.com/fpp3/), the chapter on transformations.
- [Python for Data Analysis, 3E](https://wesmckinney.com/book/), the time-series chapter.
- [Wikipedia: Sharpe ratio](https://en.wikipedia.org/wiki/Sharpe_ratio), annualization section.
