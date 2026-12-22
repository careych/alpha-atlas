---
id: alpha-fast-expressions
module: m6
order: 3
minutes: 40
terms: fast-expression, operator, rank-operator, zscore-operator, scale-operator, ts-mean, ts-std-dev, ts-delta, ts-delay, ts-rank, ts-corr, ts-decay-linear, ts-zscore, group-neutralize, group-rank, trade-when, signed-power, data-field
vi.title: Fast Expression: các họ toán tử và cách viết biểu thức
en.title: Fast Expressions: operator families and how to write them
vi.summary: Bản đồ các toán tử theo họ (số học, lát cắt ngang, chuỗi thời gian, nhóm, điều kiện), cách đọc một biểu thức từ trong ra ngoài, và tương đương pandas của từng toán tử.
en.summary: A map of operators by family (arithmetic, cross-sectional, time-series, group, conditional), how to read an expression inside out, and the pandas equivalent of each.
---
::: vi
## 1. Bản chất

Fast Expression là ngôn ngữ để mô tả alpha bằng **trường dữ liệu** và **toán tử**. Mọi biểu thức được tính trên bảng ngày × cổ phiếu. Hiểu biểu thức nghĩa là trả lời được: mỗi toán tử đi theo **cột** (thời gian của một cổ phiếu) hay theo **hàng** (các cổ phiếu trong một ngày)?

> [!warn]
> Tên toán tử dưới đây theo 101 Formulaic Alphas, ghi chú cộng đồng và thư viện mô phỏng toán tử WorldQuant mã nguồn mở. Danh sách đầy đủ, tham số và giá trị mặc định chính xác nằm ở mục Operators trong BRAIN Learn.

## 2. Cách hoạt động: bản đồ toán tử

| Họ | Toán tử | Đi theo | pandas tương đương |
| --- | --- | --- | --- |
| Số học | `+ - * /`, `abs`, `log`, `sign`, `signed_power` | từng ô | phép toán phần tử |
| Lát cắt ngang | `rank`, `zscore`, `scale` | hàng | `rank(axis=1)`, chuẩn hoá theo hàng |
| Chuỗi thời gian | `ts_mean`, `ts_std_dev`, `ts_delta`, `ts_delay`, `ts_rank`, `ts_corr`, `ts_decay_linear`, `ts_zscore`, `ts_sum` | cột | `rolling`, `shift` |
| Nhóm | `group_neutralize`, `group_rank` | hàng, trong nhóm | `groupby(...).transform` |
| Điều kiện | `x ? y : z` (101 Alphas), `trade_when` | từng ô / thời gian | `np.where`, trạng thái giữ vị thế |

**Đọc từ trong ra ngoài.** Ví dụ:

```brain
group_neutralize(rank(ts_corr(rank(volume), rank(close), 10)), subindustry)
```

1. `rank(volume)`, `rank(close)`: xếp hạng theo hàng mỗi ngày.
2. `ts_corr(…, 10)`: với từng cổ phiếu, tương quan 10 ngày giữa hai chuỗi hạng đó.
3. `rank(…)`: xếp hạng lại theo hàng.
4. `group_neutralize(…, subindustry)`: trừ trung bình phân ngành.

## 3. Toán

Định nghĩa trong phụ lục 101 Formulaic Alphas (trích):
- `rank(x)` = cross-sectional rank; `delay(x, d)` = value of x d days ago;
- `delta(x, d)` = today’s value of x minus the value of x d days ago;
- `correlation(x, y, d)` = time-serial correlation of x and y for the past d days;
- `decay_linear(x, d)` = weighted moving average with linearly decaying weights d, d − 1, …, 1;
- `ts_{O}(x, d)` = operator O applied across the time-series for the past d days; non-integer d is converted to floor(d).

$$\mathrm{ts\_rank}(x,d)_t=\frac{\#\{k\in[0,d-1]: x_{t-k}\le x_t\}}{d},\qquad \mathrm{ts\_zscore}(x,d)_t=\frac{x_t-\mathrm{ts\_mean}(x,d)_t}{\mathrm{ts\_std\_dev}(x,d)_t}$$

## 4. Python

Một “phiên dịch” tối thiểu từ toán tử sang pandas, đủ để tự kiểm tra ý tưởng:

```python
import numpy as np
import pandas as pd

def rank(x):            return x.rank(axis=1, pct=True)
def zscore(x):          return x.sub(x.mean(axis=1), axis=0).div(x.std(axis=1), axis=0)
def ts_delay(x, d):     return x.shift(d)
def ts_delta(x, d):     return x - x.shift(d)
def ts_mean(x, d):      return x.rolling(d).mean()
def ts_std_dev(x, d):   return x.rolling(d).std()
def ts_zscore(x, d):    return (x - ts_mean(x, d)) / ts_std_dev(x, d)
def ts_rank(x, d):      return x.rolling(d).apply(lambda w: (w <= w[-1]).mean(), raw=True)
def ts_corr(x, y, d):   return x.rolling(d).corr(y)
def ts_decay_linear(x, d):
    w = np.arange(1, d + 1, dtype=float)
    return x.rolling(d).apply(lambda v: v @ w / w.sum(), raw=True)
def group_neutralize(x, groups):
    return x - x.T.groupby(groups).transform("mean").T

rng = np.random.default_rng(32)
T, N = 120, 40
idx = pd.bdate_range("2024-01-01", periods=T)
close = pd.DataFrame(20 * np.exp(np.cumsum(rng.normal(0, 0.02, (T, N)), axis=0)), index=idx)
volume = pd.DataFrame(rng.lognormal(12, 0.5, (T, N)), index=idx)
sub = pd.Series(rng.integers(0, 5, N))

alpha = group_neutralize(rank(ts_corr(rank(volume), rank(close), 10)), sub)   # the example expression
print(alpha.iloc[-1].round(3).head(6).to_dict())
print("ts_rank sanity:", ts_rank(pd.DataFrame({"a": [1.0, 3, 2, 5, 4]}), 3)["a"].tolist())
```

## 5. Kết nối với BRAIN

Ba mẫu biểu thức nên thuộc:

```brain
rank(-ts_delta(close, 5) / close)
```

```brain
rank(ts_mean(returns, 60)) - rank(ts_mean(returns, 5))
```

```brain
group_neutralize(-ts_corr(rank(volume), rank(close), 10), industry)
```

Đảo chiều ngắn hạn; momentum dài trừ đảo chiều ngắn; và tương quan khối lượng–giá (ý tưởng gần Alpha#6 và Alpha#3 trong 101 Formulaic Alphas: `-1 * correlation(open, volume, 10)`, `-1 * correlation(rank(open), rank(volume), 10)`).

## 6. Bẫy thường gặp

- Nhầm `rank` (theo hàng) với `ts_rank` (theo cột).
- Lồng quá nhiều toán tử: khó hiểu, dễ overfit, khó giải thích khi alpha hỏng.
- Chia cho đại lượng có thể bằng 0 (`high - low`, volatility).
- Dùng cửa sổ quá ngắn cho `ts_corr` (5 ngày): tương quan cực nhiễu.

## 7. Kiểm tra nhanh

```quiz
? `ts_rank(close, 20)` và `rank(close)` khác nhau thế nào?
+ ts_rank so giá hôm nay với 20 ngày qua của chính cổ phiếu; rank so giá giữa các cổ phiếu cùng ngày
- Giống nhau
- ts_rank là rank cộng dồn 20 ngày
> Toán tử ts_* đi theo thời gian của từng cổ phiếu; rank đi theo lát cắt ngang.

? Theo 101 Formulaic Alphas, `delta(x, d)` là gì?
- Phần trăm thay đổi của x trong d ngày
+ Giá trị hôm nay của x trừ giá trị d ngày trước
- Đạo hàm của x
> Đây là hiệu số, không phải tỷ lệ; muốn tỷ lệ thì chia thêm cho giá.

? Đọc biểu thức lồng nhau nên theo thứ tự nào?
+ Từ toán tử trong cùng ra ngoài
- Từ ngoài vào trong
- Từ trái sang phải
> Kết quả của toán tử trong là đầu vào của toán tử ngoài.
```

## 8. Đọc thêm

- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991), phụ lục A.1–A.2.
- [WorldQuant Introduction (ghi chú cộng đồng)](https://roger2389.github.io/WorldQuant-Introduction/): danh sách nhóm toán tử.
- [Qlib: loader.py](https://github.com/microsoft/qlib): bộ Alpha158 viết bằng biểu thức tương tự (tham khảo ý tưởng đặc trưng).
::: en
## 1. Core idea

Fast Expressions describe an alpha with **data fields** and **operators**. Every expression is evaluated on a date × stock table. Understanding one means answering: does each operator run down **columns** (one stock through time) or across **rows** (stocks on one day)?

> [!warn]
> Operator names here follow 101 Formulaic Alphas, community notes and an open-source WorldQuant-style operator library. The full list, arguments and exact defaults live in the Operators section of BRAIN Learn.

## 2. How it works: the operator map

| Family | Operators | Runs along | pandas equivalent |
| --- | --- | --- | --- |
| Arithmetic | `+ - * /`, `abs`, `log`, `sign`, `signed_power` | each cell | element-wise ops |
| Cross-sectional | `rank`, `zscore`, `scale` | rows | `rank(axis=1)`, row-wise scaling |
| Time-series | `ts_mean`, `ts_std_dev`, `ts_delta`, `ts_delay`, `ts_rank`, `ts_corr`, `ts_decay_linear`, `ts_zscore`, `ts_sum` | columns | `rolling`, `shift` |
| Group | `group_neutralize`, `group_rank` | rows, within groups | `groupby(...).transform` |
| Conditional | `x ? y : z` (101 Alphas), `trade_when` | cells / time | `np.where`, position-holding state |

**Read inside out.** Example:

```brain
group_neutralize(rank(ts_corr(rank(volume), rank(close), 10)), subindustry)
```

1. `rank(volume)`, `rank(close)`: rank across stocks each day.
2. `ts_corr(…, 10)`: for each stock, the 10-day correlation of those two rank series.
3. `rank(…)`: rank across stocks again.
4. `group_neutralize(…, subindustry)`: subtract the subindustry mean.

## 3. Mathematics

Definitions from the 101 Formulaic Alphas appendix (quoted):
- `rank(x)` = cross-sectional rank; `delay(x, d)` = value of x d days ago;
- `delta(x, d)` = today's value of x minus the value of x d days ago;
- `correlation(x, y, d)` = time-serial correlation of x and y for the past d days;
- `decay_linear(x, d)` = weighted moving average with linearly decaying weights d, d − 1, …, 1;
- `ts_{O}(x, d)` = operator O applied across the time-series for the past d days; non-integer d is converted to floor(d).

$$\mathrm{ts\_rank}(x,d)_t=\frac{\#\{k\in[0,d-1]: x_{t-k}\le x_t\}}{d},\qquad \mathrm{ts\_zscore}(x,d)_t=\frac{x_t-\mathrm{ts\_mean}(x,d)_t}{\mathrm{ts\_std\_dev}(x,d)_t}$$

## 4. Python

A minimal operator-to-pandas "translator", enough to check ideas yourself:

```python
import numpy as np
import pandas as pd

def rank(x):            return x.rank(axis=1, pct=True)
def zscore(x):          return x.sub(x.mean(axis=1), axis=0).div(x.std(axis=1), axis=0)
def ts_delay(x, d):     return x.shift(d)
def ts_delta(x, d):     return x - x.shift(d)
def ts_mean(x, d):      return x.rolling(d).mean()
def ts_std_dev(x, d):   return x.rolling(d).std()
def ts_zscore(x, d):    return (x - ts_mean(x, d)) / ts_std_dev(x, d)
def ts_rank(x, d):      return x.rolling(d).apply(lambda w: (w <= w[-1]).mean(), raw=True)
def ts_corr(x, y, d):   return x.rolling(d).corr(y)
def ts_decay_linear(x, d):
    w = np.arange(1, d + 1, dtype=float)
    return x.rolling(d).apply(lambda v: v @ w / w.sum(), raw=True)
def group_neutralize(x, groups):
    return x - x.T.groupby(groups).transform("mean").T

rng = np.random.default_rng(32)
T, N = 120, 40
idx = pd.bdate_range("2024-01-01", periods=T)
close = pd.DataFrame(20 * np.exp(np.cumsum(rng.normal(0, 0.02, (T, N)), axis=0)), index=idx)
volume = pd.DataFrame(rng.lognormal(12, 0.5, (T, N)), index=idx)
sub = pd.Series(rng.integers(0, 5, N))

alpha = group_neutralize(rank(ts_corr(rank(volume), rank(close), 10)), sub)   # the example expression
print(alpha.iloc[-1].round(3).head(6).to_dict())
print("ts_rank sanity:", ts_rank(pd.DataFrame({"a": [1.0, 3, 2, 5, 4]}), 3)["a"].tolist())
```

## 5. BRAIN connection

Three patterns worth knowing by heart:

```brain
rank(-ts_delta(close, 5) / close)
```

```brain
rank(ts_mean(returns, 60)) - rank(ts_mean(returns, 5))
```

```brain
group_neutralize(-ts_corr(rank(volume), rank(close), 10), industry)
```

Short-term reversal; long momentum minus short reversal; and volume–price correlation (close to Alpha#6 and Alpha#3 of 101 Formulaic Alphas: `-1 * correlation(open, volume, 10)`, `-1 * correlation(rank(open), rank(volume), 10)`).

## 6. Pitfalls

- Confusing `rank` (rows) with `ts_rank` (columns).
- Nesting too many operators: hard to read, easy to overfit, hard to diagnose when it breaks.
- Dividing by quantities that can be 0 (`high - low`, volatility).
- Windows too short for `ts_corr` (5 days): extremely noisy correlations.

## 7. Quick check

```quiz
? How do `ts_rank(close, 20)` and `rank(close)` differ?
+ ts_rank compares today's price with the stock's own last 20 days; rank compares prices across stocks on the same day
- They are the same
- ts_rank is a 20-day cumulative rank
> ts_* operators run through each stock's time series; rank runs across the cross-section.

? Per 101 Formulaic Alphas, what is `delta(x, d)`?
- The percentage change of x over d days
+ Today's value of x minus the value d days ago
- The derivative of x
> It is a difference, not a ratio; divide by price for a percentage.

? In what order should you read a nested expression?
+ From the innermost operator outward
- From the outside in
- Left to right
> Each inner result feeds the next operator out.
```

## 8. Further reading

- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991), Appendix A.1–A.2.
- [WorldQuant Introduction (community notes)](https://roger2389.github.io/WorldQuant-Introduction/): operator groups.
- [Qlib: loader.py](https://github.com/microsoft/qlib): the Alpha158 features written as similar expressions (for feature ideas).
