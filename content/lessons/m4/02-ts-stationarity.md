---
id: ts-stationarity
module: m4
order: 2
minutes: 30
terms: stationarity, random-walk, adf-test, mean-reversion
labs: stationarity
vi.title: Tính dừng, bước ngẫu nhiên và kiểm định ADF
en.title: Stationarity, random walks and the ADF test
vi.summary: Vì sao giá không dừng còn lợi suất gần dừng, cách kiểm tra bằng ADF, và vì sao alpha nên dựa trên đại lượng dừng.
en.summary: Why prices are non-stationary while returns are roughly stationary, how to test with ADF, and why alphas should rest on stationary quantities.
---
::: vi
## 1. Bản chất

Một chuỗi **dừng** có trung bình, phương sai và cấu trúc tự tương quan không đổi theo thời gian. Quá khứ của nó vì vậy là hướng dẫn đáng tin cho tương lai. Một chuỗi **không dừng** (ví dụ giá) trôi tự do: trung bình 2015 không nói gì về 2025.

Thống kê trên chuỗi không dừng dễ cho kết quả giả: hai bước ngẫu nhiên độc lập thường có tương quan mẫu rất lớn (spurious regression). Vì vậy alpha nên dựa trên các đại lượng dừng: lợi suất, chênh lệch, tỷ lệ, hạng, z-score.

## 2. Cách hoạt động

Kéo $\phi$ từ 0,5 lên 1 và quan sát:

```lab
stationarity
```

- $\phi<1$: chuỗi bị kéo về 0, tự tương quan giảm nhanh theo độ trễ.
- $\phi=1$: bước ngẫu nhiên; tự tương quan mẫu giảm rất chậm; chuỗi đi xa không quay lại.

Kiểm định **ADF** có giả thuyết không “chuỗi có nghiệm đơn vị” (không dừng). p-value nhỏ thì bác bỏ, coi chuỗi là dừng.

## 3. Toán

AR(1) và bước ngẫu nhiên:

$$[[f-ar1]] x_t=\phi\,x_{t-1}+\varepsilon_t,\qquad \phi=1\Rightarrow x_t=x_0+\sum_{s\le t}\varepsilon_s$$

Với $|\phi|<1$: $\Var(x_t)=\sigma^2/(1-\phi^2)$ không đổi. Với $\phi=1$: $\Var(x_t)=t\sigma^2$ tăng mãi.

Dạng hồi quy của ADF: $\Delta x_t=\alpha+\gamma x_{t-1}+\sum_{k}\delta_k\Delta x_{t-k}+\varepsilon_t$, kiểm định $H_0:\gamma=0$ (nghiệm đơn vị) với phân phối Dickey–Fuller, không phải phân phối t thông thường.

## 4. Python

```python
import warnings
import numpy as np
from statsmodels.tsa.stattools import adfuller

warnings.simplefilter("ignore", FutureWarning)   # newer statsmodels warns about the return type

rng = np.random.default_rng(21)
T = 1000
eps = rng.normal(size=T)
walk = np.cumsum(eps)                      # phi = 1
ar = np.zeros(T)
for t in range(1, T):
    ar[t] = 0.9 * ar[t - 1] + eps[t]       # phi = 0.9

for name, x in [("random walk", walk), ("AR(1) 0.9", ar), ("diff of walk", np.diff(walk))]:
    stat, pval = adfuller(x)[:2]
    print(f"{name:13s} ADF stat={stat:7.2f}  p-value={pval:.4f}")

# spurious correlation between two INDEPENDENT random walks
corrs = [np.corrcoef(np.cumsum(rng.normal(size=T)), np.cumsum(rng.normal(size=T)))[0, 1] for _ in range(200)]
print("share of |corr| > 0.5 between independent walks:", np.mean(np.abs(corrs) > 0.5))
```

## 5. Kết nối với BRAIN

- `close` thô không dừng; `close / ts_mean(close, 20) - 1` (giá so với trung bình 20 ngày) gần dừng và là nền của nhiều alpha đảo chiều.
- Trong pairs trading, ta tìm cặp mà **chênh lệch** dừng (đồng liên kết) dù từng giá không dừng.
- `ts_zscore(x, d)` biến một chuỗi trôi chậm thành độ lệch so với lịch sử gần đây, gần dừng hơn.

```brain
rank(-(close / ts_mean(close, 20) - 1))
```

## 6. Bẫy thường gặp

- Hồi quy giá lên giá: $R^2$ cao giả tạo.
- Chuẩn hoá z trên toàn giai đoạn cho chuỗi không dừng: vừa vô nghĩa vừa nhìn trước tương lai.
- Coi ADF là chân lý: kiểm định yếu với mẫu ngắn; $\phi=0{,}98$ thường không bác bỏ được nghiệm đơn vị.
- Quên rằng “dừng” có thể chỉ đúng trong một giai đoạn (đổi chế độ thị trường).

## 7. Kiểm tra nhanh

```quiz
? Với AR(1), giá trị φ nào cho chuỗi không dừng?
- φ = 0,5
- φ = 0,9
+ φ = 1
> φ = 1 là bước ngẫu nhiên: phương sai tăng tuyến tính theo thời gian.

? ADF cho p-value 0,003. Kết luận?
+ Bác bỏ nghiệm đơn vị, coi chuỗi là dừng
- Chuỗi chắc chắn là bước ngẫu nhiên
- Chuỗi có xu hướng tăng
> H0 của ADF là có nghiệm đơn vị; p nhỏ là bằng chứng chống lại H0.

? Biểu thức nào gần dừng hơn?
- `close`
+ `close / ts_mean(close, 20) - 1`
- `ts_sum(close, 250)`
> Tỷ lệ giá so với trung bình gần đây dao động quanh 0, còn mức giá thì trôi.
```

## 8. Đọc thêm

- [Forecasting: Principles and Practice](https://otexts.com/fpp3/), chương “Stationarity and differencing”.
- [statsmodels adfuller](https://www.statsmodels.org/stable/generated/statsmodels.tsa.stattools.adfuller.html).
- [Wikipedia: Stationary process](https://en.wikipedia.org/wiki/Stationary_process).
::: en
## 1. Core idea

A **stationary** series has a mean, variance and autocorrelation structure that do not change over time, so its past is a reliable guide to its future. A **non-stationary** series (like a price) wanders freely: the 2015 average says nothing about 2025.

Statistics on non-stationary series mislead: two independent random walks often show a large sample correlation (spurious regression). So alphas should rest on stationary quantities: returns, spreads, ratios, ranks, z-scores.

## 2. How it works

Drag $\phi$ from 0.5 to 1 and watch:

```lab
stationarity
```

- $\phi<1$: the series is pulled back to 0; autocorrelation fades quickly with lag.
- $\phi=1$: a random walk; sample autocorrelation decays very slowly; the series wanders off.

The **ADF** test has the null "the series has a unit root" (non-stationary). A small p-value rejects it, so the series is treated as stationary.

## 3. Mathematics

AR(1) and the random walk:

$$[[f-ar1]] x_t=\phi\,x_{t-1}+\varepsilon_t,\qquad \phi=1\Rightarrow x_t=x_0+\sum_{s\le t}\varepsilon_s$$

With $|\phi|<1$: $\Var(x_t)=\sigma^2/(1-\phi^2)$ is constant. With $\phi=1$: $\Var(x_t)=t\sigma^2$ grows forever.

ADF's regression: $\Delta x_t=\alpha+\gamma x_{t-1}+\sum_{k}\delta_k\Delta x_{t-k}+\varepsilon_t$, testing $H_0:\gamma=0$ (unit root) against the Dickey–Fuller distribution, not the ordinary t.

## 4. Python

```python
import warnings
import numpy as np
from statsmodels.tsa.stattools import adfuller

warnings.simplefilter("ignore", FutureWarning)   # newer statsmodels warns about the return type

rng = np.random.default_rng(21)
T = 1000
eps = rng.normal(size=T)
walk = np.cumsum(eps)                      # phi = 1
ar = np.zeros(T)
for t in range(1, T):
    ar[t] = 0.9 * ar[t - 1] + eps[t]       # phi = 0.9

for name, x in [("random walk", walk), ("AR(1) 0.9", ar), ("diff of walk", np.diff(walk))]:
    stat, pval = adfuller(x)[:2]
    print(f"{name:13s} ADF stat={stat:7.2f}  p-value={pval:.4f}")

# spurious correlation between two INDEPENDENT random walks
corrs = [np.corrcoef(np.cumsum(rng.normal(size=T)), np.cumsum(rng.normal(size=T)))[0, 1] for _ in range(200)]
print("share of |corr| > 0.5 between independent walks:", np.mean(np.abs(corrs) > 0.5))
```

## 5. BRAIN connection

- Raw `close` is non-stationary; `close / ts_mean(close, 20) - 1` (price versus its 20-day average) is roughly stationary and underlies many reversal alphas.
- Pairs trading looks for pairs whose **spread** is stationary (cointegrated) even though each price is not.
- `ts_zscore(x, d)` turns a slowly drifting series into a deviation from recent history, closer to stationary.

```brain
rank(-(close / ts_mean(close, 20) - 1))
```

## 6. Pitfalls

- Regressing price on price: a fake high $R^2$.
- Full-period z-scoring of a non-stationary series: meaningless and look-ahead.
- Treating ADF as gospel: it is weak on short samples; $\phi=0.98$ often fails to reject a unit root.
- Forgetting stationarity may hold only within a regime.

## 7. Quick check

```quiz
? Which φ makes an AR(1) non-stationary?
- φ = 0.5
- φ = 0.9
+ φ = 1
> φ = 1 is a random walk: variance grows linearly with time.

? ADF returns a p-value of 0.003. Conclusion?
+ Reject the unit root; treat the series as stationary
- The series is surely a random walk
- The series trends upward
> ADF's null is a unit root; a small p is evidence against it.

? Which expression is closer to stationary?
- `close`
+ `close / ts_mean(close, 20) - 1`
- `ts_sum(close, 250)`
> Price relative to its recent average oscillates around 0, while the price level drifts.
```

## 8. Further reading

- [Forecasting: Principles and Practice](https://otexts.com/fpp3/), "Stationarity and differencing".
- [statsmodels adfuller](https://www.statsmodels.org/stable/generated/statsmodels.tsa.stattools.adfuller.html).
- [Wikipedia: Stationary process](https://en.wikipedia.org/wiki/Stationary_process).
