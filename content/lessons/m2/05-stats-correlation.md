---
id: stats-correlation
module: m2
order: 5
minutes: 30
terms: pearson-correlation, spearman-correlation, kendall-tau, correlation-vs-causation, outlier, information-coefficient, rank-ic
labs: correlation
vi.title: Tương quan: Pearson, Spearman và cầu nối tới IC
en.title: Correlation: Pearson, Spearman and the bridge to IC
vi.summary: Đo mức hai biến cùng biến động, vì sao Spearman hợp với dữ liệu tài chính hơn, và cách tương quan trở thành thước đo chất lượng alpha (IC).
en.summary: Measuring how two variables move together, why Spearman suits financial data better, and how correlation becomes the yardstick of alpha quality (IC).
---
::: vi
## 1. Bản chất

Trước khi dùng Machine Learning, câu hỏi đầu tiên với mọi tín hiệu là: **biến này có mang thông tin về lợi suất tương lai không?** Tương quan là công cụ đơn giản nhất để trả lời.

Tương quan đo mức độ hai biến có xu hướng lệch khỏi trung bình **cùng chiều** với nhau. Nó không trả lời “vì sao”, cũng không cho biết quan hệ có tồn tại trong tương lai hay không.

Ba trường hợp:
- $r>0$: một biến cao hơn bình thường thì biến kia cũng có xu hướng cao hơn bình thường.
- $r<0$: một biến cao thì biến kia có xu hướng thấp.
- $r\approx 0$: không có quan hệ **tuyến tính** rõ ràng.

## 2. Trực giác: tương quan là cosin của một góc

Lấy hai cột dữ liệu $x$ và $y$, trừ trung bình của mỗi cột. Ta được hai vector. Tương quan Pearson chính là **cosin của góc giữa hai vector đó**:

- cùng hướng (góc 0°) → $r=1$,
- vuông góc (90°) → $r=0$,
- ngược hướng (180°) → $r=-1$.

Cách nhìn này cực kỳ hữu ích cho BRAIN: vào mỗi ngày, vector giá trị alpha của 3000 cổ phiếu và vector lợi suất ngày mai của 3000 cổ phiếu đó tạo thành một góc. Alpha tốt là alpha có góc này hơi nhỏ hơn 90° một cách **ổn định**, ngày này qua ngày khác.

## 3. Toán

Hệ số tương quan Pearson:

$$[[f-pearson]] r_{XY}=\frac{\Cov(X,Y)}{\sigma_X\,\sigma_Y}=\frac{\sum_{i=1}^{n}(x_i-\bar{x})(y_i-\bar{y})}{\sqrt{\sum_{i}(x_i-\bar{x})^2}\,\sqrt{\sum_{i}(y_i-\bar{y})^2}}$$

Chuẩn hoá z cả hai biến ($z_x$, $z_y$) thì $r$ chỉ là trung bình của tích: $r=\frac{1}{n-1}\sum_i z_{x,i}\,z_{y,i}$.

Tương quan hạng Spearman là Pearson tính trên **thứ hạng**:

$$[[f-spearman]] \rho_S=\Corr\big(\rank(X),\rank(Y)\big)$$

| Đặc điểm | Pearson | Spearman |
| --- | --- | --- |
| Đo gì | Quan hệ tuyến tính | Quan hệ đơn điệu (thứ tự) |
| Ngoại lai | Rất nhạy | Bền |
| $y=e^x$ | Nhỏ hơn 1 | Đúng bằng 1 |
| Dùng cho alpha | Pearson IC | Rank IC (phổ biến hơn) |

Kéo thanh trượt để tự thấy sự khác biệt:

```lab
correlation
```

### Ý nghĩa thống kê

Với $n$ quan sát độc lập và tương quan thật bằng 0, $r$ dao động quanh 0 với sai số chuẩn khoảng $1/\sqrt{n}$. Với 5 quan sát, sai số chuẩn khoảng 0,45, nên một $r=0{,}9$ từ 5 điểm vẫn rất mong manh. Với 3000 cổ phiếu trong một ngày, sai số chuẩn khoảng 0,018: một IC 0,03 bắt đầu đáng chú ý, nhất là khi lặp lại qua hàng trăm ngày.

## 4. Python

```python
import numpy as np
import pandas as pd

data = pd.DataFrame({
    "volume": [100, 120, 150, 180, 200],
    "next_day_return": [0.01, 0.02, 0.015, 0.03, 0.04],
})
print(data["volume"].corr(data["next_day_return"]))                     # Pearson ≈ 0.906
print(data["volume"].corr(data["next_day_return"], method="spearman"))  # Spearman = 0.9

# Three outliers flip the sign of Pearson; Spearman moves far less
rng = np.random.default_rng(0)
x = rng.normal(size=200)
y = 0.5 * x + rng.normal(scale=0.87, size=200)
x_out = np.append(x, [4.0, 4.2, 4.4])
y_out = np.append(y, [-8.0, -8.5, -9.0])
s = pd.Series(x_out)
t = pd.Series(y_out)
print(round(pd.Series(x).corr(pd.Series(y)), 3), round(s.corr(t), 3))
print(round(pd.Series(x).corr(pd.Series(y), method="spearman"), 3), round(s.corr(t, method="spearman"), 3))
```

Với dữ liệu ngày × cổ phiếu, IC mỗi ngày là tương quan **theo hàng**:

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(42)
dates = pd.bdate_range("2024-01-01", periods=250)
stocks = [f"S{i:03d}" for i in range(500)]
alpha = pd.DataFrame(rng.normal(size=(250, 500)), index=dates, columns=stocks)
noise = pd.DataFrame(rng.normal(size=(250, 500)), index=dates, columns=stocks)
fwd_ret = 0.03 * alpha + noise          # tomorrow's return, already aligned to row t

daily_ic = alpha.rank(axis=1).corrwith(fwd_ret.rank(axis=1), axis=1)   # Rank IC per day
print(daily_ic.mean().round(4), (daily_ic.mean() / daily_ic.std()).round(3))
```

## 5. Kết nối với BRAIN

Giả thuyết: “khối lượng giao dịch bất thường báo hiệu hành vi giá khác thường những ngày sau”. Biểu thức thô:

```brain
rank(volume)
```

Vấn đề: công ty lớn luôn có khối lượng lớn, nên `rank(volume)` chủ yếu xếp hạng **quy mô công ty**, không phải khối lượng bất thường. Biểu thức đúng với giả thuyết hơn so sánh khối lượng hôm nay với mức bình thường của chính cổ phiếu đó:

```brain
rank(volume / adv20)
```

Sau khi mô phỏng, câu hỏi đánh giá là: **xếp hạng của alpha có khớp với xếp hạng lợi suất tương lai không?** Đó là **Information Coefficient**:

$$[[f-ic]] \IC_t=\Corr_i\big(\alpha_{i,t},\,r_{i,t+1}\big)$$

Dùng Spearman thì gọi là Rank IC. Chuỗi kiến thức cần mang theo: **Tương quan → Pearson → tương quan hạng → IC → Sharpe** (bài 8.2 nối IC với Sharpe qua Fundamental Law).

> [!brain]
> BRAIN báo cáo trực tiếp Sharpe, Fitness, Turnover… chứ không bắt bạn tự tính IC. Nhưng tự tính IC trong Python giúp bạn hiểu vì sao một alpha có Sharpe tốt: IC ổn định qua nhiều ngày trên nhiều cổ phiếu.

## 6. Bẫy thường gặp

- **Tương quan không phải nhân quả.** Khối lượng và biến động cùng tăng vì có tin tức.
- **Mẫu nhỏ.** $r=0{,}9$ từ 5 điểm gần như không nói lên gì.
- **Ngoại lai.** Một cổ phiếu tăng 300% có thể tạo ra cả một “tín hiệu”. Dùng Spearman hoặc winsorize.
- **Lệch thời gian.** Tương quan alpha hôm nay với lợi suất **hôm nay** là nhìn trước tương lai; phải dùng lợi suất **kỳ tới**.
- **Tín hiệu quy mô trá hình**, như `rank(volume)` ở trên.

## 7. Kiểm tra nhanh

```quiz
? Hai vector đã trừ trung bình vuông góc với nhau. Tương quan Pearson của chúng bằng bao nhiêu?
- 1
+ 0
- −1
> Tương quan là cosin của góc giữa hai vector đã trừ trung bình; cos 90° = 0.

? Vì sao Rank IC thường được ưa dùng hơn Pearson IC khi đánh giá alpha cổ phiếu?
- Vì nó luôn lớn hơn Pearson IC
+ Vì lợi suất có đuôi dày, Spearman bền với ngoại lai và khớp với cách alpha dùng thứ hạng
- Vì Spearman đo được quan hệ nhân quả
> Rank IC chỉ hỏi alpha có xếp thứ tự đúng hay không, nên vài cổ phiếu nhảy vọt không chi phối kết quả.

? `rank(volume)` có vấn đề gì nếu giả thuyết là “khối lượng bất thường”?
- Không có vấn đề gì
- rank() không dùng được với volume
+ Nó chủ yếu xếp hạng quy mô công ty; nên so với khối lượng trung bình của chính cổ phiếu, ví dụ volume / adv20
> Công ty lớn luôn giao dịch nhiều. Chia cho adv20 biến tín hiệu thành “hôm nay nhiều hơn bình thường bao nhiêu”.

? Muốn tính IC ngày $t$, ta tương quan alpha ngày $t$ với gì?
- Lợi suất ngày $t$
+ Lợi suất ngày $t+1$ (hoặc chân trời đã chọn) của cùng các cổ phiếu
- Lợi suất của chỉ số thị trường
> IC đo khả năng dự báo, nên lợi suất phải nằm sau thời điểm tạo tín hiệu.
```

## 8. Đọc thêm

- [Wikipedia: Pearson correlation coefficient](https://en.wikipedia.org/wiki/Pearson_correlation_coefficient) và [Spearman's rank correlation](https://en.wikipedia.org/wiki/Spearman%27s_rank_correlation_coefficient).
- [pandas DataFrame.corr](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.corr.html): `method="pearson" | "spearman" | "kendall"`.
- [Seeing Theory](https://seeing-theory.brown.edu/): chương Regression Analysis có hình động về tương quan.
- Bài tiếp theo trong mạch: [8.2 IC và Fundamental Law](#eval-ic-analysis).
::: en
## 1. Core idea

Before any machine learning, the first question about a signal is: **does this variable carry information about future returns?** Correlation is the simplest tool to answer it.

Correlation measures how much two variables tend to deviate from their means **in the same direction**. It does not say why, nor whether the relationship will hold in the future.

Three cases:
- $r>0$: when one variable is above normal, the other tends to be above normal too.
- $r<0$: when one is high, the other tends to be low.
- $r\approx 0$: no clear **linear** relationship.

## 2. Intuition: correlation is the cosine of an angle

Take two columns $x$ and $y$ and subtract each column's mean. You get two vectors. Pearson correlation is exactly **the cosine of the angle between them**:

- same direction (0°) → $r=1$,
- perpendicular (90°) → $r=0$,
- opposite (180°) → $r=-1$.

This view pays off on BRAIN: every day, the vector of alpha values for 3000 stocks and the vector of their next-day returns form an angle. A good alpha keeps that angle a little below 90°, **consistently**, day after day.

## 3. Mathematics

Pearson correlation:

$$[[f-pearson]] r_{XY}=\frac{\Cov(X,Y)}{\sigma_X\,\sigma_Y}=\frac{\sum_{i=1}^{n}(x_i-\bar{x})(y_i-\bar{y})}{\sqrt{\sum_{i}(x_i-\bar{x})^2}\,\sqrt{\sum_{i}(y_i-\bar{y})^2}}$$

After z-scoring both variables ($z_x$, $z_y$), $r$ is just the average product: $r=\frac{1}{n-1}\sum_i z_{x,i}\,z_{y,i}$.

Spearman rank correlation is Pearson computed on **ranks**:

$$[[f-spearman]] \rho_S=\Corr\big(\rank(X),\rank(Y)\big)$$

| Property | Pearson | Spearman |
| --- | --- | --- |
| Measures | Linear relationship | Monotonic relationship (order) |
| Outliers | Very sensitive | Robust |
| $y=e^x$ | Below 1 | Exactly 1 |
| Used for alphas | Pearson IC | Rank IC (more common) |

Drag the sliders to see the difference yourself:

```lab
correlation
```

### Statistical significance

With $n$ independent observations and a true correlation of 0, $r$ wobbles around 0 with a standard error of roughly $1/\sqrt{n}$. With 5 observations that is about 0.45, so $r=0.9$ from 5 points is still fragile. With 3000 stocks on one day it is about 0.018: an IC of 0.03 starts to matter, especially when it repeats over hundreds of days.

## 4. Python

```python
import numpy as np
import pandas as pd

data = pd.DataFrame({
    "volume": [100, 120, 150, 180, 200],
    "next_day_return": [0.01, 0.02, 0.015, 0.03, 0.04],
})
print(data["volume"].corr(data["next_day_return"]))                     # Pearson ≈ 0.906
print(data["volume"].corr(data["next_day_return"], method="spearman"))  # Spearman = 0.9

# Three outliers flip the sign of Pearson; Spearman moves far less
rng = np.random.default_rng(0)
x = rng.normal(size=200)
y = 0.5 * x + rng.normal(scale=0.87, size=200)
x_out = np.append(x, [4.0, 4.2, 4.4])
y_out = np.append(y, [-8.0, -8.5, -9.0])
s = pd.Series(x_out)
t = pd.Series(y_out)
print(round(pd.Series(x).corr(pd.Series(y)), 3), round(s.corr(t), 3))
print(round(pd.Series(x).corr(pd.Series(y), method="spearman"), 3), round(s.corr(t, method="spearman"), 3))
```

On a date × stock panel, the daily IC is a **row-wise** correlation:

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(42)
dates = pd.bdate_range("2024-01-01", periods=250)
stocks = [f"S{i:03d}" for i in range(500)]
alpha = pd.DataFrame(rng.normal(size=(250, 500)), index=dates, columns=stocks)
noise = pd.DataFrame(rng.normal(size=(250, 500)), index=dates, columns=stocks)
fwd_ret = 0.03 * alpha + noise          # tomorrow's return, already aligned to row t

daily_ic = alpha.rank(axis=1).corrwith(fwd_ret.rank(axis=1), axis=1)   # Rank IC per day
print(daily_ic.mean().round(4), (daily_ic.mean() / daily_ic.std()).round(3))
```

## 5. BRAIN connection

Hypothesis: "abnormal trading volume signals unusual price behaviour in the following days". The raw expression:

```brain
rank(volume)
```

The problem: large companies always trade more, so `rank(volume)` mostly ranks **company size**, not abnormal volume. An expression closer to the hypothesis compares today's volume with that stock's own normal level:

```brain
rank(volume / adv20)
```

After simulating, the evaluation question is: **does the alpha's ranking match the ranking of future returns?** That is the **Information Coefficient**:

$$[[f-ic]] \IC_t=\Corr_i\big(\alpha_{i,t},\,r_{i,t+1}\big)$$

With Spearman it is the Rank IC. The chain to carry forward: **Correlation → Pearson → rank correlation → IC → Sharpe** (lesson 8.2 links IC to Sharpe through the Fundamental Law).

> [!brain]
> BRAIN reports Sharpe, Fitness, Turnover and so on directly; it does not ask you to compute IC. Computing IC yourself in Python shows why an alpha has a good Sharpe: a stable IC over many days and many stocks.

## 6. Pitfalls

- **Correlation is not causation.** Volume and volatility rise together because of news.
- **Small samples.** $r=0.9$ from 5 points says almost nothing.
- **Outliers.** One stock up 300% can create a whole "signal". Use Spearman or winsorize.
- **Time misalignment.** Correlating today's alpha with **today's** return is look-ahead; use the **next-period** return.
- **Disguised size signals**, like `rank(volume)` above.

## 7. Quick check

```quiz
? Two de-meaned vectors are perpendicular. What is their Pearson correlation?
- 1
+ 0
- −1
> Correlation is the cosine of the angle between de-meaned vectors; cos 90° = 0.

? Why is Rank IC usually preferred to Pearson IC for equity alphas?
- It is always larger than Pearson IC
+ Returns are fat-tailed, Spearman resists outliers and matches how alphas use ranks
- Spearman measures causation
> Rank IC only asks whether the alpha orders stocks correctly, so a few jumps do not dominate.

? What is wrong with `rank(volume)` if the hypothesis is "abnormal volume"?
- Nothing
- rank() cannot be used on volume
+ It mostly ranks company size; compare with the stock's own average instead, e.g. volume / adv20
> Big companies always trade more. Dividing by adv20 turns the signal into "how much more than usual today".

? To compute the IC for day $t$, what do you correlate the day-$t$ alpha with?
- Day-$t$ returns
+ Day-$t+1$ returns (or the chosen horizon) of the same stocks
- The market index return
> IC measures forecasting skill, so the returns must come after the signal.
```

## 8. Further reading

- [Wikipedia: Pearson correlation coefficient](https://en.wikipedia.org/wiki/Pearson_correlation_coefficient) and [Spearman's rank correlation](https://en.wikipedia.org/wiki/Spearman%27s_rank_correlation_coefficient).
- [pandas DataFrame.corr](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.corr.html): `method="pearson" | "spearman" | "kendall"`.
- [Seeing Theory](https://seeing-theory.brown.edu/): the Regression Analysis chapter animates correlation.
- Next in this thread: [8.2 IC and the Fundamental Law](#eval-ic-analysis).
