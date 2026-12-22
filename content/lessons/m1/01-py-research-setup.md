---
id: py-research-setup
module: m1
order: 1
minutes: 25
terms: uv, jupyter-notebook, vectorization, panel-data, dataframe
vi.title: Phòng thí nghiệm nghiên cứu: uv, Jupyter và tư duy vector hoá
en.title: The research lab: uv, Jupyter and vectorized thinking
vi.summary: Dựng một môi trường Python tái lập được, tổ chức dự án nghiên cứu, và học cách nghĩ theo bảng ngày × cổ phiếu như BRAIN.
en.summary: Set up a reproducible Python environment, organize a research project, and learn to think in date × stock tables the way BRAIN does.
---
::: vi
## 1. Bản chất

Nghiên cứu alpha là một vòng lặp: **giả thuyết → dữ liệu → tín hiệu → đánh giá → sửa giả thuyết**. BRAIN là nơi kiểm chứng chuẩn hoá (dữ liệu sạch, mô phỏng thống nhất), còn Python là phòng thí nghiệm riêng của bạn: nơi hiểu dữ liệu, thử ý tưởng nhanh, và tự tính những thứ BRAIN không hiển thị (IC theo ngày, phân tích theo nhóm, mô hình ML).

Hai thói quen cần có ngay từ đầu:
1. **Tái lập được**: cùng code, cùng dữ liệu, cùng phiên bản thư viện thì ra cùng kết quả.
2. **Nghĩ theo bảng**: mọi thứ là ma trận ngày × cổ phiếu, không phải vòng lặp từng cổ phiếu.

## 2. Cách hoạt động

### Môi trường với uv

```bash
uv init alpha-lab && cd alpha-lab
uv add numpy pandas scipy scikit-learn statsmodels matplotlib jupyterlab
uv run jupyter lab
```

`uv` tạo `.venv` riêng cho dự án và ghi phiên bản chính xác vào `uv.lock`. Gửi dự án cho người khác, họ chạy `uv sync` là có đúng môi trường của bạn.

### Cấu trúc dự án gợi ý

| Thư mục | Nội dung |
| --- | --- |
| `data/raw/` | Dữ liệu gốc, không bao giờ sửa tay |
| `notebooks/` | Khám phá, biểu đồ, thử nhanh |
| `src/` | Hàm đã ổn định: tính lợi suất, IC, backtest |
| `tests/` | Kiểm tra hàm trong `src/` |
| `research-log.md` | Nhật ký: giả thuyết, biểu thức đã thử, kết quả |

Nhật ký nghiên cứu không phải hình thức: nó là cách duy nhất để biết bạn đã thử bao nhiêu biến thể, điều kiện cần để đánh giá trung thực (bài 8.3).

### Tư duy vector hoá

Dữ liệu cổ phiếu là một bảng: hàng là ngày, cột là mã. Một biểu thức như “lợi suất 5 ngày” là **một phép toán trên cả bảng**, không phải 3000 vòng lặp.

## 3. Toán

Gọi $P\in\R^{T\times N}$ là ma trận giá ($T$ ngày, $N$ cổ phiếu), $P_{t,i}$ là giá cổ phiếu $i$ ngày $t$. Lợi suất 5 ngày:

$$R^{(5)}_{t,i}=\frac{P_{t,i}}{P_{t-5,i}}-1$$

Đây là phép chia **từng phần tử** giữa $P$ và $P$ dịch xuống 5 hàng. Số phép tính là $T\times N$, nhưng chạy trong C nên nhanh hơn vòng lặp Python hàng trăm lần.

## 4. Python

```python
import time
import numpy as np
import pandas as pd

rng = np.random.default_rng(7)
dates = pd.bdate_range("2023-01-02", periods=500)
tickers = [f"T{i:04d}" for i in range(1000)]
log_ret = rng.normal(0, 0.02, size=(500, 1000))
prices = pd.DataFrame(100 * np.exp(np.cumsum(log_ret, axis=0)), index=dates, columns=tickers)

t0 = time.perf_counter()
loop = prices.copy() * np.nan
for col in prices.columns:                      # slow: Python loop over stocks
    for k in range(5, len(prices)):
        loop.iloc[k, loop.columns.get_loc(col)] = prices[col].iloc[k] / prices[col].iloc[k - 5] - 1
    if col == "T0019":
        break
t_loop = (time.perf_counter() - t0) * 50        # extrapolate 20 stocks -> 1000

t0 = time.perf_counter()
vec = prices / prices.shift(5) - 1              # fast: one vectorized expression
t_vec = time.perf_counter() - t0

print(f"loop ≈ {t_loop:.1f}s, vectorized = {t_vec * 1000:.1f}ms")
print(np.allclose(loop["T0000"].dropna(), vec["T0000"].dropna()))
```

## 5. Kết nối với BRAIN

Mỗi biểu thức BRAIN chính là một phép toán vector hoá trên bảng ngày × cổ phiếu. Bảng tra nhanh:

| pandas | BRAIN Fast Expression |
| --- | --- |
| `prices / prices.shift(5) - 1` | `close / ts_delay(close, 5) - 1` |
| `x.rolling(20).mean()` | `ts_mean(x, 20)` |
| `x.rank(axis=1, pct=True)` | `rank(x)` |
| `x.sub(x.mean(axis=1), axis=0)` | trung hoà Market |

```brain
rank(close / ts_delay(close, 5) - 1)
```

> [!tip]
> Khi đọc một biểu thức BRAIN, hãy tự hỏi: phần nào đi theo **cột** (thời gian của một cổ phiếu, các toán tử `ts_*`), phần nào đi theo **hàng** (so sánh giữa cổ phiếu trong một ngày, như `rank`)?

## 6. Bẫy thường gặp

- **Chạy ô notebook không theo thứ tự**: biến cũ còn trong bộ nhớ, kết quả không tái lập. Thường xuyên “Restart & Run All”.
- **Không cố định seed** khi mô phỏng: mỗi lần chạy ra một con số khác.
- **Sửa dữ liệu gốc**: luôn đọc từ `data/raw/`, ghi kết quả trung gian ra chỗ khác.
- **Không ghi nhật ký** số lần thử: về sau không thể đánh giá alpha có bị overfit hay không.

## 7. Kiểm tra nhanh

```quiz
? File nào giúp người khác tái tạo đúng phiên bản thư viện của dự án uv?
- requirements-old.txt
+ uv.lock
- .gitignore
> uv ghi phiên bản chính xác của mọi gói vào uv.lock; `uv sync` dựng lại đúng môi trường đó.

? Trong bảng ngày × cổ phiếu, `rank(x)` của BRAIN tương ứng thao tác nào của pandas?
- `x.rank(axis=0)`, xếp hạng theo thời gian
+ `x.rank(axis=1, pct=True)`, xếp hạng giữa các cổ phiếu trong cùng ngày
- `x.sort_values()`
> rank là toán tử theo lát cắt ngang: so sánh các cổ phiếu trong cùng một ngày, tức theo hàng.

? Vì sao nên giữ nhật ký nghiên cứu ghi mọi biến thể đã thử?
- Để nộp cho WorldQuant
+ Để biết số lần thử, điều kiện cần khi đánh giá overfitting và kiểm định bội
- Vì BRAIN bắt buộc
> Sharpe của biến thể tốt nhất trong 100 lần thử bị thổi phồng; muốn hiệu chỉnh phải biết đã thử bao nhiêu.
```

## 8. Đọc thêm

- [Python Tutorial](https://docs.python.org/3/tutorial/) nếu cần ôn cú pháp.
- [Python for Data Analysis, 3E](https://wesmckinney.com/book/), chương 4–5 (NumPy, pandas).
- [Python Data Science Handbook](https://jakevdp.github.io/PythonDataScienceHandbook/), chương 1–3.
::: en
## 1. Core idea

Alpha research is a loop: **hypothesis → data → signal → evaluation → revised hypothesis**. BRAIN is the standardized test bench (clean data, one simulator), while Python is your own lab: where you understand the data, try ideas quickly, and compute things BRAIN does not show (daily IC, quantile analysis, ML models).

Two habits from day one:
1. **Reproducible**: same code, same data, same library versions give the same result.
2. **Think in tables**: everything is a date × stock matrix, not a loop over stocks.

## 2. How it works

### Environment with uv

```bash
uv init alpha-lab && cd alpha-lab
uv add numpy pandas scipy scikit-learn statsmodels matplotlib jupyterlab
uv run jupyter lab
```

`uv` creates a project-local `.venv` and records exact versions in `uv.lock`. Share the project and `uv sync` rebuilds your environment exactly.

### Suggested project layout

| Folder | Contents |
| --- | --- |
| `data/raw/` | Original data, never edited by hand |
| `notebooks/` | Exploration, charts, quick tries |
| `src/` | Stable functions: returns, IC, backtest |
| `tests/` | Tests for `src/` |
| `research-log.md` | Log: hypotheses, expressions tried, results |

The research log is not paperwork: it is the only way to know how many variants you tried, which honest evaluation requires (lesson 8.3).

### Vectorized thinking

Stock data is a table: rows are dates, columns are tickers. An expression such as "5-day return" is **one operation on the whole table**, not 3000 loops.

## 3. Mathematics

Let $P\in\R^{T\times N}$ be the price matrix ($T$ days, $N$ stocks), with $P_{t,i}$ the price of stock $i$ on day $t$. The 5-day return:

$$R^{(5)}_{t,i}=\frac{P_{t,i}}{P_{t-5,i}}-1$$

It is an **element-wise** division between $P$ and $P$ shifted down 5 rows. That is $T\times N$ operations, but they run in C, hundreds of times faster than a Python loop.

## 4. Python

```python
import time
import numpy as np
import pandas as pd

rng = np.random.default_rng(7)
dates = pd.bdate_range("2023-01-02", periods=500)
tickers = [f"T{i:04d}" for i in range(1000)]
log_ret = rng.normal(0, 0.02, size=(500, 1000))
prices = pd.DataFrame(100 * np.exp(np.cumsum(log_ret, axis=0)), index=dates, columns=tickers)

t0 = time.perf_counter()
loop = prices.copy() * np.nan
for col in prices.columns:                      # slow: Python loop over stocks
    for k in range(5, len(prices)):
        loop.iloc[k, loop.columns.get_loc(col)] = prices[col].iloc[k] / prices[col].iloc[k - 5] - 1
    if col == "T0019":
        break
t_loop = (time.perf_counter() - t0) * 50        # extrapolate 20 stocks -> 1000

t0 = time.perf_counter()
vec = prices / prices.shift(5) - 1              # fast: one vectorized expression
t_vec = time.perf_counter() - t0

print(f"loop ≈ {t_loop:.1f}s, vectorized = {t_vec * 1000:.1f}ms")
print(np.allclose(loop["T0000"].dropna(), vec["T0000"].dropna()))
```

## 5. BRAIN connection

Every BRAIN expression is a vectorized operation on a date × stock table. Quick map:

| pandas | BRAIN Fast Expression |
| --- | --- |
| `prices / prices.shift(5) - 1` | `close / ts_delay(close, 5) - 1` |
| `x.rolling(20).mean()` | `ts_mean(x, 20)` |
| `x.rank(axis=1, pct=True)` | `rank(x)` |
| `x.sub(x.mean(axis=1), axis=0)` | Market neutralization |

```brain
rank(close / ts_delay(close, 5) - 1)
```

> [!tip]
> When you read a BRAIN expression, ask: which parts run down **columns** (one stock through time, the `ts_*` operators) and which run across **rows** (comparing stocks on one day, like `rank`)?

## 6. Pitfalls

- **Running notebook cells out of order**: stale variables make results irreproducible. "Restart & Run All" often.
- **No fixed seed** in simulations: every run prints a different number.
- **Editing raw data**: always read from `data/raw/` and write intermediates elsewhere.
- **Not logging trials**: later you cannot judge whether an alpha is overfit.

## 7. Quick check

```quiz
? Which file lets someone else rebuild the exact library versions of a uv project?
- requirements-old.txt
+ uv.lock
- .gitignore
> uv records the exact version of every package in uv.lock; `uv sync` rebuilds that environment.

? On a date × stock table, which pandas call matches BRAIN's `rank(x)`?
- `x.rank(axis=0)`, ranking through time
+ `x.rank(axis=1, pct=True)`, ranking across stocks on the same day
- `x.sort_values()`
> rank is cross-sectional: it compares stocks on the same day, i.e. along a row.

? Why keep a research log of every variant you try?
- To send it to WorldQuant
+ To know the number of trials, which you need to judge overfitting and multiple testing
- Because BRAIN requires it
> The best of 100 variants has an inflated Sharpe; correcting it requires knowing how many you tried.
```

## 8. Further reading

- [Python Tutorial](https://docs.python.org/3/tutorial/) for a syntax refresher.
- [Python for Data Analysis, 3E](https://wesmckinney.com/book/), chapters 4–5 (NumPy, pandas).
- [Python Data Science Handbook](https://jakevdp.github.io/PythonDataScienceHandbook/), chapters 1–3.
