---
id: eval-portfolio
module: m8
order: 5
minutes: 35
terms: portfolio-construction, alpha-correlation, mean-variance, risk-model, super-alpha, covariance-matrix, self-correlation
vi.title: Kết hợp alpha thành danh mục
en.title: Combining alphas into a portfolio
vi.summary: Vì sao nhiều alpha tương quan thấp có giá trị hơn một alpha xuất sắc, cách kết hợp (trung bình đều, theo rủi ro, tối ưu trung bình–phương sai) và vì sao self-correlation quan trọng với một consultant.
en.summary: Why many weakly correlated alphas beat one brilliant alpha, how to combine them (equal weight, risk parity, mean–variance) and why self-correlation matters to a consultant.
---
::: vi
## 1. Bản chất

WorldQuant không cần một alpha hoàn hảo; họ cần **rất nhiều alpha khác nhau**. Bài 101 Formulaic Alphas cho biết tương quan cặp trung bình của 101 alpha thật chỉ 15,9%. Khi kết hợp nhiều alpha tương quan thấp, nhiễu của chúng triệt tiêu nhau còn lợi thế cộng dồn: Sharpe của tổ hợp cao hơn hẳn Sharpe từng alpha.

Đây là lý do kiểm tra self-correlation tồn tại, và lý do tính năng SuperAlpha (theo trang consultant, dành cho consultant) xoay quanh việc kết hợp alpha.

## 2. Cách hoạt động

Ba cách kết hợp phổ biến, từ đơn giản đến phức tạp:
1. **Trung bình đều** các alpha đã chuẩn hoá: đơn giản, bền, khó overfit.
2. **Theo rủi ro**: trọng số tỷ lệ nghịch với volatility PnL của từng alpha.
3. **Tối ưu trung bình–phương sai**: trọng số $\propto\Sigma^{-1}\mu$, tối ưu trong mẫu nhưng rất nhạy sai số ước lượng.

Thực tế, trung bình đều hoặc theo rủi ro thường thắng tối ưu “đầy đủ” ngoài mẫu khi số alpha lớn và dữ liệu ít.

## 3. Toán

$N$ alpha cùng Sharpe $S$, cùng volatility, tương quan cặp $\rho$. Trung bình đều có Sharpe:

$$\mathrm{SR}_{\text{tổ hợp}}=S\sqrt{\frac{N}{1+(N-1)\rho}}$$

$\rho=0$: $S\sqrt N$. $\rho=0{,}16$ và $N=100$: $S\sqrt{100/16{,}84}\approx2{,}44\,S$. $\rho\to1$: không lợi gì. Giới hạn khi $N\to\infty$ là $S/\sqrt\rho$: **tương quan, không phải số lượng, mới là giới hạn**.

Tối ưu trung bình–phương sai:

$$[[f-portfolio-variance]] \sigma_p^2=w^\top\Sigma w,\qquad w^*\propto\Sigma^{-1}\mu$$

## 4. Python

```python
import numpy as np

rng = np.random.default_rng(44)
T_in, T_out, N = 500, 2500, 40
rho, daily_sr = 0.16, 0.06                                  # each alpha: annual Sharpe ≈ 0.95
C = rho * np.ones((N, N)) + (1 - rho) * np.eye(N)
L = np.linalg.cholesky(C)
pnl = (rng.normal(size=(T_in + T_out, N)) @ L.T) * 0.01 + daily_sr * 0.01
ins, out = pnl[:T_in], pnl[T_in:]
sharpe = lambda x: np.sqrt(252) * x.mean() / x.std()

print("single alpha, out of sample:", round(np.mean([sharpe(out[:, k]) for k in range(N)]), 2))
print("equal weight, out of sample:", round(sharpe(out.mean(axis=1)), 2),
      "| theory:", round(daily_sr * np.sqrt(252) * np.sqrt(N / (1 + (N - 1) * rho)), 2))
mu, S = ins.mean(axis=0), np.cov(ins, rowvar=False)
w = np.linalg.solve(S, mu); w /= np.abs(w).sum()
print("mean-variance in sample    :", round(sharpe(ins @ w), 2))
print("mean-variance out of sample:", round(sharpe(out @ w), 2))
```

Tối ưu trung bình–phương sai trông tuyệt vời trong mẫu nhưng ngoài mẫu thường không hơn (thậm chí kém hơn) trung bình đều: nó “học” cả nhiễu của $\mu$ và $\Sigma$.

## 5. Kết nối với BRAIN

Với vai trò consultant, giá trị của bạn đến từ việc đóng góp alpha **khác** với những gì đã có. Chiến lược tốt:
- Đa dạng họ ý tưởng (bài 6.4) và bộ dữ liệu (bài 5.5).
- Kiểm tra tương quan với alpha của chính bạn trước khi nộp.
- Ưu tiên alpha có Sharpe vừa phải nhưng tương quan thấp hơn alpha Sharpe cao nhưng trùng lặp.

```brain
rank(-ts_delta(close, 5) / close) + rank(ts_mean(volume / adv20, 20)) + rank(-ts_std_dev(returns, 60))
```

Biểu thức trên là một “tổ hợp đều” của ba ý tưởng khác loại trong một alpha. Hãy so nó với từng thành phần riêng lẻ.

> [!warn]
> Cách SuperAlpha hoạt động và cách WorldQuant đo tương quan giữa alpha của các consultant không được mô tả trong nguồn công khai mà khoá này kiểm tra. Hãy đọc BRAIN Learn sau khi trở thành consultant.

## 6. Bẫy thường gặp

- Tối ưu trọng số trên cùng dữ liệu dùng để đánh giá.
- Gộp các alpha thực chất là một (tương quan 0,8) rồi tưởng mình đã đa dạng hoá.
- Bỏ qua chi phí: tổ hợp nhiều alpha turnover cao vẫn turnover cao.
- Nghĩ rằng thêm alpha luôn tốt: alpha có Sharpe âm ngoài mẫu kéo tổ hợp xuống.

## 7. Kiểm tra nhanh

```quiz
? 100 alpha cùng Sharpe S, tương quan cặp 0,16. Sharpe của trung bình đều xấp xỉ?
- 100 S
+ Khoảng 2,4 S
- S
> S·√(100/(1 + 99·0,16)) = S·√(100/16,84) ≈ 2,44 S.

? Khi số alpha tiến tới vô cùng, Sharpe tổ hợp bị giới hạn bởi gì?
+ Tương quan giữa các alpha: giới hạn S/√ρ
- Số lượng alpha
- Turnover
> Phần rủi ro chung (tương quan) không thể đa dạng hoá được.

? Vì sao tối ưu trung bình–phương sai thường kém ngoài mẫu?
+ Vì nó rất nhạy sai số ước lượng của lợi suất kỳ vọng và ma trận hiệp phương sai
- Vì công thức sai
- Vì nó luôn long-only
> Σ⁻¹μ khuếch đại nhiễu trong μ và Σ.
```

## 8. Đọc thêm

- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991): tương quan giữa 101 alpha.
- [CFA Institute: Analysis of Active Portfolio Management](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/analysis-active-portfolio-management).
- [WorldQuant BRAIN: Consultant Program](https://worldquantbrain.com/consultant): SuperAlphas trong các tính năng nâng cao.
::: en
## 1. Core idea

WorldQuant does not need one perfect alpha; it needs **many different alphas**. 101 Formulaic Alphas reports an average pairwise correlation of only 15.9% across its 101 real alphas. When many weakly correlated alphas are combined, their noise cancels while their edges add up: the combination's Sharpe far exceeds any single alpha's.

That is why the self-correlation check exists, and why the SuperAlpha feature (for consultants, per the consultant page) revolves around combining alphas.

## 2. How it works

Three common ways to combine, from simple to complex:
1. **Equal weight** of normalized alphas: simple, robust, hard to overfit.
2. **Risk-based**: weights inversely proportional to each alpha's PnL volatility.
3. **Mean–variance optimization**: weights $\propto\Sigma^{-1}\mu$, optimal in sample but very sensitive to estimation error.

In practice, equal or risk-based weighting often beats "full" optimization out of sample when there are many alphas and little data.

## 3. Mathematics

$N$ alphas with equal Sharpe $S$, equal volatility, pairwise correlation $\rho$. The equal-weight mix has Sharpe:

$$\mathrm{SR}_{\text{combo}}=S\sqrt{\frac{N}{1+(N-1)\rho}}$$

$\rho=0$: $S\sqrt N$. $\rho=0.16$ with $N=100$: $S\sqrt{100/16.84}\approx2.44\,S$. $\rho\to1$: no gain. As $N\to\infty$ the limit is $S/\sqrt\rho$: **correlation, not count, is the ceiling**.

Mean–variance optimization:

$$[[f-portfolio-variance]] \sigma_p^2=w^\top\Sigma w,\qquad w^*\propto\Sigma^{-1}\mu$$

## 4. Python

```python
import numpy as np

rng = np.random.default_rng(44)
T_in, T_out, N = 500, 2500, 40
rho, daily_sr = 0.16, 0.06                                  # each alpha: annual Sharpe ≈ 0.95
C = rho * np.ones((N, N)) + (1 - rho) * np.eye(N)
L = np.linalg.cholesky(C)
pnl = (rng.normal(size=(T_in + T_out, N)) @ L.T) * 0.01 + daily_sr * 0.01
ins, out = pnl[:T_in], pnl[T_in:]
sharpe = lambda x: np.sqrt(252) * x.mean() / x.std()

print("single alpha, out of sample:", round(np.mean([sharpe(out[:, k]) for k in range(N)]), 2))
print("equal weight, out of sample:", round(sharpe(out.mean(axis=1)), 2),
      "| theory:", round(daily_sr * np.sqrt(252) * np.sqrt(N / (1 + (N - 1) * rho)), 2))
mu, S = ins.mean(axis=0), np.cov(ins, rowvar=False)
w = np.linalg.solve(S, mu); w /= np.abs(w).sum()
print("mean-variance in sample    :", round(sharpe(ins @ w), 2))
print("mean-variance out of sample:", round(sharpe(out @ w), 2))
```

Mean–variance looks superb in sample but out of sample it usually does no better (often worse) than equal weighting: it "learns" the noise in $\mu$ and $\Sigma$.

## 5. BRAIN connection

As a consultant, your value comes from contributing alphas **different** from what already exists. Good strategy:
- Diversify idea families (lesson 6.4) and datasets (lesson 5.5).
- Check correlation with your own alphas before submitting.
- Prefer a moderate-Sharpe, low-correlation alpha over a high-Sharpe duplicate.

```brain
rank(-ts_delta(close, 5) / close) + rank(ts_mean(volume / adv20, 20)) + rank(-ts_std_dev(returns, 60))
```

This expression is an "equal-weight mix" of three different ideas in one alpha. Compare it with each component alone.

> [!warn]
> How SuperAlphas work and how WorldQuant measures correlation across consultants' alphas are not described in the public sources checked for this course. Read BRAIN Learn once you are a consultant.

## 6. Pitfalls

- Optimizing weights on the same data used for evaluation.
- Combining alphas that are really one (correlation 0.8) and believing you diversified.
- Ignoring costs: a mix of high-turnover alphas is still high-turnover.
- Thinking more alphas always help: an alpha with negative out-of-sample Sharpe drags the mix down.

## 7. Quick check

```quiz
? 100 alphas with equal Sharpe S and pairwise correlation 0.16. Sharpe of the equal-weight mix?
- 100 S
+ About 2.4 S
- S
> S·√(100/(1 + 99·0.16)) = S·√(100/16.84) ≈ 2.44 S.

? As the number of alphas goes to infinity, what caps the combined Sharpe?
+ The correlation between alphas: the limit is S/√ρ
- The number of alphas
- Turnover
> Shared risk (correlation) cannot be diversified away.

? Why does mean–variance optimization often disappoint out of sample?
+ It is very sensitive to estimation error in expected returns and the covariance matrix
- The formula is wrong
- It is always long-only
> Σ⁻¹μ amplifies the noise in μ and Σ.
```

## 8. Further reading

- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991): correlations among the 101 alphas.
- [CFA Institute: Analysis of Active Portfolio Management](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/analysis-active-portfolio-management).
- [WorldQuant BRAIN: Consultant Program](https://worldquantbrain.com/consultant): SuperAlphas among the advanced features.
