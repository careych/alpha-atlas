---
id: ml-linear-regression
module: m3
order: 2
minutes: 35
terms: linear-regression, ols, r-squared, beta, residual-return, mse
vi.title: Hồi quy tuyến tính và hồi quy theo lát cắt ngang
en.title: Linear regression and cross-sectional regression
vi.summary: OLS từ hình học đến công thức, cách đọc hệ số và R², và hồi quy theo lát cắt ngang mỗi ngày: nền tảng của mô hình nhân tố và của trung hoà.
en.summary: OLS from geometry to formula, reading coefficients and R², and daily cross-sectional regression: the basis of factor models and of neutralization.
---
::: vi
## 1. Bản chất

Hồi quy tuyến tính mô hình hoá $y$ là tổ hợp tuyến tính của các đặc trưng cộng nhiễu. OLS chọn hệ số sao cho tổng bình phương phần dư nhỏ nhất. Về hình học, $X\hat\beta$ là **hình chiếu** của $y$ lên không gian sinh bởi các cột của $X$, và phần dư vuông góc với mọi cột đó.

Trong tài chính có hai cách dùng chính:
- **Theo chuỗi thời gian**: hồi quy lợi suất một cổ phiếu lên lợi suất thị trường để có beta.
- **Theo lát cắt ngang**: mỗi ngày, hồi quy lợi suất của mọi cổ phiếu lên đặc trưng của chúng. Hệ số ngày đó là “lợi suất của nhân tố”; phần dư là lợi suất riêng.

## 2. Cách hoạt động

- Hệ số $\beta_j$: $y$ thay đổi bao nhiêu khi $x_j$ tăng 1 đơn vị, **giữ các đặc trưng khác cố định**.
- Phần dư $e=y-X\hat\beta$: phần không giải thích được.
- $R^2$: tỷ lệ phương sai của $y$ được giải thích.

Hồi quy một tín hiệu lên các biến rủi ro (ngành, quy mô) rồi giữ lại phần dư là một cách **trung hoà** tổng quát hơn việc trừ trung bình nhóm.

## 3. Toán

$$y=X\beta+\varepsilon,\qquad [[f-ols]] \hat\beta=(X^\top X)^{-1}X^\top y$$

Với một biến và có hệ số chặn:

$$\hat\beta_1=\frac{\Cov(x,y)}{\Var(x)}=r_{xy}\frac{s_y}{s_x}$$

$$R^2=1-\frac{\sum_i e_i^2}{\sum_i(y_i-\bar y)^2}$$

Trừ trung bình nhóm chính là OLS lên các biến giả (dummy) của nhóm: phần dư của hồi quy $x$ lên các biến giả ngành bằng $x$ trừ trung bình ngành.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(14)
N = 600
industry = rng.integers(0, 6, N)
D = np.eye(6)[industry]                                  # industry dummies, N x 6
log_cap = rng.normal(8, 1.5, N)
signal = 0.5 * log_cap + D @ rng.normal(0, 1, 6) + rng.normal(0, 1, N)   # contaminated by size and industry

# 1) group de-meaning == regression on dummies
res_dummies = signal - D @ np.linalg.lstsq(D, signal, rcond=None)[0]
res_groupby = signal - pd.Series(signal).groupby(industry).transform("mean").to_numpy()
print("same residuals:", np.allclose(res_dummies, res_groupby))

# 2) neutralize size AND industry in one regression
X = np.column_stack([D, log_cap])
beta = np.linalg.lstsq(X, signal, rcond=None)[0]
resid = signal - X @ beta
print("corr with size before/after:", round(np.corrcoef(signal, log_cap)[0, 1], 3), round(np.corrcoef(resid, log_cap)[0, 1], 3))
print("R2 of risk regression:", round(1 - resid.var() / signal.var(), 3))
```

## 5. Kết nối với BRAIN

- `group_neutralize(x, industry)` = phần dư hồi quy $x$ lên biến giả ngành (bài 1.4).
- Muốn trung hoà cả quy mô, ý tưởng là lấy phần dư sau khi hồi quy lên `log(cap)`. Trên BRAIN có toán tử hồi quy theo thời gian (ghi chú cộng đồng nhắc tới `tsregression`) và các toán tử nhóm; tên chính xác hãy tra trong BRAIN Learn.

```brain
group_neutralize(rank(volume / adv20), industry)
```

> [!warn]
> Danh sách toán tử hồi quy của BRAIN và tham số của chúng không có trong nguồn công khai mà khoá này kiểm tra; hãy đọc mục Operators trong BRAIN Learn.

## 6. Bẫy thường gặp

- **Đa cộng tuyến**: hai đặc trưng gần giống nhau làm hệ số dao động mạnh, có thể đổi dấu. Dùng Ridge (bài 3.3).
- **Ngoại lai** chi phối OLS: winsorize hoặc rank đặc trưng và nhãn.
- **Hiểu hệ số là nhân quả**: hệ số chỉ là liên hệ có điều kiện.
- **Quên hệ số chặn** khi biến không trung tâm hoá.

## 7. Kiểm tra nhanh

```quiz
? Trừ trung bình ngành khỏi một tín hiệu tương đương với điều gì?
+ Lấy phần dư khi hồi quy tín hiệu lên các biến giả ngành
- Lấy hệ số chặn của hồi quy
- Chia tín hiệu cho số cổ phiếu trong ngành
> Hồi quy lên biến giả cho giá trị dự báo bằng trung bình ngành; phần dư là tín hiệu trừ trung bình ngành.

? Với một biến, hệ số OLS liên hệ thế nào với tương quan?
- $\hat\beta=r$
+ $\hat\beta=r\,s_y/s_x$
- $\hat\beta=r^2$
> Hệ số dốc là tương quan nhân tỷ số độ lệch chuẩn.

? Hai đặc trưng momentum gần như trùng nhau đưa vào OLS thường gây ra gì?
- R² giảm mạnh
+ Hệ số không ổn định, có thể rất lớn và trái dấu
- Mô hình không chạy
> X^T X gần suy biến, nghịch đảo khuếch đại nhiễu.
```

## 8. Đọc thêm

- [An Introduction to Statistical Learning](https://www.statlearning.com/), chương 3.
- [Introduction to Applied Linear Algebra (VMLS)](https://web.stanford.edu/~boyd/vmls/), các chương về bình phương tối thiểu.
- [Machine Learning cơ bản](https://machinelearningcoban.com/): bài Linear Regression.
::: en
## 1. Core idea

Linear regression models $y$ as a linear combination of features plus noise. OLS picks coefficients minimizing the sum of squared residuals. Geometrically, $X\hat\beta$ is the **projection** of $y$ onto the span of the columns of $X$, and the residual is orthogonal to every column.

Two main uses in finance:
- **Time series**: regress a stock's returns on the market's to get its beta.
- **Cross-sectional**: every day, regress all stocks' returns on their features. That day's coefficient is the "factor return"; the residual is the specific return.

## 2. How it works

- Coefficient $\beta_j$: how much $y$ changes when $x_j$ rises by 1, **holding the other features fixed**.
- Residual $e=y-X\hat\beta$: the unexplained part.
- $R^2$: the share of $y$'s variance explained.

Regressing a signal on risk variables (industry, size) and keeping the residual is a more general **neutralization** than subtracting group means.

## 3. Mathematics

$$y=X\beta+\varepsilon,\qquad [[f-ols]] \hat\beta=(X^\top X)^{-1}X^\top y$$

With one variable and an intercept:

$$\hat\beta_1=\frac{\Cov(x,y)}{\Var(x)}=r_{xy}\frac{s_y}{s_x}$$

$$R^2=1-\frac{\sum_i e_i^2}{\sum_i(y_i-\bar y)^2}$$

Group de-meaning is OLS on group dummies: the residual of $x$ regressed on industry dummies equals $x$ minus its industry mean.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(14)
N = 600
industry = rng.integers(0, 6, N)
D = np.eye(6)[industry]                                  # industry dummies, N x 6
log_cap = rng.normal(8, 1.5, N)
signal = 0.5 * log_cap + D @ rng.normal(0, 1, 6) + rng.normal(0, 1, N)   # contaminated by size and industry

# 1) group de-meaning == regression on dummies
res_dummies = signal - D @ np.linalg.lstsq(D, signal, rcond=None)[0]
res_groupby = signal - pd.Series(signal).groupby(industry).transform("mean").to_numpy()
print("same residuals:", np.allclose(res_dummies, res_groupby))

# 2) neutralize size AND industry in one regression
X = np.column_stack([D, log_cap])
beta = np.linalg.lstsq(X, signal, rcond=None)[0]
resid = signal - X @ beta
print("corr with size before/after:", round(np.corrcoef(signal, log_cap)[0, 1], 3), round(np.corrcoef(resid, log_cap)[0, 1], 3))
print("R2 of risk regression:", round(1 - resid.var() / signal.var(), 3))
```

## 5. BRAIN connection

- `group_neutralize(x, industry)` = the residual of $x$ on industry dummies (lesson 1.4).
- To neutralize size as well, the idea is to keep the residual after regressing on `log(cap)`. BRAIN has time-series regression operators (community notes mention `tsregression`) and group operators; look up exact names in BRAIN Learn.

```brain
group_neutralize(rank(volume / adv20), industry)
```

> [!warn]
> BRAIN's regression operators and their arguments are not in the public sources checked for this course; read the Operators section of BRAIN Learn.

## 6. Pitfalls

- **Multicollinearity**: near-duplicate features make coefficients swing, even flip sign. Use Ridge (lesson 3.3).
- **Outliers** dominate OLS: winsorize or rank features and labels.
- **Reading coefficients as causal**: they are conditional associations.
- **Forgetting the intercept** with uncentred variables.

## 7. Quick check

```quiz
? Subtracting the industry mean from a signal is equivalent to what?
+ Taking the residual of the signal regressed on industry dummies
- Taking the regression intercept
- Dividing the signal by the number of stocks in the industry
> The dummy regression's fitted value is the industry mean; the residual is the signal minus it.

? With one variable, how does the OLS slope relate to correlation?
- $\hat\beta=r$
+ $\hat\beta=r\,s_y/s_x$
- $\hat\beta=r^2$
> The slope is the correlation times the ratio of standard deviations.

? What usually happens when two nearly identical momentum features enter OLS?
- R² collapses
+ Unstable coefficients, possibly huge and of opposite signs
- The model refuses to run
> X^T X is nearly singular and its inverse amplifies noise.
```

## 8. Further reading

- [An Introduction to Statistical Learning](https://www.statlearning.com/), chapter 3.
- [Introduction to Applied Linear Algebra (VMLS)](https://web.stanford.edu/~boyd/vmls/), least-squares chapters.
- [Machine Learning cơ bản](https://machinelearningcoban.com/): the Linear Regression post (Vietnamese).
