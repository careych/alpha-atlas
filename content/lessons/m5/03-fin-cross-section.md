---
id: fin-cross-section
module: m5
order: 3
minutes: 30
terms: cross-section, winsorization, z-score, rank-operator, outlier, quantile-analysis
vi.title: Thống kê theo lát cắt ngang: phân phối, ngoại lai, rank hay z-score
en.title: Cross-sectional statistics: distributions, outliers, rank or z-score
vi.summary: Mỗi ngày dữ liệu của mọi cổ phiếu tạo thành một phân phối lệch và đuôi dày; chọn cách chuẩn hoá (rank, z-score, winsorize) quyết định alpha ổn định hay không.
en.summary: Each day all stocks form a skewed, fat-tailed distribution; choosing how to normalize (rank, z-score, winsorize) decides whether an alpha is stable.
---
::: vi
## 1. Bản chất

Một tín hiệu thô (ví dụ tăng trưởng doanh thu) có phân phối theo lát cắt ngang thường **lệch** và có **ngoại lai**: vài công ty tăng 500% vì nền thấp, vài công ty dữ liệu lỗi. Nếu đưa thẳng vào trọng số, vài cổ phiếu đó chiếm phần lớn vốn và rủi ro. Chuẩn hoá theo lát cắt ngang là bước bắt buộc giữa “dữ liệu” và “alpha”.

## 2. Cách hoạt động

| Cách | Làm gì | Ưu | Nhược |
| --- | --- | --- | --- |
| z-score | trừ trung bình, chia độ lệch chuẩn ngày | giữ khoảng cách | nhạy ngoại lai |
| winsorize rồi z-score | cắt ở phân vị 1%/99% rồi chuẩn hoá | cân bằng | phải chọn ngưỡng |
| rank | thứ hạng phần trăm | bền nhất, phân phối đều | mất thông tin độ lớn |
| rank rồi chuyển sang chuẩn | $\Phi^{-1}(\text{rank})$ | bền + đuôi mềm | phức tạp hơn |

**Phân tích theo nhóm phân vị**: chia cổ phiếu thành 5 nhóm theo tín hiệu, so lợi suất tương lai trung bình từng nhóm. Alpha tốt có lợi suất tăng **đơn điệu** từ nhóm 1 đến nhóm 5.

## 3. Toán

Winsorize ở mức $p$: $x^{w}_i=\min\big(\max(x_i,\,q_p),\,q_{1-p}\big)$ với $q_p$ là phân vị $p$ của ngày đó.

z-score bền (robust) dùng trung vị và MAD:

$$z^{\text{rob}}_i=\frac{x_i-\operatorname{median}(x)}{1.4826\cdot\operatorname{median}\big(|x-\operatorname{median}(x)|\big)}$$

Hệ số 1,4826 làm MAD bằng độ lệch chuẩn khi dữ liệu chuẩn.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(27)
T, N = 500, 800
truth = rng.normal(size=(T, N))
raw = truth + rng.standard_t(2, size=(T, N)) * 0.5          # fat-tailed measurement noise
fwd = 0.04 * truth + rng.normal(size=(T, N))
raw, fwd = pd.DataFrame(raw), pd.DataFrame(fwd)

def zscore(x):
    return x.sub(x.mean(axis=1), axis=0).div(x.std(axis=1), axis=0)

def winsor(x, p=0.01):
    lo, hi = x.quantile(p, axis=1), x.quantile(1 - p, axis=1)
    return x.clip(lo, hi, axis=0)

def ic(sig):
    return sig.corrwith(fwd, axis=1)

for name, sig in [("z-score", zscore(raw)), ("winsor+z", zscore(winsor(raw))), ("rank", raw.rank(axis=1, pct=True))]:
    s = ic(sig)
    print(f"{name:9s} mean IC={s.mean():.4f}  ICIR={s.mean() / s.std():.3f}")

quint = raw.apply(lambda row: pd.qcut(row, 5, labels=False), axis=1)          # quintile of each stock, each day
print("mean forward return by quintile:", fwd.stack().groupby(quint.stack()).mean().round(4).tolist())
```

Với nhiễu đuôi dày, rank và winsorize cho IC ổn định hơn z-score thô.

## 5. Kết nối với BRAIN

- `rank(x)` là lựa chọn mặc định an toàn.
- `zscore(x)` khi tin rằng độ lớn có ý nghĩa và dữ liệu sạch.
- Truncation (cấu hình) giới hạn **trọng số** sau cùng, không thay thế việc chuẩn hoá tín hiệu.

```brain
rank(ts_delta(close, 20) / close) + rank(volume / adv20)
```

Cộng hai tín hiệu đã rank đảm bảo không tín hiệu nào lấn át chỉ vì đơn vị đo lớn hơn.

## 6. Bẫy thường gặp

- Cộng hai tín hiệu khác thang đo mà không chuẩn hoá.
- Winsorize dùng phân vị của **toàn giai đoạn**: nhìn trước. Phải tính theo từng ngày.
- Nhìn mỗi IC trung bình mà bỏ qua phân tích nhóm: alpha có thể chỉ hoạt động ở một đầu.
- Ít cổ phiếu trong ngày (ví dụ một ngành nhỏ): rank và z-score rất nhiễu.

## 7. Kiểm tra nhanh

```quiz
? Muốn cộng hai tín hiệu có đơn vị khác nhau (tỷ lệ và số đô la), nên làm gì trước?
+ Chuẩn hoá cả hai theo lát cắt ngang (rank hoặc z-score)
- Cộng thẳng
- Nhân với nhau
> Không chuẩn hoá thì tín hiệu có giá trị số lớn hơn sẽ chi phối.

? Phân tích ngũ phân vị của một alpha tốt nên trông thế nào?
- Chỉ nhóm 5 có lợi suất cao, các nhóm khác như nhau
+ Lợi suất tương lai tăng dần đơn điệu từ nhóm 1 đến nhóm 5
- Nhóm 3 cao nhất
> Đơn điệu cho thấy tín hiệu có thông tin trên toàn bộ phân phối, không chỉ ở vài cổ phiếu cực đoan.

? Hệ số 1,4826 trong z-score bền dùng để làm gì?
- Để giá trị luôn dương
+ Để MAD xấp xỉ độ lệch chuẩn khi dữ liệu có phân phối chuẩn
- Là hằng số tuỳ ý
> Với phân phối chuẩn, MAD ≈ 0,6745σ, và 1/0,6745 ≈ 1,4826.
```

## 8. Đọc thêm

- [alphalens-reloaded](https://github.com/stefan-jansen/alphalens-reloaded): phân tích IC và theo nhóm phân vị.
- [pandas DataFrame.rank](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rank.html).
::: en
## 1. Core idea

A raw signal (say revenue growth) usually has a **skewed** cross-sectional distribution with **outliers**: a few firms up 500% from a low base, a few with bad data. Fed straight into weights, those few stocks take most of the capital and risk. Cross-sectional normalization is the mandatory step between "data" and "alpha".

## 2. How it works

| Method | What it does | Pros | Cons |
| --- | --- | --- | --- |
| z-score | subtract the day's mean, divide by its std | keeps distances | outlier-sensitive |
| winsorize then z-score | clip at 1%/99%, then standardize | balanced | needs a threshold |
| rank | percentile rank | most robust, uniform | loses magnitude |
| rank then to normal | $\Phi^{-1}(\text{rank})$ | robust + soft tails | more complex |

**Quantile analysis**: split stocks into 5 groups by the signal and compare each group's average forward return. A good alpha shows a **monotonic** increase from group 1 to 5.

## 3. Mathematics

Winsorizing at level $p$: $x^{w}_i=\min\big(\max(x_i,\,q_p),\,q_{1-p}\big)$ with $q_p$ that day's $p$-quantile.

Robust z-score with median and MAD:

$$z^{\text{rob}}_i=\frac{x_i-\operatorname{median}(x)}{1.4826\cdot\operatorname{median}\big(|x-\operatorname{median}(x)|\big)}$$

The 1.4826 factor makes the MAD equal the standard deviation for normal data.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(27)
T, N = 500, 800
truth = rng.normal(size=(T, N))
raw = truth + rng.standard_t(2, size=(T, N)) * 0.5          # fat-tailed measurement noise
fwd = 0.04 * truth + rng.normal(size=(T, N))
raw, fwd = pd.DataFrame(raw), pd.DataFrame(fwd)

def zscore(x):
    return x.sub(x.mean(axis=1), axis=0).div(x.std(axis=1), axis=0)

def winsor(x, p=0.01):
    lo, hi = x.quantile(p, axis=1), x.quantile(1 - p, axis=1)
    return x.clip(lo, hi, axis=0)

def ic(sig):
    return sig.corrwith(fwd, axis=1)

for name, sig in [("z-score", zscore(raw)), ("winsor+z", zscore(winsor(raw))), ("rank", raw.rank(axis=1, pct=True))]:
    s = ic(sig)
    print(f"{name:9s} mean IC={s.mean():.4f}  ICIR={s.mean() / s.std():.3f}")

quint = raw.apply(lambda row: pd.qcut(row, 5, labels=False), axis=1)          # quintile of each stock, each day
print("mean forward return by quintile:", fwd.stack().groupby(quint.stack()).mean().round(4).tolist())
```

With fat-tailed noise, rank and winsorizing give a steadier IC than the raw z-score.

## 5. BRAIN connection

- `rank(x)` is the safe default.
- `zscore(x)` when you believe magnitudes matter and the data is clean.
- Truncation (a setting) caps the final **weights**; it does not replace normalizing the signal.

```brain
rank(ts_delta(close, 20) / close) + rank(volume / adv20)
```

Adding two ranked signals ensures neither dominates just because of its units.

## 6. Pitfalls

- Adding signals on different scales without normalizing.
- Winsorizing with **full-period** quantiles: look-ahead. Compute them per day.
- Looking only at the mean IC and skipping quantile analysis: the alpha may work at one end only.
- Few stocks on a day (e.g. a small industry): ranks and z-scores get noisy.

## 7. Quick check

```quiz
? Before adding two signals in different units (a ratio and a dollar amount), what should you do?
+ Normalize both cross-sectionally (rank or z-score)
- Add them directly
- Multiply them
> Unnormalized, the signal with bigger numbers dominates.

? What should a good alpha's quintile analysis look like?
- Only quintile 5 has high returns, the rest are equal
+ Forward returns rise monotonically from quintile 1 to 5
- Quintile 3 is highest
> Monotonicity shows the signal is informative across the whole distribution, not just a few extremes.

? What is the 1.4826 factor in the robust z-score for?
- To keep values positive
+ To make the MAD approximate the standard deviation for normal data
- It is arbitrary
> For a normal distribution MAD ≈ 0.6745σ, and 1/0.6745 ≈ 1.4826.
```

## 8. Further reading

- [alphalens-reloaded](https://github.com/stefan-jansen/alphalens-reloaded): IC and quantile analysis.
- [pandas DataFrame.rank](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rank.html).
