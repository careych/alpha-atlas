---
id: stats-variance-covariance
module: m2
order: 4
minutes: 30
terms: mean, variance, standard-deviation, covariance, volatility, median
vi.title: Trung bình, phương sai và hiệp phương sai
en.title: Mean, variance and covariance
vi.summary: Ba thống kê nền của mọi chỉ số rủi ro và hiệu quả: đo mức trung tâm, độ phân tán, và mức hai biến cùng biến động; vì sao đa dạng hoá làm giảm rủi ro.
en.summary: The three statistics behind every risk and performance metric: centre, spread, and co-movement; and why diversification lowers risk.
---
::: vi
## 1. Bản chất

- **Trung bình** cho biết dữ liệu xoay quanh đâu: lợi suất trung bình ngày của một alpha.
- **Phương sai / độ lệch chuẩn** cho biết dữ liệu dao động bao nhiêu quanh trung bình: rủi ro.
- **Hiệp phương sai** cho biết hai biến có cùng lệch khỏi trung bình một hướng không: hai cổ phiếu, hai alpha có “đi cùng nhau” không.

Sharpe ratio, volatility, tương quan, beta, IC, rủi ro danh mục đều được dựng từ ba viên gạch này.

## 2. Cách hoạt động

Ví dụ hai alpha A và B, mỗi alpha có PnL ngày trung bình 0,04% và độ lệch chuẩn 1%. Nếu PnL của chúng hoàn toàn độc lập, gộp 50/50 cho lợi suất trung bình vẫn 0,04% nhưng độ lệch chuẩn chỉ còn khoảng 0,71%: Sharpe tăng khoảng 41%. Nếu chúng tương quan 1, gộp lại không có lợi gì. Hiệp phương sai quyết định đa dạng hoá có tác dụng hay không.

## 3. Toán

$$[[f-mean]] \bar{x}=\frac{1}{n}\sum_{i=1}^{n}x_i$$

$$[[f-variance]] s^2=\frac{1}{n-1}\sum_{i=1}^{n}(x_i-\bar{x})^2,\qquad s=\sqrt{s^2}$$

$$[[f-covariance]] \Cov(X,Y)=\frac{1}{n-1}\sum_{i=1}^{n}(x_i-\bar{x})(y_i-\bar{y})$$

Hai tính chất dùng hằng ngày:

$$\Var(aX+b)=a^2\Var(X),\qquad \Var(X+Y)=\Var(X)+\Var(Y)+2\Cov(X,Y)$$

Gộp hai alpha với trọng số $\tfrac12,\tfrac12$, cùng độ lệch chuẩn $\sigma$, tương quan $\rho$:

$$\sigma_{AB}=\sigma\sqrt{\frac{1+\rho}{2}}$$

$\rho=0$ cho $\sigma/\sqrt2$; $\rho=1$ cho $\sigma$. Với $N$ alpha độc lập, độ lệch chuẩn giảm theo $1/\sqrt N$.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(8)
days = 1000
for rho in [0.0, 0.5, 1.0]:
    z1 = rng.normal(size=days)
    z2 = rho * z1 + np.sqrt(1 - rho**2) * rng.normal(size=days)
    pnl = pd.DataFrame({"A": 0.0004 + 0.01 * z1, "B": 0.0004 + 0.01 * z2})
    combo = pnl.mean(axis=1)
    sharpe = lambda x: np.sqrt(252) * x.mean() / x.std()
    print(f"rho={rho}: cov={pnl.cov().iloc[0, 1]:.6f}, "
          f"std A={pnl['A'].std():.4f}, std combo={combo.std():.4f}, "
          f"Sharpe A={sharpe(pnl['A']):.2f}, combo={sharpe(combo):.2f}")

x = pd.Series([0.01, 0.02, -0.01, 0.40, 0.00])      # one takeover day
print("mean", x.mean().round(3), "median", x.median().round(3))
```

## 5. Kết nối với BRAIN

- `ts_mean(x, d)`, `ts_std_dev(x, d)`, `ts_covariance(x, y, d)` là các thống kê trên **cửa sổ trượt** theo thời gian của từng cổ phiếu.
- Volatility $\sigma$ dùng để chuẩn hoá rủi ro tín hiệu:

```brain
rank(-ts_delta(close, 5) / close / ts_std_dev(returns, 20))
```

- Kiểm tra **self-correlation** khi nộp alpha chính là đo hiệp phương sai (đã chuẩn hoá) giữa PnL alpha mới và alpha cũ. Alpha tương quan cao với alpha đã có không làm danh mục của bạn đa dạng hơn.

## 6. Bẫy thường gặp

- **Trung bình bị ngoại lai kéo**: một ngày thâu tóm +40% làm lệch trung bình; xem cả trung vị.
- **$n$ hay $n-1$**: `np.var` chia $n$, pandas `.var()` chia $n-1$.
- **Đơn vị**: phương sai lợi suất ngày ở đơn vị %²; quy đổi năm nhân 252 (phương sai) hoặc $\sqrt{252}$ (độ lệch chuẩn).
- **Hiệp phương sai phụ thuộc đơn vị**: muốn so sánh, dùng tương quan (bài 2.5).

## 7. Kiểm tra nhanh

```quiz
? Hai alpha có cùng Sharpe, tương quan PnL bằng 0. Gộp 50/50 thì Sharpe thay đổi thế nào?
- Không đổi
+ Tăng khoảng √2 lần (≈ 41%)
- Giảm một nửa
> Lợi suất trung bình giữ nguyên, độ lệch chuẩn chia √2, nên Sharpe nhân √2.

? $\Var(X+Y)$ bằng gì?
- $\Var(X)+\Var(Y)$ luôn luôn
+ $\Var(X)+\Var(Y)+2\Cov(X,Y)$
- $\Var(X)\cdot\Var(Y)$
> Chỉ khi X, Y không tương quan thì hiệp phương sai bằng 0 và hai phương sai cộng thẳng.

? Toán tử BRAIN nào cho độ lệch chuẩn trượt 20 ngày của lợi suất?
+ `ts_std_dev(returns, 20)`
- `ts_mean(returns, 20)`
- `zscore(returns)`
> ts_std_dev là độ lệch chuẩn theo thời gian trên cửa sổ trượt.
```

## 8. Đọc thêm

- [Khan Academy: Statistics and probability](https://www.khanacademy.org/math/statistics-probability): phần summarizing quantitative data.
- [Seeing Theory](https://seeing-theory.brown.edu/): chương Basic Probability.
- Bài tiếp: [2.5 Tương quan](#stats-correlation).
::: en
## 1. Core idea

- The **mean** tells where data is centred: an alpha's average daily return.
- **Variance / standard deviation** tells how much data fluctuates around the mean: risk.
- **Covariance** tells whether two variables deviate in the same direction: do two stocks, or two alphas, "move together"?

Sharpe ratio, volatility, correlation, beta, IC and portfolio risk are all built from these three bricks.

## 2. How it works

Take two alphas A and B, each with mean daily PnL 0.04% and standard deviation 1%. If their PnL is fully independent, a 50/50 mix keeps the 0.04% mean but its standard deviation drops to about 0.71%: Sharpe rises by about 41%. If they are perfectly correlated, mixing gains nothing. Covariance decides whether diversification works.

## 3. Mathematics

$$[[f-mean]] \bar{x}=\frac{1}{n}\sum_{i=1}^{n}x_i$$

$$[[f-variance]] s^2=\frac{1}{n-1}\sum_{i=1}^{n}(x_i-\bar{x})^2,\qquad s=\sqrt{s^2}$$

$$[[f-covariance]] \Cov(X,Y)=\frac{1}{n-1}\sum_{i=1}^{n}(x_i-\bar{x})(y_i-\bar{y})$$

Two everyday properties:

$$\Var(aX+b)=a^2\Var(X),\qquad \Var(X+Y)=\Var(X)+\Var(Y)+2\Cov(X,Y)$$

Mixing two alphas $\tfrac12,\tfrac12$ with equal standard deviation $\sigma$ and correlation $\rho$:

$$\sigma_{AB}=\sigma\sqrt{\frac{1+\rho}{2}}$$

$\rho=0$ gives $\sigma/\sqrt2$; $\rho=1$ gives $\sigma$. With $N$ independent alphas the standard deviation falls like $1/\sqrt N$.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(8)
days = 1000
for rho in [0.0, 0.5, 1.0]:
    z1 = rng.normal(size=days)
    z2 = rho * z1 + np.sqrt(1 - rho**2) * rng.normal(size=days)
    pnl = pd.DataFrame({"A": 0.0004 + 0.01 * z1, "B": 0.0004 + 0.01 * z2})
    combo = pnl.mean(axis=1)
    sharpe = lambda x: np.sqrt(252) * x.mean() / x.std()
    print(f"rho={rho}: cov={pnl.cov().iloc[0, 1]:.6f}, "
          f"std A={pnl['A'].std():.4f}, std combo={combo.std():.4f}, "
          f"Sharpe A={sharpe(pnl['A']):.2f}, combo={sharpe(combo):.2f}")

x = pd.Series([0.01, 0.02, -0.01, 0.40, 0.00])      # one takeover day
print("mean", x.mean().round(3), "median", x.median().round(3))
```

## 5. BRAIN connection

- `ts_mean(x, d)`, `ts_std_dev(x, d)`, `ts_covariance(x, y, d)` are **rolling** statistics through time for each stock.
- Volatility $\sigma$ is used to risk-scale a signal:

```brain
rank(-ts_delta(close, 5) / close / ts_std_dev(returns, 20))
```

- The **self-correlation** check at submission measures the (normalized) covariance between the new alpha's PnL and your existing alphas. A new alpha highly correlated with old ones does not diversify you.

## 6. Pitfalls

- **Means pulled by outliers**: one +40% takeover day skews the mean; look at the median too.
- **$n$ versus $n-1$**: `np.var` divides by $n$, pandas `.var()` by $n-1$.
- **Units**: daily return variance is in %²; annualize by 252 (variance) or $\sqrt{252}$ (standard deviation).
- **Covariance depends on units**: compare with correlation instead (lesson 2.5).

## 7. Quick check

```quiz
? Two alphas with the same Sharpe have zero PnL correlation. How does a 50/50 mix change Sharpe?
- No change
+ It rises by about √2 (≈ 41%)
- It halves
> The mean stays the same while the standard deviation is divided by √2, so Sharpe is multiplied by √2.

? What is $\Var(X+Y)$?
- Always $\Var(X)+\Var(Y)$
+ $\Var(X)+\Var(Y)+2\Cov(X,Y)$
- $\Var(X)\cdot\Var(Y)$
> Only uncorrelated X and Y have zero covariance, so their variances simply add.

? Which BRAIN operator gives the 20-day rolling standard deviation of returns?
+ `ts_std_dev(returns, 20)`
- `ts_mean(returns, 20)`
- `zscore(returns)`
> ts_std_dev is the rolling standard deviation through time.
```

## 8. Further reading

- [Khan Academy: Statistics and probability](https://www.khanacademy.org/math/statistics-probability): summarizing quantitative data.
- [Seeing Theory](https://seeing-theory.brown.edu/): the Basic Probability chapter.
- Next: [2.5 Correlation](#stats-correlation).
