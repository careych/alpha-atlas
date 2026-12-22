---
id: aml-feature-engineering
module: m7
order: 1
minutes: 35
terms: feature-engineering, feature, label, z-score, rank-operator, data-leakage
vi.title: Kỹ thuật đặc trưng cho dữ liệu cổ phiếu
en.title: Feature engineering for equity data
vi.summary: Biến dữ liệu thô thành đặc trưng so sánh được giữa cổ phiếu và ổn định theo thời gian; chọn nhãn phù hợp; và cách bộ đặc trưng Alpha158 của Qlib làm điều đó.
en.summary: Turn raw data into features comparable across stocks and stable over time; choose a suitable label; and see how Qlib's Alpha158 feature set does it.
---
::: vi
## 1. Bản chất

Với dữ liệu cổ phiếu, mô hình hiếm khi là nút thắt; **đặc trưng** mới là. Một đặc trưng tốt có ba tính chất: **so sánh được** giữa cổ phiếu (không phụ thuộc giá hay quy mô), **ổn định** theo thời gian (dừng), và **có ý nghĩa** (gắn với một giả thuyết). Mỗi biểu thức BRAIN chính là một đặc trưng được kỹ sư hoá cẩn thận.

## 2. Cách hoạt động

Ba lớp biến đổi:

1. **Tỷ lệ hoá**: giá → lợi suất; khối lượng → khối lượng/ADV; chênh lệch giá → chia cho giá.
2. **Chuẩn hoá theo thời gian** của chính cổ phiếu: `ts_zscore`, `ts_rank` (“bất thường so với chính nó”).
3. **Chuẩn hoá theo lát cắt ngang** mỗi ngày: `rank`, `zscore`, trung hoà ngành.

**Nhãn** cũng cần kỹ sư hoá: lợi suất tương lai đã trừ trung bình ngày, hoặc hạng của nó, giúp mô hình học chênh lệch giữa cổ phiếu thay vì hướng thị trường.

Qlib (Microsoft) định nghĩa bộ đặc trưng Alpha158 bằng các biểu thức tương tự BRAIN trong `qlib/contrib/data/loader.py`: tỷ lệ giá so với giá đóng cửa, trung bình trượt, độ lệch chuẩn, tương quan giá–khối lượng trên nhiều cửa sổ. Đọc file đó là cách tốt để học cách nghĩ về đặc trưng.

## 3. Toán

Với đặc trưng thô $x_{i,t}$, pipeline điển hình:

$$f_{i,t}=\rank_i\Big(\frac{x_{i,t}-\mathrm{ts\_mean}(x_i,d)_t}{\mathrm{ts\_std\_dev}(x_i,d)_t}\Big)-\tfrac12$$

Nhãn trung tính thị trường: $y_{i,t}=\rank_i(r_{i,t+1})-\tfrac12$ hoặc $y_{i,t}=r_{i,t+1}-\bar r_{t+1}$.

Một đặc trưng có giá trị khi IC theo ngày của nó với nhãn có trung bình khác 0 **ổn định**, và khi nó mang thông tin mới so với đặc trưng đã có (tương quan thấp với chúng).

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(35)
T, N = 400, 300
dates = pd.bdate_range("2023-01-02", periods=T)
price_level = np.exp(rng.normal(3, 1, N))                                   # stocks at very different prices
close = pd.DataFrame(price_level * np.exp(np.cumsum(rng.normal(0, 0.02, (T, N)), axis=0)), index=dates)
ret = close.pct_change()
fwd = ret.shift(-1)

def rank(x): return x.rank(axis=1, pct=True) - 0.5
def ic(f): return f.corrwith(fwd, axis=1).mean()

features = {
    "raw 5d change (price units)": close - close.shift(5),               # NOT comparable across stocks
    "5d return": close / close.shift(5) - 1,
    "ranked 5d return": rank(close / close.shift(5) - 1),
    "ts_zscore of price, 20d": (close - close.rolling(20).mean()) / close.rolling(20).std(),
}
size_link = {k: round(v.iloc[-1].abs().corr(pd.Series(np.log(price_level))), 3) for k, v in features.items()}
for k, v in features.items():
    print(f"{k:28s} corr(|feature|, log price)={size_link[k]:6.3f}   mean IC={ic(v):.4f}")
```

Độ lớn của đặc trưng “thay đổi giá 5 ngày tính bằng đơn vị giá” tương quan mạnh với mức giá (cổ phiếu giá cao luôn có thay đổi tuyệt đối lớn); các phiên bản tỷ lệ hoá và xếp hạng không còn phụ thuộc mức giá. Dữ liệu ở đây là ngẫu nhiên nên IC quanh 0 với mọi đặc trưng.

## 5. Kết nối với BRAIN

Mẫu ba lớp trên dịch trực tiếp sang BRAIN:

```brain
rank(ts_zscore(volume / adv20, 60))
```

1. Tỷ lệ hoá: `volume / adv20`.
2. So với chính nó: `ts_zscore(…, 60)`.
3. So giữa cổ phiếu: `rank(…)`.

## 6. Bẫy thường gặp

- Đặc trưng theo đơn vị giá hoặc quy mô (chênh lệch giá tuyệt đối, khối lượng thô).
- Chuẩn hoá bằng thống kê toàn giai đoạn: nhìn trước tương lai.
- Hàng trăm đặc trưng gần giống nhau: mô hình overfit, đặc trưng quan trọng bị chia nhỏ.
- Nhãn thô (không trừ trung bình ngày): mô hình học hướng thị trường.

## 7. Kiểm tra nhanh

```quiz
? Vì sao `close - ts_delay(close, 5)` là đặc trưng kém để so sánh giữa cổ phiếu?
+ Nó tính bằng đơn vị giá, nên cổ phiếu giá cao luôn có giá trị tuyệt đối lớn
- Vì nó nhìn trước tương lai
- Vì ts_delay không tồn tại
> Chia cho giá (lợi suất) mới so sánh được giữa cổ phiếu giá 10 và giá 500.

? Nhãn nào giúp mô hình học chênh lệch giữa cổ phiếu thay vì hướng thị trường?
- Lợi suất thô ngày mai
+ Hạng của lợi suất ngày mai trong ngày (hoặc lợi suất trừ trung bình ngày)
- Lợi suất của chỉ số
> Nhãn tương đối loại bỏ phần chung của thị trường.

? Trong `rank(ts_zscore(volume / adv20, 60))`, toán tử nào so sánh giữa các cổ phiếu?
+ rank
- ts_zscore
- phép chia
> rank đi theo lát cắt ngang; ts_zscore đi theo thời gian của từng cổ phiếu.
```

## 8. Đọc thêm

- [Qlib documentation](https://qlib.readthedocs.io/en/latest/) và [microsoft/qlib](https://github.com/microsoft/qlib) (`qlib/contrib/data/loader.py`).
- [machine-learning-for-trading](https://github.com/stefan-jansen/machine-learning-for-trading): chương về alpha factor engineering.
::: en
## 1. Core idea

With equity data the model is rarely the bottleneck; **features** are. A good feature has three properties: **comparable** across stocks (independent of price level or size), **stable** over time (stationary), and **meaningful** (tied to a hypothesis). Every BRAIN expression is a carefully engineered feature.

## 2. How it works

Three layers of transformation:

1. **Ratio-ize**: price → return; volume → volume/ADV; price differences → divided by price.
2. **Normalize over the stock's own history**: `ts_zscore`, `ts_rank` ("unusual for this stock").
3. **Normalize across stocks** each day: `rank`, `zscore`, industry neutralization.

The **label** needs engineering too: forward returns minus the daily mean, or their rank, make the model learn differences between stocks instead of market direction.

Microsoft's Qlib defines its Alpha158 feature set with BRAIN-like expressions in `qlib/contrib/data/loader.py`: price ratios to the close, rolling means, standard deviations, price–volume correlations over several windows. Reading that file is a great way to learn feature thinking.

## 3. Mathematics

For a raw feature $x_{i,t}$, a typical pipeline:

$$f_{i,t}=\rank_i\Big(\frac{x_{i,t}-\mathrm{ts\_mean}(x_i,d)_t}{\mathrm{ts\_std\_dev}(x_i,d)_t}\Big)-\tfrac12$$

A market-neutral label: $y_{i,t}=\rank_i(r_{i,t+1})-\tfrac12$ or $y_{i,t}=r_{i,t+1}-\bar r_{t+1}$.

A feature is valuable when its daily IC with the label has a **stable** non-zero mean, and when it adds information beyond existing features (low correlation with them).

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(35)
T, N = 400, 300
dates = pd.bdate_range("2023-01-02", periods=T)
price_level = np.exp(rng.normal(3, 1, N))                                   # stocks at very different prices
close = pd.DataFrame(price_level * np.exp(np.cumsum(rng.normal(0, 0.02, (T, N)), axis=0)), index=dates)
ret = close.pct_change()
fwd = ret.shift(-1)

def rank(x): return x.rank(axis=1, pct=True) - 0.5
def ic(f): return f.corrwith(fwd, axis=1).mean()

features = {
    "raw 5d change (price units)": close - close.shift(5),               # NOT comparable across stocks
    "5d return": close / close.shift(5) - 1,
    "ranked 5d return": rank(close / close.shift(5) - 1),
    "ts_zscore of price, 20d": (close - close.rolling(20).mean()) / close.rolling(20).std(),
}
size_link = {k: round(v.iloc[-1].abs().corr(pd.Series(np.log(price_level))), 3) for k, v in features.items()}
for k, v in features.items():
    print(f"{k:28s} corr(|feature|, log price)={size_link[k]:6.3f}   mean IC={ic(v):.4f}")
```

The size of the "5-day change in price units" feature correlates strongly with the price level (expensive stocks always move more in dollars); the ratio and ranked versions no longer depend on price level. The data is random, so every feature's IC is near 0.

## 5. BRAIN connection

The three-layer pattern translates directly:

```brain
rank(ts_zscore(volume / adv20, 60))
```

1. Ratio-ize: `volume / adv20`.
2. Versus its own history: `ts_zscore(…, 60)`.
3. Across stocks: `rank(…)`.

## 6. Pitfalls

- Features in price or size units (absolute price changes, raw volume).
- Normalizing with full-period statistics: look-ahead.
- Hundreds of near-duplicate features: the model overfits and real importance gets split.
- Raw labels (not de-meaned per day): the model learns the market's direction.

## 7. Quick check

```quiz
? Why is `close - ts_delay(close, 5)` a poor feature for comparing stocks?
+ It is in price units, so expensive stocks always have large absolute values
- It looks into the future
- ts_delay does not exist
> Dividing by price (a return) makes a 10-dollar and a 500-dollar stock comparable.

? Which label makes a model learn differences between stocks rather than market direction?
- Tomorrow's raw return
+ The rank of tomorrow's return within the day (or the return minus the daily mean)
- The index return
> A relative label removes the market's common component.

? In `rank(ts_zscore(volume / adv20, 60))`, which operator compares stocks with each other?
+ rank
- ts_zscore
- the division
> rank runs across the cross-section; ts_zscore runs through each stock's history.
```

## 8. Further reading

- [Qlib documentation](https://qlib.readthedocs.io/en/latest/) and [microsoft/qlib](https://github.com/microsoft/qlib) (`qlib/contrib/data/loader.py`).
- [machine-learning-for-trading](https://github.com/stefan-jansen/machine-learning-for-trading): the alpha factor engineering chapters.
