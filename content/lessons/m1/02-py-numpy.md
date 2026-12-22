---
id: py-numpy
module: m1
order: 2
minutes: 30
terms: numpy-array, broadcasting, vectorization, nan-value, z-score
vi.title: NumPy: axis, broadcasting và giá trị thiếu
en.title: NumPy: axis, broadcasting and missing values
vi.summary: Ba khái niệm NumPy dùng hằng ngày trong nghiên cứu alpha: chọn đúng trục, để broadcasting làm việc thay vòng lặp, và xử lý NaN không làm hỏng tín hiệu.
en.summary: The three NumPy ideas used daily in alpha research: picking the right axis, letting broadcasting replace loops, and handling NaN without breaking signals.
---
::: vi
## 1. Bản chất

NumPy cung cấp `ndarray`: mảng nhiều chiều, mọi phần tử cùng kiểu, nằm liền nhau trong bộ nhớ. Nhờ vậy phép toán trên cả mảng chạy bằng C, nhanh và gọn. Với dữ liệu cổ phiếu, mảng thường có `shape == (T, N)`: $T$ ngày, $N$ cổ phiếu.

Ba câu hỏi quyết định code đúng hay sai:
1. Tôi đang gộp theo **trục nào**?
2. Hai mảng khác kích thước **broadcast** với nhau ra sao?
3. **NaN** ở đâu và nó lan đi đâu?

## 2. Cách hoạt động

### Trục (axis)

- `X.mean(axis=0)`: gộp các **ngày**, ra một giá trị cho mỗi cổ phiếu (trung bình theo thời gian).
- `X.mean(axis=1)`: gộp các **cổ phiếu**, ra một giá trị cho mỗi ngày (trung bình theo lát cắt ngang).

Mẹo nhớ: trục nào được chỉ định thì trục đó **biến mất**.

### Broadcasting

Khi hai mảng khác kích thước, NumPy so từ chiều cuối lên: hai chiều khớp nếu bằng nhau hoặc một trong hai bằng 1. Chiều bằng 1 được “kéo dãn”. Vì vậy `(500, 1000) - (500, 1)` hợp lệ: mỗi ngày trừ đi giá trị riêng của ngày đó.

### NaN

NaN lan truyền: `1 + nan = nan`, `mean([1, nan]) = nan`. Dùng `np.nanmean`, `np.nanstd` để bỏ qua NaN. Trong pandas, phần lớn hàm mặc định bỏ qua NaN.

## 3. Toán

Trừ trung bình theo lát cắt ngang (trung hoà thị trường) cho mỗi ngày $t$:

$$\tilde{X}_{t,i}=X_{t,i}-\frac{1}{N_t}\sum_{j\in\mathcal{U}_t}X_{t,j}$$

trong đó $\mathcal{U}_t$ là tập cổ phiếu có dữ liệu ngày $t$ và $N_t$ là số lượng của chúng. Chuẩn hoá z theo ngày:

$$[[f-zscore]] z_{t,i}=\frac{X_{t,i}-\bar{X}_t}{s_t}$$

Sau phép biến đổi này, mỗi hàng có trung bình 0 và độ lệch chuẩn 1: các ngày biến động mạnh và ngày bình lặng được đưa về cùng thang đo.

## 4. Python

```python
import numpy as np

rng = np.random.default_rng(1)
X = rng.normal(size=(5, 4))            # 5 days x 4 stocks
X[2, 1] = np.nan                       # one missing value

print(X.shape, X.mean(axis=0).shape, X.mean(axis=1).shape)   # (5, 4) (4,) (5,)
print(np.isnan(X.mean(axis=1)))        # the NaN poisons day 2
day_mean = np.nanmean(X, axis=1, keepdims=True)              # shape (5, 1)
day_std = np.nanstd(X, axis=1, ddof=1, keepdims=True)

demeaned = X - day_mean                # broadcasting (5,4) - (5,1)
z = demeaned / day_std
print(np.round(np.nanmean(z, axis=1), 12))                   # ~0 every day
print(np.round(np.nanstd(z, axis=1, ddof=1), 12))            # 1 every day

clipped = np.clip(z, -2, 2)            # cap extreme values at +-2 standard deviations
mask = z > 1                           # boolean mask: unusually high stocks
print(mask.sum(axis=1))                # how many per day
```

## 5. Kết nối với BRAIN

Ba dòng NumPy trên tương ứng ba thao tác BRAIN làm sau mỗi biểu thức của bạn:

| NumPy | Ý nghĩa trên BRAIN |
| --- | --- |
| `X - nanmean(X, axis=1, keepdims=True)` | Neutralization = Market |
| `(X - mean) / std` theo hàng | toán tử `zscore(x)` |
| `np.clip(z, -2, 2)` | giống tinh thần của truncation (BRAIN cắt **trọng số**, không cắt tín hiệu) |

```brain
zscore(ts_delta(close, 5) / close)
```

Cổ phiếu có giá trị NaN trong ngày sẽ không được phân bổ vốn ngày đó. Vì vậy tín hiệu từ dữ liệu thưa (ví dụ dữ liệu quý) thường cần được lấp bằng giá trị gần nhất trước khi dùng.

## 6. Bẫy thường gặp

- **Nhầm trục**: `mean(axis=0)` khi muốn trung bình theo ngày làm lộ thông tin tương lai (trung bình toàn giai đoạn của cổ phiếu, gồm cả ngày sau).
- **Quên `keepdims=True`**: `(5,4) - (5,)` sẽ lỗi hoặc broadcast sai chiều.
- **So sánh số thực bằng `==`**: dùng `np.isclose`.
- **NaN âm thầm**: một NaN làm cả trung bình thành NaN; luôn kiểm tra `np.isnan(...).sum()`.
- **`ddof`**: `np.std` mặc định chia $n$; pandas `.std()` mặc định chia $n-1$.

## 7. Kiểm tra nhanh

```quiz
? Với X có shape (252, 3000) (ngày × cổ phiếu), `X.mean(axis=1)` có shape gì và nghĩa là gì?
- (3000,): trung bình mỗi cổ phiếu theo thời gian
+ (252,): trung bình của mọi cổ phiếu trong từng ngày
- (252, 3000): không đổi
> Trục được chỉ định biến mất; axis=1 là trục cổ phiếu, nên còn lại một giá trị mỗi ngày.

? Phép trừ nào broadcast hợp lệ để trừ trung bình từng ngày khỏi X có shape (252, 3000)?
+ X - X.mean(axis=1, keepdims=True)
- X - X.mean(axis=1)
- X - X.mean(axis=0, keepdims=True).T
> keepdims giữ shape (252, 1), khớp chiều đầu và được kéo dãn theo chiều cổ phiếu.

? Vì sao chuẩn hoá z theo **toàn bộ giai đoạn** (axis=0) trước khi backtest là nguy hiểm?
- Vì chậm
+ Vì trung bình và độ lệch chuẩn dùng dữ liệu tương lai, gây nhìn trước
- Vì NumPy không hỗ trợ
> Thống kê tính trên cả giai đoạn chứa thông tin của những ngày sau thời điểm ra quyết định.
```

## 8. Đọc thêm

- [NumPy: the absolute basics for beginners](https://numpy.org/doc/stable/user/absolute_beginners.html).
- [Python Data Science Handbook](https://jakevdp.github.io/PythonDataScienceHandbook/), chương 2 (broadcasting, masks).
- [QuantEcon Lectures](https://quantecon.org/lectures/): NumPy cho tính toán kinh tế–tài chính.
::: en
## 1. Core idea

NumPy provides the `ndarray`: a multi-dimensional, single-type array stored contiguously in memory. Whole-array operations therefore run in C, fast and concise. For stock data the array usually has `shape == (T, N)`: $T$ days, $N$ stocks.

Three questions decide whether your code is right:
1. Which **axis** am I reducing over?
2. How do two differently shaped arrays **broadcast**?
3. Where are the **NaNs**, and where do they spread?

## 2. How it works

### Axis

- `X.mean(axis=0)`: collapse the **days**, one value per stock (time-series mean).
- `X.mean(axis=1)`: collapse the **stocks**, one value per day (cross-sectional mean).

Rule of thumb: the axis you name is the one that **disappears**.

### Broadcasting

With different shapes, NumPy compares dimensions from the last one backwards: two match if they are equal or one of them is 1. Size-1 dimensions get stretched. So `(500, 1000) - (500, 1)` works: each day subtracts its own value.

### NaN

NaN propagates: `1 + nan = nan`, `mean([1, nan]) = nan`. Use `np.nanmean`, `np.nanstd` to skip them. In pandas most functions skip NaN by default.

## 3. Mathematics

Cross-sectional de-meaning (market neutralization) for each day $t$:

$$\tilde{X}_{t,i}=X_{t,i}-\frac{1}{N_t}\sum_{j\in\mathcal{U}_t}X_{t,j}$$

where $\mathcal{U}_t$ is the set of stocks with data on day $t$ and $N_t$ its size. Daily z-score:

$$[[f-zscore]] z_{t,i}=\frac{X_{t,i}-\bar{X}_t}{s_t}$$

After this transform every row has mean 0 and standard deviation 1: volatile and quiet days end up on the same scale.

## 4. Python

```python
import numpy as np

rng = np.random.default_rng(1)
X = rng.normal(size=(5, 4))            # 5 days x 4 stocks
X[2, 1] = np.nan                       # one missing value

print(X.shape, X.mean(axis=0).shape, X.mean(axis=1).shape)   # (5, 4) (4,) (5,)
print(np.isnan(X.mean(axis=1)))        # the NaN poisons day 2
day_mean = np.nanmean(X, axis=1, keepdims=True)              # shape (5, 1)
day_std = np.nanstd(X, axis=1, ddof=1, keepdims=True)

demeaned = X - day_mean                # broadcasting (5,4) - (5,1)
z = demeaned / day_std
print(np.round(np.nanmean(z, axis=1), 12))                   # ~0 every day
print(np.round(np.nanstd(z, axis=1, ddof=1), 12))            # 1 every day

clipped = np.clip(z, -2, 2)            # cap extreme values at +-2 standard deviations
mask = z > 1                           # boolean mask: unusually high stocks
print(mask.sum(axis=1))                # how many per day
```

## 5. BRAIN connection

Those NumPy lines mirror three things BRAIN does after your expression:

| NumPy | Meaning on BRAIN |
| --- | --- |
| `X - nanmean(X, axis=1, keepdims=True)` | Neutralization = Market |
| row-wise `(X - mean) / std` | the `zscore(x)` operator |
| `np.clip(z, -2, 2)` | the spirit of truncation (BRAIN caps **weights**, not the signal) |

```brain
zscore(ts_delta(close, 5) / close)
```

A stock with a NaN value on a day gets no capital that day. That is why signals from sparse data (e.g. quarterly data) usually need forward-filling before use.

## 6. Pitfalls

- **Wrong axis**: using `mean(axis=0)` when you wanted a daily mean leaks the future (each stock's full-period mean includes later days).
- **Forgetting `keepdims=True`**: `(5,4) - (5,)` errors or broadcasts along the wrong dimension.
- **Comparing floats with `==`**: use `np.isclose`.
- **Silent NaN**: one NaN turns a whole mean into NaN; check `np.isnan(...).sum()`.
- **`ddof`**: `np.std` divides by $n$ by default; pandas `.std()` divides by $n-1$.

## 7. Quick check

```quiz
? X has shape (252, 3000) (days × stocks). What is the shape and meaning of `X.mean(axis=1)`?
- (3000,): each stock's mean over time
+ (252,): the mean across all stocks on each day
- (252, 3000): unchanged
> The named axis disappears; axis=1 is the stock axis, leaving one value per day.

? Which subtraction correctly removes each day's mean from X with shape (252, 3000)?
+ X - X.mean(axis=1, keepdims=True)
- X - X.mean(axis=1)
- X - X.mean(axis=0, keepdims=True).T
> keepdims keeps shape (252, 1), which matches the first dimension and stretches across stocks.

? Why is z-scoring over the **whole period** (axis=0) before a backtest dangerous?
- It is slow
+ The mean and standard deviation use future data, creating look-ahead
- NumPy does not support it
> Full-period statistics contain information from days after the decision time.
```

## 8. Further reading

- [NumPy: the absolute basics for beginners](https://numpy.org/doc/stable/user/absolute_beginners.html).
- [Python Data Science Handbook](https://jakevdp.github.io/PythonDataScienceHandbook/), chapter 2 (broadcasting, masks).
- [QuantEcon Lectures](https://quantecon.org/lectures/): NumPy for economic and financial computing.
