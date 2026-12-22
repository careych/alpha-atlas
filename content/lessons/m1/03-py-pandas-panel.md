---
id: py-pandas-panel
module: m1
order: 3
minutes: 35
terms: dataframe, datetime-index, shift, rolling-window, wide-long-format, look-ahead-bias, forward-return
vi.title: pandas và dữ liệu bảng ngày × cổ phiếu
en.title: pandas and date × stock panels
vi.summary: Dựng bảng giá, tính lợi suất, cửa sổ trượt và căn thời gian đúng để tín hiệu ngày t chỉ dùng thông tin đến ngày t.
en.summary: Build price panels, compute returns and rolling windows, and align time so a day-t signal only uses information up to day t.
---
::: vi
## 1. Bản chất

pandas thêm **nhãn** cho mảng NumPy: index là ngày, cột là mã cổ phiếu. Nhờ nhãn, phép toán giữa hai bảng tự căn đúng ngày và đúng mã, kể cả khi thứ tự cột khác nhau hay có cổ phiếu thiếu dữ liệu.

Bài này tập trung vào thao tác quan trọng nhất của nghiên cứu alpha: **căn thời gian**. Gần như mọi kết quả “quá tốt để là thật” đều đến từ một `shift` sai chiều.

## 2. Cách hoạt động

### Hai dạng dữ liệu
- **Dạng rộng** (wide): index = ngày, cột = mã. Tiện cho phép toán kiểu BRAIN.
- **Dạng dài** (long): mỗi hàng là (ngày, mã, giá trị). Tiện cho ML và cho dữ liệu đến từ cơ sở dữ liệu.

Chuyển đổi: `long.pivot(index="date", columns="ticker", values="close")` và `wide.stack()`.

### Ba công cụ thời gian
- `shift(k)`: dịch xuống $k$ hàng. `x.shift(1)` đặt giá trị **hôm qua** vào hàng hôm nay.
- `rolling(d)`: thống kê trên $d$ hàng gần nhất (gồm hàng hiện tại).
- `pct_change()`: lợi suất đơn, tương đương `x / x.shift(1) - 1`.

### Quy tắc căn thời gian
Ở hàng $t$: **tín hiệu** chỉ dùng dữ liệu $\le t$; **nhãn đánh giá** là lợi suất $t\to t+1$, lấy bằng `returns.shift(-1)`.

## 3. Toán

Lợi suất ngày và lợi suất tương lai:

$$R_{t}=\frac{P_t}{P_{t-1}}-1,\qquad R^{\text{fwd}}_{t}=R_{t+1}$$

Trung bình trượt $d$ ngày tại $t$ dùng các ngày $t-d+1,\dots,t$:

$$\mathrm{MA}_d(x)_t=\frac{1}{d}\sum_{k=0}^{d-1}x_{t-k}$$

Một tín hiệu hợp lệ $s_t$ là hàm của $\{x_{t},x_{t-1},\dots\}$. PnL ngày $t+1$ là $\sum_i w_{i,t}R_{i,t+1}$: trọng số hôm nay, lợi suất ngày mai.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(3)
dates = pd.bdate_range("2024-01-01", periods=300)
tickers = ["AAA", "BBB", "CCC", "DDD"]
long = pd.DataFrame(
    [(d, t, p) for t in tickers
     for d, p in zip(dates, 50 * np.exp(np.cumsum(rng.normal(0, 0.02, 300))))],
    columns=["date", "ticker", "close"],
)
close = long.pivot(index="date", columns="ticker", values="close")   # long -> wide

ret = close.pct_change()                       # R_t, known at the close of day t
fwd = ret.shift(-1)                            # R_{t+1}: label only, never an input
mom20 = close / close.shift(20) - 1            # 20-day momentum, uses data <= t
vol20 = ret.rolling(20, min_periods=15).std()  # 20-day volatility

signal = -(close / close.rolling(5).mean() - 1)           # 5-day reversal idea
honest_ic = signal.corrwith(fwd, axis=1).mean()
cheating_ic = signal.corrwith(ret, axis=1).mean()          # same-day return: look-ahead
print(round(honest_ic, 3), round(cheating_ic, 3))
print(close.tail(2).round(2))
```

Dòng `cheating_ic` cho thấy lỗi kinh điển: tương quan tín hiệu với lợi suất **cùng ngày** (vốn đã được dùng để tạo tín hiệu) cho ra con số lớn giả tạo.

## 5. Kết nối với BRAIN

| pandas | BRAIN |
| --- | --- |
| `close.shift(5)` | `ts_delay(close, 5)` |
| `close.rolling(20).mean()` | `ts_mean(close, 20)` |
| `ret.rolling(20).std()` | `ts_std_dev(returns, 20)` |
| `close / close.shift(20) - 1` | `close / ts_delay(close, 20) - 1` |

BRAIN tự lo phần căn thời gian qua cấu hình **Delay**: với delay 1, alpha tính từ dữ liệu ngày $t$ được giao dịch ngày $t+1$. Khi tự backtest bằng pandas, chính bạn phải làm đúng việc đó bằng `shift`.

```brain
-ts_mean(returns, 5) / ts_std_dev(returns, 20)
```

## 6. Bẫy thường gặp

- **`shift(-1)` trong đặc trưng**: lợi suất tương lai lọt vào đầu vào.
- **`rolling` không có `min_periods`**: những ngày đầu ra NaN hoặc ra số dựa trên quá ít dữ liệu.
- **`fillna(0)` bừa bãi**: lợi suất 0 khác với “không có dữ liệu”; NaN nên giữ là NaN hoặc lấp có chủ đích.
- **Index không phải ngày làm việc**: thiếu ngày khiến `shift(1)` nhảy qua cuối tuần không như bạn nghĩ; luôn kiểm tra index.

## 7. Kiểm tra nhanh

```quiz
? Muốn đánh giá tín hiệu ngày t bằng lợi suất ngày t+1, nhãn nên được tạo thế nào?
- `ret.shift(1)`
+ `ret.shift(-1)`
- `ret.rolling(1).mean()`
> shift(-1) đưa lợi suất ngày mai lên hàng hôm nay; chỉ dùng làm nhãn để đánh giá.

? `close.rolling(20).mean()` tại ngày t dùng những ngày nào?
+ Từ t−19 đến t
- Từ t−20 đến t−1
- Từ t đến t+19
> Cửa sổ trượt mặc định gồm hàng hiện tại và 19 hàng trước đó.

? Biểu thức BRAIN nào tương đương `ret.rolling(20).std()`?
- `ts_mean(returns, 20)`
+ `ts_std_dev(returns, 20)`
- `rank(returns)`
> ts_std_dev tính độ lệch chuẩn trượt theo thời gian cho từng cổ phiếu.
```

## 8. Đọc thêm

- [pandas DataFrame.rolling](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rolling.html).
- [Python for Data Analysis, 3E](https://wesmckinney.com/book/), chương 11 (time series).
- Bài sau: [1.4 Thao tác theo lát cắt ngang](#py-cross-section).
::: en
## 1. Core idea

pandas adds **labels** to NumPy arrays: dates as the index, tickers as columns. Thanks to labels, arithmetic between two tables aligns on the right date and ticker automatically, even when column order differs or a stock has gaps.

This lesson focuses on the single most important skill in alpha research: **aligning time**. Almost every "too good to be true" result comes from a `shift` in the wrong direction.

## 2. How it works

### Two layouts
- **Wide**: index = dates, columns = tickers. Convenient for BRAIN-style operations.
- **Long**: one row per (date, ticker, value). Convenient for ML and for data coming from databases.

Convert with `long.pivot(index="date", columns="ticker", values="close")` and `wide.stack()`.

### Three time tools
- `shift(k)`: move down $k$ rows. `x.shift(1)` puts **yesterday's** value on today's row.
- `rolling(d)`: a statistic over the latest $d$ rows (including the current one).
- `pct_change()`: simple return, the same as `x / x.shift(1) - 1`.

### The alignment rule
On row $t$: the **signal** uses only data $\le t$; the **evaluation label** is the $t\to t+1$ return, obtained with `returns.shift(-1)`.

## 3. Mathematics

Daily and forward returns:

$$R_{t}=\frac{P_t}{P_{t-1}}-1,\qquad R^{\text{fwd}}_{t}=R_{t+1}$$

A $d$-day moving average at $t$ uses days $t-d+1,\dots,t$:

$$\mathrm{MA}_d(x)_t=\frac{1}{d}\sum_{k=0}^{d-1}x_{t-k}$$

A valid signal $s_t$ is a function of $\{x_{t},x_{t-1},\dots\}$. The PnL of day $t+1$ is $\sum_i w_{i,t}R_{i,t+1}$: today's weights, tomorrow's returns.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(3)
dates = pd.bdate_range("2024-01-01", periods=300)
tickers = ["AAA", "BBB", "CCC", "DDD"]
long = pd.DataFrame(
    [(d, t, p) for t in tickers
     for d, p in zip(dates, 50 * np.exp(np.cumsum(rng.normal(0, 0.02, 300))))],
    columns=["date", "ticker", "close"],
)
close = long.pivot(index="date", columns="ticker", values="close")   # long -> wide

ret = close.pct_change()                       # R_t, known at the close of day t
fwd = ret.shift(-1)                            # R_{t+1}: label only, never an input
mom20 = close / close.shift(20) - 1            # 20-day momentum, uses data <= t
vol20 = ret.rolling(20, min_periods=15).std()  # 20-day volatility

signal = -(close / close.rolling(5).mean() - 1)           # 5-day reversal idea
honest_ic = signal.corrwith(fwd, axis=1).mean()
cheating_ic = signal.corrwith(ret, axis=1).mean()          # same-day return: look-ahead
print(round(honest_ic, 3), round(cheating_ic, 3))
print(close.tail(2).round(2))
```

The `cheating_ic` line shows the classic mistake: correlating a signal with the **same-day** return (which was used to build the signal) produces a large, fake number.

## 5. BRAIN connection

| pandas | BRAIN |
| --- | --- |
| `close.shift(5)` | `ts_delay(close, 5)` |
| `close.rolling(20).mean()` | `ts_mean(close, 20)` |
| `ret.rolling(20).std()` | `ts_std_dev(returns, 20)` |
| `close / close.shift(20) - 1` | `close / ts_delay(close, 20) - 1` |

BRAIN handles alignment through the **Delay** setting: with delay 1, an alpha computed from day-$t$ data trades on day $t+1$. In your own pandas backtests you must do exactly that with `shift`.

```brain
-ts_mean(returns, 5) / ts_std_dev(returns, 20)
```

## 6. Pitfalls

- **`shift(-1)` in a feature**: future returns leak into inputs.
- **`rolling` without `min_periods`**: early rows are NaN or based on too little data.
- **Blanket `fillna(0)`**: a zero return is not "no data"; keep NaN or fill deliberately.
- **Non-business-day index**: missing days make `shift(1)` jump in unexpected ways; always inspect the index.

## 7. Quick check

```quiz
? To evaluate a day-t signal with the day-t+1 return, how should the label be built?
- `ret.shift(1)`
+ `ret.shift(-1)`
- `ret.rolling(1).mean()`
> shift(-1) moves tomorrow's return onto today's row; use it only as an evaluation label.

? Which days does `close.rolling(20).mean()` use on day t?
+ t−19 through t
- t−20 through t−1
- t through t+19
> A default rolling window covers the current row and the 19 before it.

? Which BRAIN expression matches `ret.rolling(20).std()`?
- `ts_mean(returns, 20)`
+ `ts_std_dev(returns, 20)`
- `rank(returns)`
> ts_std_dev is the rolling standard deviation through time for each stock.
```

## 8. Further reading

- [pandas DataFrame.rolling](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rolling.html).
- [Python for Data Analysis, 3E](https://wesmckinney.com/book/), chapter 11 (time series).
- Next: [1.4 Cross-sectional operations](#py-cross-section).
