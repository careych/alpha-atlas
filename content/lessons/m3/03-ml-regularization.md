---
id: ml-regularization
module: m3
order: 3
minutes: 35
terms: bias-variance, overfitting, underfitting, regularization, ridge, lasso, hyperparameter
labs: overfit
vi.title: Overfitting, bias–variance và điều chuẩn
en.title: Overfitting, bias–variance and regularization
vi.summary: Vì sao mô hình càng phức tạp càng dễ học nhiễu, và cách Ridge, Lasso kéo nó về: bài học trung tâm cho dữ liệu tài chính nhiễu.
en.summary: Why more complex models learn more noise, and how Ridge and Lasso rein them in: the central lesson for noisy financial data.
---
::: vi
## 1. Bản chất

Sai số trên dữ liệu mới gồm ba phần: **bias** (mô hình quá đơn giản, hiểu sai quy luật), **variance** (mô hình quá phức tạp, thay đổi theo từng mẫu dữ liệu) và **nhiễu** không thể giảm. Với lợi suất cổ phiếu, phần nhiễu chiếm gần hết, nên mô hình phức tạp rất dễ “học thuộc” nhiễu: overfitting.

Điều chuẩn (regularization) thêm hình phạt cho hệ số lớn, cố tình chấp nhận một chút bias để giảm mạnh variance.

## 2. Cách hoạt động

Kéo thanh trượt bậc đa thức và quan sát sai số trên tập kiểm tra:

```lab
overfit
```

- Bậc thấp: cả hai sai số đều cao (underfitting).
- Bậc vừa: sai số kiểm tra thấp nhất.
- Bậc cao: sai số huấn luyện gần 0, sai số kiểm tra bùng nổ (overfitting).

Ridge thêm phạt $\lambda\lVert\beta\rVert_2^2$: co mọi hệ số về 0. Lasso thêm $\lambda\lVert\beta\rVert_1$: đưa nhiều hệ số về **đúng 0**. $\lambda$ là siêu tham số, chọn bằng kiểm định chéo **theo thời gian**.

## 3. Toán

$$[[f-bias-variance]] \E\big[(y-\hat f(x))^2\big]=\mathrm{Bias}[\hat f(x)]^2+\Var[\hat f(x)]+\sigma^2$$

$$[[f-ridge]] \hat\beta^{\text{ridge}}=\argmin_\beta\ \lVert y-X\beta\rVert^2+\lambda\lVert\beta\rVert_2^2=(X^\top X+\lambda I)^{-1}X^\top y$$

$$[[f-lasso]] \hat\beta^{\text{lasso}}=\argmin_\beta\ \lVert y-X\beta\rVert^2+\lambda\lVert\beta\rVert_1$$

Thêm $\lambda I$ làm ma trận khả nghịch và ổn định ngay cả khi đặc trưng cộng tuyến hoặc nhiều hơn số mẫu.

## 4. Python

```python
import numpy as np
from sklearn.linear_model import LinearRegression, Ridge, Lasso

rng = np.random.default_rng(15)
n_train, n_test, p = 300, 3000, 60
beta = np.zeros(p)
beta[:5] = [0.15, -0.1, 0.08, 0.05, -0.05]                  # only 5 real, weak features
base = rng.normal(size=(n_train + n_test, 1))
X = 0.7 * base + rng.normal(size=(n_train + n_test, p))       # correlated features
y = X @ beta + rng.normal(size=n_train + n_test)
Xtr, Xte, ytr, yte = X[:n_train], X[n_train:], y[:n_train], y[n_train:]

for name, m in [("OLS", LinearRegression()), ("Ridge a=50", Ridge(alpha=50)), ("Lasso a=0.05", Lasso(alpha=0.05))]:
    m.fit(Xtr, ytr)
    corr = np.corrcoef(m.predict(Xte), yte)[0, 1]
    print(f"{name:12s} train R2={m.score(Xtr, ytr):.3f}  test R2={m.score(Xte, yte):.3f}  "
          f"test corr={corr:.3f}  nonzero={int(np.sum(np.abs(m.coef_) > 1e-6))}")
```

OLS có $R^2$ huấn luyện cao nhất nhưng kém nhất trên dữ liệu mới; Ridge và Lasso đánh đổi một chút độ khớp lấy dự báo tốt hơn.

## 5. Kết nối với BRAIN

Trên BRAIN không có $\lambda$, nhưng “điều chuẩn” vẫn tồn tại dưới dạng **kỷ luật**:

- Ít tham số: `ts_mean(x, 20)` có một tham số; một biểu thức lồng 6 toán tử với 6 cửa sổ có 6 tham số để overfit.
- Ưu tiên `rank` (một kiểu co giá trị cực đoan).
- Không tinh chỉnh cửa sổ đến từng ngày: nếu 20 tốt mà 19 và 21 tệ, đó là nhiễu.

```brain
rank(ts_mean(returns, 20))
```

## 6. Bẫy thường gặp

- Chọn $\lambda$ bằng k-fold xáo trộn trên dữ liệu thời gian (rò rỉ, chọn $\lambda$ quá nhỏ).
- Không chuẩn hoá đặc trưng trước Ridge/Lasso: hình phạt phụ thuộc thang đo.
- Tin rằng mô hình phức tạp hơn (deep learning) tự động tốt hơn trên dữ liệu ít và nhiễu.

## 7. Kiểm tra nhanh

```quiz
? Khi tăng độ phức tạp mô hình, sai số trên tập huấn luyện thường làm gì?
+ Giảm dần
- Tăng dần
- Giảm rồi tăng
> Mô hình phức tạp hơn luôn khớp dữ liệu huấn luyện tốt hơn; chỉ sai số trên dữ liệu mới có dạng chữ U.

? Điểm khác biệt chính giữa Ridge và Lasso?
- Ridge dùng cho phân loại, Lasso cho hồi quy
+ Lasso đưa nhiều hệ số về đúng 0 (chọn đặc trưng); Ridge chỉ co nhỏ
- Ridge không có siêu tham số
> Phạt L1 có “góc” tại 0 nên nghiệm thưa; phạt L2 thì không.

? Trên BRAIN, dấu hiệu nào gợi ý alpha đang overfit?
- Turnover thấp
+ Kết quả rất tốt ở cửa sổ 20 nhưng tệ ở 19 và 21
- Dùng toán tử rank
> Hiệu quả thật thường thay đổi trơn theo tham số; một đỉnh nhọn đơn lẻ là nhiễu.
```

## 8. Đọc thêm

- [An Introduction to Statistical Learning](https://www.statlearning.com/), chương 6 (Ridge, Lasso).
- [Wikipedia: Bias–variance tradeoff](https://en.wikipedia.org/wiki/Bias%E2%80%93variance_tradeoff).
- [Machine Learning cơ bản](https://machinelearningcoban.com/): bài Overfitting.
::: en
## 1. Core idea

Error on new data has three parts: **bias** (the model is too simple and misreads the pattern), **variance** (the model is too complex and changes with every sample) and irreducible **noise**. For stock returns noise dominates, so complex models easily memorize it: overfitting.

Regularization adds a penalty on large coefficients, accepting a little bias to cut variance sharply.

## 2. How it works

Drag the polynomial degree and watch the test error:

```lab
overfit
```

- Low degree: both errors high (underfitting).
- Medium degree: lowest test error.
- High degree: training error near 0, test error explodes (overfitting).

Ridge adds $\lambda\lVert\beta\rVert_2^2$ and shrinks every coefficient toward 0. Lasso adds $\lambda\lVert\beta\rVert_1$ and sets many coefficients to **exactly 0**. $\lambda$ is a hyperparameter chosen by **time-series** cross-validation.

## 3. Mathematics

$$[[f-bias-variance]] \E\big[(y-\hat f(x))^2\big]=\mathrm{Bias}[\hat f(x)]^2+\Var[\hat f(x)]+\sigma^2$$

$$[[f-ridge]] \hat\beta^{\text{ridge}}=\argmin_\beta\ \lVert y-X\beta\rVert^2+\lambda\lVert\beta\rVert_2^2=(X^\top X+\lambda I)^{-1}X^\top y$$

$$[[f-lasso]] \hat\beta^{\text{lasso}}=\argmin_\beta\ \lVert y-X\beta\rVert^2+\lambda\lVert\beta\rVert_1$$

Adding $\lambda I$ makes the matrix invertible and stable even with collinear features or more features than samples.

## 4. Python

```python
import numpy as np
from sklearn.linear_model import LinearRegression, Ridge, Lasso

rng = np.random.default_rng(15)
n_train, n_test, p = 300, 3000, 60
beta = np.zeros(p)
beta[:5] = [0.15, -0.1, 0.08, 0.05, -0.05]                  # only 5 real, weak features
base = rng.normal(size=(n_train + n_test, 1))
X = 0.7 * base + rng.normal(size=(n_train + n_test, p))       # correlated features
y = X @ beta + rng.normal(size=n_train + n_test)
Xtr, Xte, ytr, yte = X[:n_train], X[n_train:], y[:n_train], y[n_train:]

for name, m in [("OLS", LinearRegression()), ("Ridge a=50", Ridge(alpha=50)), ("Lasso a=0.05", Lasso(alpha=0.05))]:
    m.fit(Xtr, ytr)
    corr = np.corrcoef(m.predict(Xte), yte)[0, 1]
    print(f"{name:12s} train R2={m.score(Xtr, ytr):.3f}  test R2={m.score(Xte, yte):.3f}  "
          f"test corr={corr:.3f}  nonzero={int(np.sum(np.abs(m.coef_) > 1e-6))}")
```

OLS has the highest training $R^2$ but does worst on new data; Ridge and Lasso trade a little fit for better prediction.

## 5. BRAIN connection

BRAIN has no $\lambda$, but "regularization" survives as **discipline**:

- Few parameters: `ts_mean(x, 20)` has one; an expression nesting 6 operators with 6 windows has 6 knobs to overfit.
- Prefer `rank` (a form of shrinking extremes).
- Do not tune windows to the day: if 20 is great while 19 and 21 are bad, it is noise.

```brain
rank(ts_mean(returns, 20))
```

## 6. Pitfalls

- Choosing $\lambda$ with shuffled k-fold on time series (leakage, $\lambda$ too small).
- Not scaling features before Ridge/Lasso: the penalty depends on scale.
- Believing more complex models (deep learning) automatically win on small, noisy data.

## 7. Quick check

```quiz
? As model complexity grows, what does training error usually do?
+ Decrease
- Increase
- Decrease then increase
> More complex models always fit training data better; only error on new data is U-shaped.

? What is the key difference between Ridge and Lasso?
- Ridge is for classification, Lasso for regression
+ Lasso sets many coefficients exactly to 0 (feature selection); Ridge only shrinks them
- Ridge has no hyperparameter
> The L1 penalty has a "corner" at 0, giving sparse solutions; L2 does not.

? On BRAIN, which sign suggests an overfit alpha?
- Low turnover
+ Great results at window 20 but poor at 19 and 21
- Using the rank operator
> Real performance changes smoothly with parameters; a lone sharp peak is noise.
```

## 8. Further reading

- [An Introduction to Statistical Learning](https://www.statlearning.com/), chapter 6 (Ridge, Lasso).
- [Wikipedia: Bias–variance tradeoff](https://en.wikipedia.org/wiki/Bias%E2%80%93variance_tradeoff).
- [Machine Learning cơ bản](https://machinelearningcoban.com/): the Overfitting post (Vietnamese).
