---
id: fin-factor-models
module: m5
order: 4
minutes: 35
terms: capm, beta, factor-model, fama-french, residual-return, risk-model, neutralization
vi.title: Mô hình nhân tố: CAPM, beta, Fama–French và lợi suất phần dư
en.title: Factor models: CAPM, beta, Fama–French and residual returns
vi.summary: Tách lợi suất thành phần chung (thị trường, ngành, phong cách) và phần riêng; vì sao alpha có giá trị là alpha dự báo được phần riêng, và trung hoà làm điều đó thế nào.
en.summary: Split returns into common parts (market, industry, style) and a specific part; why valuable alphas predict the specific part, and how neutralization achieves it.
---
::: vi
## 1. Bản chất

Lợi suất của một cổ phiếu = phần do **nhân tố chung** (thị trường, ngành, quy mô, giá trị, momentum…) + phần **riêng** của công ty. Mô hình nhân tố viết điều đó thành phương trình.

Tại sao quan trọng với alpha:
- Một alpha “tốt” mà thực chất chỉ là phơi nhiễm với nhân tố đã biết (ví dụ long cổ phiếu nhỏ) thì không mới, dễ trùng với alpha khác, và mang rủi ro nhân tố.
- Alpha có giá trị nhất dự báo được **lợi suất phần dư**: phần không giải thích được bởi các nhân tố chung.

## 2. Cách hoạt động

- **CAPM**: một nhân tố là thị trường; $\beta_i$ là độ nhạy của cổ phiếu với thị trường.
- **Fama–French**: thêm quy mô (SMB), giá trị (HML), và sau này lợi nhuận, đầu tư.
- **Mô hình rủi ro thương mại**: hàng chục nhân tố phong cách và ngành.
- **Trung hoà** trên BRAIN là phiên bản đơn giản: Market loại nhân tố thị trường, Industry/Subindustry loại nhân tố ngành.

## 3. Toán

$$[[f-capm]] \E[r_i]-r_f=\beta_i\big(\E[r_m]-r_f\big),\qquad \beta_i=\frac{\Cov(r_i,r_m)}{\Var(r_m)}$$

Mô hình nhân tố tổng quát cho cổ phiếu $i$ ngày $t$:

$$r_{i,t}=\sum_{k=1}^{K}B_{i,k}\,f_{k,t}+u_{i,t}$$

$B_{i,k}$: phơi nhiễm của cổ phiếu với nhân tố $k$; $f_{k,t}$: lợi suất nhân tố; $u_{i,t}$: lợi suất phần dư. Phơi nhiễm nhân tố của một danh mục: $w^\top B$. Danh mục **trung tính nhân tố** thoả $w^\top B=0$: PnL chỉ còn $w^\top u$.

## 4. Python

```python
import numpy as np

rng = np.random.default_rng(28)
T, N = 750, 500
beta = rng.normal(1.0, 0.3, N)
size = rng.normal(size=N)                                     # standardized log size
mkt = rng.normal(0.0003, 0.01, T)
smb = rng.normal(0.0004, 0.004, T)                          # small caps earn a premium on average
resid = rng.normal(0, 0.015, (T, N))
R = np.outer(mkt, beta) + np.outer(smb, -size) + resid        # small caps load on SMB

# estimate each stock's market beta by time-series OLS
mc = mkt - mkt.mean()
beta_hat = (mc @ (R - R.mean(axis=0))) / (mc @ mc)
print("corr(true beta, estimated beta):", round(np.corrcoef(beta, beta_hat)[0, 1], 3))

# a 'size alpha' that is really just factor exposure
w = -size / np.abs(size).sum()                                # long small caps
pnl = R @ w
w_neutral = w - np.linalg.lstsq(np.column_stack([np.ones(N), beta_hat, size]), w, rcond=None)[0] @ np.column_stack([np.ones(N), beta_hat, size]).T
print("exposure to size before/after:", round(w @ size, 3), round(w_neutral @ size, 6))
print("annual Sharpe of the size bet:", round(np.sqrt(252) * pnl.mean() / pnl.std(), 2))
```

Danh mục “long cổ phiếu nhỏ” kiếm lời hoàn toàn nhờ nhân tố SMB. Sau khi chiếu trọng số trực giao với phơi nhiễm quy mô và beta, phơi nhiễm nhân tố về 0: đây là ý tưởng của trung hoà theo mô hình rủi ro.

## 5. Kết nối với BRAIN

- Neutralization = Market / Industry / Subindustry là loại bỏ nhân tố theo nhóm.
- Muốn kiểm tra alpha có phải nhân tố quy mô trá hình: so sánh với `rank(cap)` hoặc thử trung hoà thêm theo quy mô.
- Kiểm tra self-correlation khi nộp phần nào phản ánh điều này: alpha trùng nhân tố với alpha đã có sẽ tương quan cao.

```brain
group_neutralize(rank(-ts_delta(close, 5) / close), subindustry)
```

## 6. Bẫy thường gặp

- Nhầm “Sharpe cao” với “alpha mới”: hãy xem phơi nhiễm nhân tố.
- Ước lượng beta từ ít dữ liệu: rất nhiễu; thường co về 1.
- Trung hoà quá mức (quá nhiều nhân tố) có thể xoá luôn tín hiệu thật.
- Quên rằng phơi nhiễm nhân tố thay đổi theo thời gian.

## 7. Kiểm tra nhanh

```quiz
? Một alpha long cổ phiếu vốn hoá nhỏ, short cổ phiếu vốn hoá lớn có Sharpe 1,5. Câu hỏi đầu tiên nên đặt ra?
+ Lợi nhuận có đến từ nhân tố quy mô đã biết hay không
- Có nên tăng truncation không
- Có nên đổi sang delay 0 không
> Nếu chỉ là nhân tố quy mô, alpha không mới và mang rủi ro nhân tố.

? Danh mục trung tính nhân tố thoả điều kiện nào?
- $\sum_i w_i=1$
+ $w^\top B=0$: phơi nhiễm với mọi nhân tố bằng 0
- Mọi trọng số dương
> Khi đó PnL chỉ còn phần lợi suất riêng w^T u.

? Beta của cổ phiếu được định nghĩa thế nào?
+ $\Cov(r_i,r_m)/\Var(r_m)$
- $\Corr(r_i,r_m)$
- $\sigma_i/\sigma_m$
> Beta là hệ số hồi quy của lợi suất cổ phiếu lên lợi suất thị trường.
```

## 8. Đọc thêm

- [CFA Institute: Analysis of Active Portfolio Management](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/analysis-active-portfolio-management).
- [MIT 18.S096](https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/): bài về mô hình nhân tố.
- [machine-learning-for-trading](https://github.com/stefan-jansen/machine-learning-for-trading): chương về mô hình nhân tố và Fama–MacBeth.
::: en
## 1. Core idea

A stock's return = a part driven by **common factors** (market, industry, size, value, momentum…) + a part **specific** to the company. A factor model writes that as an equation.

Why it matters for alphas:
- A "good" alpha that is really exposure to a known factor (e.g. long small caps) is not new, overlaps other alphas, and carries factor risk.
- The most valuable alphas predict **residual returns**: what common factors do not explain.

## 2. How it works

- **CAPM**: one factor, the market; $\beta_i$ is the stock's market sensitivity.
- **Fama–French**: adds size (SMB), value (HML), later profitability and investment.
- **Commercial risk models**: dozens of style and industry factors.
- **Neutralization** on BRAIN is the simple version: Market removes the market factor, Industry/Subindustry remove industry factors.

## 3. Mathematics

$$[[f-capm]] \E[r_i]-r_f=\beta_i\big(\E[r_m]-r_f\big),\qquad \beta_i=\frac{\Cov(r_i,r_m)}{\Var(r_m)}$$

A general factor model for stock $i$ on day $t$:

$$r_{i,t}=\sum_{k=1}^{K}B_{i,k}\,f_{k,t}+u_{i,t}$$

$B_{i,k}$: the stock's exposure to factor $k$; $f_{k,t}$: the factor return; $u_{i,t}$: the residual return. A book's factor exposure is $w^\top B$. A **factor-neutral** book has $w^\top B=0$: its PnL is just $w^\top u$.

## 4. Python

```python
import numpy as np

rng = np.random.default_rng(28)
T, N = 750, 500
beta = rng.normal(1.0, 0.3, N)
size = rng.normal(size=N)                                     # standardized log size
mkt = rng.normal(0.0003, 0.01, T)
smb = rng.normal(0.0004, 0.004, T)                          # small caps earn a premium on average
resid = rng.normal(0, 0.015, (T, N))
R = np.outer(mkt, beta) + np.outer(smb, -size) + resid        # small caps load on SMB

# estimate each stock's market beta by time-series OLS
mc = mkt - mkt.mean()
beta_hat = (mc @ (R - R.mean(axis=0))) / (mc @ mc)
print("corr(true beta, estimated beta):", round(np.corrcoef(beta, beta_hat)[0, 1], 3))

# a 'size alpha' that is really just factor exposure
w = -size / np.abs(size).sum()                                # long small caps
pnl = R @ w
w_neutral = w - np.linalg.lstsq(np.column_stack([np.ones(N), beta_hat, size]), w, rcond=None)[0] @ np.column_stack([np.ones(N), beta_hat, size]).T
print("exposure to size before/after:", round(w @ size, 3), round(w_neutral @ size, 6))
print("annual Sharpe of the size bet:", round(np.sqrt(252) * pnl.mean() / pnl.std(), 2))
```

The "long small caps" book earns purely from the SMB factor. After projecting the weights orthogonal to size and beta exposures, factor exposure drops to 0: the idea behind risk-model neutralization.

## 5. BRAIN connection

- Neutralization = Market / Industry / Subindustry removes group factors.
- To check whether an alpha is disguised size: compare with `rank(cap)` or try neutralizing size as well.
- The self-correlation check at submission partly reflects this: an alpha sharing factor exposure with existing ones correlates highly with them.

```brain
group_neutralize(rank(-ts_delta(close, 5) / close), subindustry)
```

## 6. Pitfalls

- Mistaking "high Sharpe" for "new alpha": inspect factor exposures.
- Estimating beta from little data: very noisy; usually shrunk toward 1.
- Over-neutralizing (too many factors) can erase the real signal too.
- Forgetting factor exposures change over time.

## 7. Quick check

```quiz
? An alpha long small caps and short large caps has a Sharpe of 1.5. The first question to ask?
+ Does the profit come from the known size factor?
- Should truncation increase?
- Should it switch to delay 0?
> If it is just the size factor, the alpha is not new and carries factor risk.

? What condition defines a factor-neutral book?
- $\sum_i w_i=1$
+ $w^\top B=0$: zero exposure to every factor
- All weights positive
> Then PnL is only the specific part w^T u.

? How is a stock's beta defined?
+ $\Cov(r_i,r_m)/\Var(r_m)$
- $\Corr(r_i,r_m)$
- $\sigma_i/\sigma_m$
> Beta is the slope of the stock's returns regressed on the market's.
```

## 8. Further reading

- [CFA Institute: Analysis of Active Portfolio Management](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/analysis-active-portfolio-management).
- [MIT 18.S096](https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/): factor model lectures.
- [machine-learning-for-trading](https://github.com/stefan-jansen/machine-learning-for-trading): factor models and Fama–MacBeth.
