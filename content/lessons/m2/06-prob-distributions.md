---
id: prob-distributions
module: m2
order: 6
minutes: 30
terms: random-variable, expectation, normal-distribution, fat-tails, skewness, law-of-large-numbers, central-limit-theorem
vi.title: Biến ngẫu nhiên, phân phối và đuôi dày
en.title: Random variables, distributions and fat tails
vi.summary: Lợi suất là biến ngẫu nhiên; phân phối chuẩn là điểm khởi đầu tiện lợi nhưng sai ở phần đuôi. Luật số lớn và định lý giới hạn trung tâm giải thích vì sao lợi thế nhỏ vẫn có giá trị.
en.summary: Returns are random variables; the normal distribution is a convenient start but wrong in the tails. The law of large numbers and the CLT explain why a small edge is still valuable.
---
::: vi
## 1. Bản chất

Lợi suất ngày mai của một cổ phiếu là **biến ngẫu nhiên**: không biết trước giá trị, nhưng mô tả được bằng phân phối (trung bình, độ phân tán, hình dạng). Một alpha là một dự báo về **kỳ vọng có điều kiện** $\E[r_{t+1}\mid\text{thông tin tại }t]$, cụ thể hơn là dự báo thứ tự của các kỳ vọng đó giữa các cổ phiếu.

## 2. Cách hoạt động

- **Phân phối chuẩn** $\mathcal N(\mu,\sigma^2)$: hình chuông, 95% giá trị trong $\mu\pm1{,}96\sigma$.
- **Đuôi dày**: lợi suất thật có nhiều ngày cực đoan hơn phân phối chuẩn dự đoán. Độ nhọn (kurtosis) của lợi suất ngày cổ phiếu thường lớn hơn 3 rất nhiều.
- **Độ lệch**: nhiều chiến lược có lãi nhỏ đều đặn và thỉnh thoảng lỗ lớn (skew âm).
- **Luật số lớn**: trung bình của nhiều quan sát độc lập tiến về kỳ vọng.
- **Định lý giới hạn trung tâm (CLT)**: trung bình đó có phân phối xấp xỉ chuẩn với độ lệch chuẩn $\sigma/\sqrt n$, dù dữ liệu gốc không chuẩn.

## 3. Toán

Mật độ phân phối chuẩn:

$$f(x)=\frac{1}{\sigma\sqrt{2\pi}}\exp\!\Big(-\frac{(x-\mu)^2}{2\sigma^2}\Big)$$

Độ nhọn (kurtosis) và độ lệch (skewness):

$$\text{skew}=\E\Big[\Big(\tfrac{X-\mu}{\sigma}\Big)^3\Big],\qquad \text{kurt}=\E\Big[\Big(\tfrac{X-\mu}{\sigma}\Big)^4\Big]\ (=3\text{ với phân phối chuẩn})$$

CLT:

$$\frac{\bar X_n-\mu}{\sigma/\sqrt n}\xrightarrow{d}\mathcal N(0,1)$$

Hệ quả cho alpha: nếu mỗi ngày lợi thế trung bình là $\mu$ và nhiễu là $\sigma$, sau $n$ ngày tỷ lệ “tín hiệu/nhiễu” của tổng PnL tăng theo $\sqrt n$. Lợi thế nhỏ cần thời gian và độ rộng để lộ ra.

## 4. Python

```python
import numpy as np
from scipy import stats

rng = np.random.default_rng(10)
normal = rng.normal(0, 0.01, 100_000)
fat = stats.t.rvs(df=3, size=100_000, random_state=10) * 0.01 / np.sqrt(3)   # same variance, fat tails

for name, x in [("normal", normal), ("student-t(3)", fat)]:
    z = (x - x.mean()) / x.std()
    print(f"{name:13s} kurtosis={stats.kurtosis(x, fisher=False):6.1f}  "
          f"share of |z|>4: {np.mean(np.abs(z) > 4):.5f}")

edge, noise, days = 0.0005, 0.01, np.array([20, 250, 2500])
print("t-stat of mean PnL after n days:", np.round(edge / (noise / np.sqrt(days)), 2))
```

Cùng phương sai, phân phối Student-t có số ngày “trên 4 độ lệch chuẩn” nhiều hơn khoảng 100 lần so với phân phối chuẩn.

## 5. Kết nối với BRAIN

- Đuôi dày là lý do `rank()` và cắt đuôi phổ biến: chúng giảm ảnh hưởng của vài cổ phiếu cực đoan lên trọng số.
- Sharpe cao nhưng skew âm nặng có thể che giấu rủi ro sụp; hãy nhìn đường PnL và drawdown, không chỉ Sharpe.
- Luật số lớn và độ rộng: cùng một ý tưởng áp dụng cho TOP3000 thường ổn định hơn TOP200 vì có nhiều “lần đặt cược” hơn mỗi ngày.

```brain
rank(ts_mean(returns, 5))
```

## 6. Bẫy thường gặp

- Giả định phân phối chuẩn khi tính rủi ro đuôi (VaR) cho lợi suất cổ phiếu.
- Dùng trung bình mẫu nhỏ làm kỳ vọng: 20 ngày dữ liệu cho t-stat rất thấp với lợi thế thực tế.
- Quên rằng CLT cần quan sát **độc lập**: lợi suất có tự tương quan hoặc PnL các cổ phiếu tương quan làm hội tụ chậm hơn.

## 7. Kiểm tra nhanh

```quiz
? Kurtosis (không trừ 3) của phân phối chuẩn bằng bao nhiêu?
- 0
+ 3
- 1
> Phân phối chuẩn có kurtosis 3; excess kurtosis (trừ 3) bằng 0.

? Lợi thế trung bình 0,05%/ngày, nhiễu 1%/ngày, sau bao lâu t-stat của PnL trung bình đạt khoảng 2,5?
- 20 ngày
+ Khoảng 2500 ngày (≈ 10 năm)
- 1 ngày
> t = 0,0005 / (0,01/√n); t ≈ 2,5 khi √n ≈ 50, tức n ≈ 2500.

? Vì sao rank() hữu ích với lợi suất đuôi dày?
+ Nó giới hạn ảnh hưởng của giá trị cực đoan, chỉ giữ thứ tự
- Nó làm phân phối thành chuẩn chính xác
- Nó loại bỏ mọi cổ phiếu ngoại lai khỏi vũ trụ
> Sau rank, cổ phiếu cực đoan chỉ là “hạng cao nhất”, không chiếm trọng số khổng lồ.
```

## 8. Đọc thêm

- [Seeing Theory](https://seeing-theory.brown.edu/): Probability Distributions, Central Limit Theorem (có hình động).
- [MIT 18.S096](https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/): bài về phân phối lợi suất.
- [Computational and Inferential Thinking](https://www.inferentialthinking.com/): suy luận bằng mô phỏng.
::: en
## 1. Core idea

Tomorrow's return of a stock is a **random variable**: its value is unknown, but its distribution (centre, spread, shape) can be described. An alpha forecasts the **conditional expectation** $\E[r_{t+1}\mid\text{information at }t]$, or more precisely the ordering of those expectations across stocks.

## 2. How it works

- **Normal distribution** $\mathcal N(\mu,\sigma^2)$: bell-shaped, 95% of values within $\mu\pm1.96\sigma$.
- **Fat tails**: real returns have many more extreme days than the normal predicts. Daily stock-return kurtosis is usually far above 3.
- **Skewness**: many strategies earn small steady gains with occasional large losses (negative skew).
- **Law of large numbers**: the average of many independent observations approaches the expectation.
- **Central limit theorem (CLT)**: that average is approximately normal with standard deviation $\sigma/\sqrt n$, even if the data is not.

## 3. Mathematics

Normal density:

$$f(x)=\frac{1}{\sigma\sqrt{2\pi}}\exp\!\Big(-\frac{(x-\mu)^2}{2\sigma^2}\Big)$$

Skewness and kurtosis:

$$\text{skew}=\E\Big[\Big(\tfrac{X-\mu}{\sigma}\Big)^3\Big],\qquad \text{kurt}=\E\Big[\Big(\tfrac{X-\mu}{\sigma}\Big)^4\Big]\ (=3\text{ for a normal})$$

CLT:

$$\frac{\bar X_n-\mu}{\sigma/\sqrt n}\xrightarrow{d}\mathcal N(0,1)$$

Consequence for alphas: with a daily edge $\mu$ and noise $\sigma$, the signal-to-noise ratio of cumulative PnL grows like $\sqrt n$. A small edge needs time and breadth to show.

## 4. Python

```python
import numpy as np
from scipy import stats

rng = np.random.default_rng(10)
normal = rng.normal(0, 0.01, 100_000)
fat = stats.t.rvs(df=3, size=100_000, random_state=10) * 0.01 / np.sqrt(3)   # same variance, fat tails

for name, x in [("normal", normal), ("student-t(3)", fat)]:
    z = (x - x.mean()) / x.std()
    print(f"{name:13s} kurtosis={stats.kurtosis(x, fisher=False):6.1f}  "
          f"share of |z|>4: {np.mean(np.abs(z) > 4):.5f}")

edge, noise, days = 0.0005, 0.01, np.array([20, 250, 2500])
print("t-stat of mean PnL after n days:", np.round(edge / (noise / np.sqrt(days)), 2))
```

With the same variance, the Student-t produces about 100 times more "beyond 4 standard deviations" days than the normal.

## 5. BRAIN connection

- Fat tails are why `rank()` and clipping are common: they limit how much a few extreme stocks drive the weights.
- A high Sharpe with heavy negative skew can hide crash risk; look at the PnL curve and drawdown, not just Sharpe.
- Law of large numbers and breadth: the same idea on TOP3000 is usually steadier than on TOP200 because it makes more "bets" per day.

```brain
rank(ts_mean(returns, 5))
```

## 6. Pitfalls

- Assuming normality when estimating tail risk (VaR) for stock returns.
- Treating a small-sample mean as the expectation: 20 days give a tiny t-stat for realistic edges.
- Forgetting the CLT needs **independent** observations: autocorrelated returns or correlated stocks converge more slowly.

## 7. Quick check

```quiz
? What is the (non-excess) kurtosis of a normal distribution?
- 0
+ 3
- 1
> The normal has kurtosis 3; excess kurtosis (minus 3) is 0.

? With a 0.05%/day edge and 1%/day noise, after how long does the mean-PnL t-stat reach about 2.5?
- 20 days
+ About 2500 days (≈ 10 years)
- 1 day
> t = 0.0005 / (0.01/√n); t ≈ 2.5 when √n ≈ 50, i.e. n ≈ 2500.

? Why is rank() useful with fat-tailed returns?
+ It caps the influence of extreme values and keeps only order
- It makes the distribution exactly normal
- It removes outlier stocks from the universe
> After ranking, an extreme stock is merely "the top rank", not a giant weight.
```

## 8. Further reading

- [Seeing Theory](https://seeing-theory.brown.edu/): Probability Distributions and the Central Limit Theorem (animated).
- [MIT 18.S096](https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/): lectures on return distributions.
- [Computational and Inferential Thinking](https://www.inferentialthinking.com/): inference by simulation.
