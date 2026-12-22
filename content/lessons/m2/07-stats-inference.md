---
id: stats-inference
module: m2
order: 7
minutes: 35
terms: estimator, standard-error, confidence-interval, hypothesis-test, p-value, t-statistic, multiple-testing, sample-population
vi.title: Suy luận thống kê: sai số chuẩn, t-stat và kiểm định bội
en.title: Statistical inference: standard errors, t-stats and multiple testing
vi.summary: Một Sharpe hay một IC đẹp có thật hay chỉ là may rủi? Sai số chuẩn, khoảng tin cậy, p-value và vấn đề lớn nhất của nghiên cứu alpha: thử quá nhiều.
en.summary: Is a nice Sharpe or IC real or luck? Standard errors, confidence intervals, p-values and the biggest problem in alpha research: trying too many things.
---
::: vi
## 1. Bản chất

Mọi con số từ backtest (Sharpe, IC trung bình) là **ước lượng từ một mẫu**. Nếu lịch sử diễn ra hơi khác, con số đã khác. Suy luận thống kê đo độ chắc chắn của ước lượng và hỏi: kết quả này có thể giải thích bằng may rủi không?

## 2. Cách hoạt động

1. Đặt giả thuyết không $H_0$: “alpha không có lợi thế” (IC trung bình = 0, lợi suất trung bình = 0).
2. Tính thống kê kiểm định: $t$ = ước lượng / sai số chuẩn.
3. p-value: xác suất thấy $|t|$ lớn như vậy nếu $H_0$ đúng.
4. **Hiệu chỉnh cho số lần thử**: nếu bạn đã thử 200 biến thể, p-value của biến thể tốt nhất vô nghĩa nếu không hiệu chỉnh.

## 3. Toán

Sai số chuẩn và thống kê t của trung bình:

$$[[f-standard-error]] \mathrm{SE}(\bar{x})=\frac{s}{\sqrt{n}}$$

$$[[f-t-stat]] t=\frac{\bar{x}-\mu_0}{s/\sqrt{n}}$$

Với lợi suất ngày độc lập, thống kê t của lợi suất trung bình liên hệ trực tiếp với Sharpe:

$$t\approx\mathrm{SR}_{\text{năm}}\times\sqrt{\text{số năm}}$$

Khoảng tin cậy 95%: $\bar{x}\pm1{,}96\,\mathrm{SE}$.

**Kiểm định bội**: thử $m$ alpha vô dụng độc lập ở mức 5%, xác suất ít nhất một alpha “có ý nghĩa” là $1-0{,}95^m$; với $m=100$ là 99,4%. Hiệu chỉnh Bonferroni dùng ngưỡng $0{,}05/m$. Harvey, Liu và Zhu (2016) đề xuất ngưỡng $t>3$ cho nghiên cứu nhân tố.

## 4. Python

```python
import numpy as np
from scipy import stats

rng = np.random.default_rng(12)
years, n_alphas = 5, 200
days = 252 * years
pnl = rng.normal(0, 0.01, size=(n_alphas, days))          # 200 alphas with NO edge

sharpe = np.sqrt(252) * pnl.mean(axis=1) / pnl.std(axis=1, ddof=1)
t = pnl.mean(axis=1) / (pnl.std(axis=1, ddof=1) / np.sqrt(days))
p = 2 * stats.t.sf(np.abs(t), df=days - 1)

best = sharpe.argmax()
print(f"best Sharpe among useless alphas: {sharpe[best]:.2f}, t={t[best]:.2f}, p={p[best]:.4f}")
print("count with p<0.05:", int((p < 0.05).sum()), "of", n_alphas)
print("Bonferroni threshold:", 0.05 / n_alphas, "-> survivors:", int((p < 0.05 / n_alphas).sum()))
print("check t ≈ SR*sqrt(years):", round(sharpe[best] * np.sqrt(years), 2))
```

Kết quả điển hình: trong 200 alpha **không có lợi thế**, alpha tốt nhất vẫn có Sharpe khoảng 1,2 trong 5 năm và p < 0,01. Sau hiệu chỉnh Bonferroni, không alpha nào còn lại.

## 5. Kết nối với BRAIN

Đây là bài quan trọng nhất cho người nộp alpha hàng loạt. Mỗi lần mô phỏng là một lần thử. Ngưỡng Sharpe khi nộp (nguồn cộng đồng nêu 1,25 cho delay-1) không tự bảo vệ bạn khỏi việc chọn ra may rủi nếu bạn thử hàng trăm biến thể nhỏ của cùng một ý tưởng.

> [!tip]
> Thói quen tốt: viết giả thuyết **trước** khi mô phỏng; ghi mọi biến thể vào nhật ký; ưu tiên ý tưởng có lý do kinh tế; kiểm tra alpha trên giai đoạn và vũ trụ khác trước khi nộp.

```brain
rank(-ts_delta(close, 5))
```

Nếu biến thể 5 ngày tốt mà 4 và 6 ngày tệ hẳn, khả năng cao bạn đang nhìn thấy nhiễu.

## 6. Bẫy thường gặp

- Hiểu p-value là “xác suất alpha vô dụng”: sai, đó là xác suất thấy dữ liệu như vậy **nếu** alpha vô dụng.
- Tính t-stat với lợi suất có tự tương quan như thể độc lập: sai số chuẩn bị đánh giá thấp.
- Báo cáo kết quả tốt nhất mà không nói đã thử bao nhiêu lần.

## 7. Kiểm tra nhanh

```quiz
? Sharpe năm 1,0 duy trì 4 năm (lợi suất ngày độc lập) cho t-stat khoảng bao nhiêu?
- 4
+ 2
- 0,25
> t ≈ SR × √(số năm) = 1,0 × √4 = 2.

? Thử 100 alpha vô dụng độc lập ở mức ý nghĩa 5%, xác suất ít nhất một alpha “có ý nghĩa” là bao nhiêu?
- 5%
- 50%
+ Khoảng 99%
> 1 − 0,95¹⁰⁰ ≈ 0,994.

? Phát biểu nào đúng về p-value?
- Là xác suất giả thuyết không đúng
+ Là xác suất thấy kết quả cực đoan như vậy hoặc hơn nếu giả thuyết không đúng
- Càng lớn càng chứng tỏ alpha tốt
> p-value tính dưới giả định H0 đúng; nó không phải xác suất của H0.
```

## 8. Đọc thêm

- [Computational and Inferential Thinking](https://www.inferentialthinking.com/): kiểm định giả thuyết bằng mô phỏng.
- [The Deflated Sharpe Ratio](https://www.davidhbailey.com/dhbpapers/deflated-sharpe.pdf): hiệu chỉnh Sharpe cho số lần thử.
- Bài sau trong mạch này: [8.3 Độ bền và overfitting](#eval-robustness).
::: en
## 1. Core idea

Every backtest number (Sharpe, mean IC) is an **estimate from one sample**. Had history played out slightly differently, the number would differ. Statistical inference measures how sure we can be and asks: could luck explain this result?

## 2. How it works

1. State the null $H_0$: "the alpha has no edge" (mean IC = 0, mean return = 0).
2. Compute a test statistic: $t$ = estimate / standard error.
3. p-value: the probability of a $|t|$ this large if $H_0$ were true.
4. **Correct for the number of trials**: after 200 variants, the best one's p-value means nothing uncorrected.

## 3. Mathematics

Standard error and t-statistic of a mean:

$$[[f-standard-error]] \mathrm{SE}(\bar{x})=\frac{s}{\sqrt{n}}$$

$$[[f-t-stat]] t=\frac{\bar{x}-\mu_0}{s/\sqrt{n}}$$

With independent daily returns, the t-statistic of the mean return ties directly to Sharpe:

$$t\approx\mathrm{SR}_{\text{annual}}\times\sqrt{\text{years}}$$

95% confidence interval: $\bar{x}\pm1.96\,\mathrm{SE}$.

**Multiple testing**: test $m$ independent useless alphas at 5% and the chance that at least one looks "significant" is $1-0.95^m$; for $m=100$ that is 99.4%. Bonferroni uses a $0.05/m$ threshold. Harvey, Liu and Zhu (2016) argue for $t>3$ in factor research.

## 4. Python

```python
import numpy as np
from scipy import stats

rng = np.random.default_rng(12)
years, n_alphas = 5, 200
days = 252 * years
pnl = rng.normal(0, 0.01, size=(n_alphas, days))          # 200 alphas with NO edge

sharpe = np.sqrt(252) * pnl.mean(axis=1) / pnl.std(axis=1, ddof=1)
t = pnl.mean(axis=1) / (pnl.std(axis=1, ddof=1) / np.sqrt(days))
p = 2 * stats.t.sf(np.abs(t), df=days - 1)

best = sharpe.argmax()
print(f"best Sharpe among useless alphas: {sharpe[best]:.2f}, t={t[best]:.2f}, p={p[best]:.4f}")
print("count with p<0.05:", int((p < 0.05).sum()), "of", n_alphas)
print("Bonferroni threshold:", 0.05 / n_alphas, "-> survivors:", int((p < 0.05 / n_alphas).sum()))
print("check t ≈ SR*sqrt(years):", round(sharpe[best] * np.sqrt(years), 2))
```

A typical run: among 200 alphas **with no edge**, the best still shows a Sharpe around 1.2 over 5 years with p < 0.01. After the Bonferroni correction none survive.

## 5. BRAIN connection

This is the most important lesson for anyone submitting alphas at scale. Every simulation is a trial. The submission Sharpe bar (community sources quote 1.25 for delay-1) does not protect you from selecting luck if you try hundreds of tiny variants of one idea.

> [!tip]
> Good habits: write the hypothesis **before** simulating; log every variant; prefer ideas with an economic reason; check the alpha on other periods and universes before submitting.

```brain
rank(-ts_delta(close, 5))
```

If the 5-day version is good but 4 and 6 days are much worse, you are probably looking at noise.

## 6. Pitfalls

- Reading a p-value as "the probability the alpha is useless": wrong; it is the probability of such data **if** the alpha were useless.
- Computing t-stats on autocorrelated returns as if independent: the standard error is understated.
- Reporting the best result without saying how many were tried.

## 7. Quick check

```quiz
? An annual Sharpe of 1.0 held for 4 years (independent daily returns) gives a t-stat of about?
- 4
+ 2
- 0.25
> t ≈ SR × √years = 1.0 × √4 = 2.

? Testing 100 independent useless alphas at 5%, what is the chance at least one looks "significant"?
- 5%
- 50%
+ About 99%
> 1 − 0.95¹⁰⁰ ≈ 0.994.

? Which statement about p-values is right?
- It is the probability the null is true
+ It is the probability of a result at least this extreme if the null were true
- The larger it is, the better the alpha
> A p-value is computed assuming H0 holds; it is not the probability of H0.
```

## 8. Further reading

- [Computational and Inferential Thinking](https://www.inferentialthinking.com/): hypothesis testing by simulation.
- [The Deflated Sharpe Ratio](https://www.davidhbailey.com/dhbpapers/deflated-sharpe.pdf): correcting Sharpe for the number of trials.
- Later in this thread: [8.3 Robustness and overfitting](#eval-robustness).
