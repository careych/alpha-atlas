---
id: eval-robustness
module: m8
order: 3
minutes: 35
terms: overfitting, multiple-testing, deflated-sharpe-ratio, pbo, out-of-sample, sub-universe-test, self-correlation
vi.title: Độ bền của alpha: overfitting, Deflated Sharpe và PBO
en.title: Alpha robustness: overfitting, the Deflated Sharpe and PBO
vi.summary: Năm phép thử độ bền nên làm trước khi tin một alpha, và hai công cụ định lượng của Bailey và López de Prado: Deflated Sharpe Ratio và xác suất overfit backtest.
en.summary: Five robustness tests to run before trusting an alpha, and two quantitative tools from Bailey and López de Prado: the Deflated Sharpe Ratio and the probability of backtest overfitting.
---
::: vi
## 1. Bản chất

Một alpha bền là alpha mà **kết quả không phụ thuộc vào chi tiết ngẫu nhiên** của quá trình bạn tìm ra nó. Bailey và López de Prado chỉ ra rằng với dữ liệu lớn và máy tính mạnh, ta có thể thử hàng triệu chiến lược, và backtest tốt nhất gần như luôn bị thổi phồng: “leading to backtest overfitting”.

## 2. Cách hoạt động: năm phép thử độ bền

| Phép thử | Câu hỏi | Dấu hiệu xấu |
| --- | --- | --- |
| Tham số lân cận | Đổi cửa sổ ±20%, kết quả còn không? | Đỉnh nhọn ở một giá trị |
| Giai đoạn | Sharpe từng năm có ổn định? | Một năm gánh cả backtest |
| Vũ trụ con | Còn hoạt động trên cổ phiếu thanh khoản cao? | Chỉ cổ phiếu nhỏ có lời |
| Khu vực | Ý tưởng có ở thị trường khác? | Chỉ một thị trường |
| Tương quan | Có trùng alpha đã có? | Self-correlation cao |

Hai công cụ định lượng:
- **Deflated Sharpe Ratio (DSR)**: “corrects for two leading sources of performance inflation: Selection bias under multiple testing and non-Normally distributed returns”. Nó hỏi: với số lần thử của bạn và độ lệch, độ nhọn của lợi suất, Sharpe quan sát được có vượt mức kỳ vọng của may rủi không?
- **Probability of Backtest Overfitting (PBO)** dùng phương pháp CSCV: chia dữ liệu thành nhiều khối, lặp lại việc chọn cấu hình tốt nhất trên một nửa và đo thứ hạng của nó trên nửa kia.

## 3. Toán

Probabilistic Sharpe Ratio (nền của DSR), với $\widehat{\mathrm{SR}}$ ước lượng theo tần suất dữ liệu, $T$ quan sát, độ lệch $\gamma_3$, độ nhọn $\gamma_4$:

$$\mathrm{PSR}(\mathrm{SR}^*)=\Phi\!\left(\frac{(\widehat{\mathrm{SR}}-\mathrm{SR}^*)\sqrt{T-1}}{\sqrt{1-\gamma_3\widehat{\mathrm{SR}}+\frac{\gamma_4-1}{4}\widehat{\mathrm{SR}}^2}}\right)$$

DSR đặt $\mathrm{SR}^*$ bằng Sharpe lớn nhất kỳ vọng khi thử $m$ lần (công thức ở bài 6.5). DSR gần 1: Sharpe khó giải thích bằng may rủi; gần 0,5 hoặc thấp hơn: không thuyết phục.

## 4. Python

```python
import numpy as np
from scipy import stats

def expected_max_sr(m, var_sr):
    g = 0.5772156649
    return np.sqrt(var_sr) * ((1 - g) * stats.norm.ppf(1 - 1 / m) + g * stats.norm.ppf(1 - 1 / (m * np.e)))

def deflated_sharpe(daily_pnl, n_trials, var_sr_trials):
    sr = daily_pnl.mean() / daily_pnl.std(ddof=1)                 # per-day Sharpe
    T = daily_pnl.size
    g3, g4 = stats.skew(daily_pnl), stats.kurtosis(daily_pnl, fisher=False)
    sr0 = expected_max_sr(n_trials, var_sr_trials)
    z = (sr - sr0) * np.sqrt(T - 1) / np.sqrt(1 - g3 * sr + (g4 - 1) / 4 * sr**2)
    return stats.norm.cdf(z)

rng = np.random.default_rng(42)
T = 252 * 5
pnl = rng.standard_t(5, T) * 0.006 + 0.0006                         # true annual Sharpe ≈ 1.2 (this sample differs), fat tails
var_sr = 1 / T                                                      # rough variance of per-day SR across trials
for m in [1, 10, 100, 1000]:
    print(f"trials={m:5d}  annual SR={np.sqrt(252) * pnl.mean() / pnl.std():.2f}  DSR={deflated_sharpe(pnl, max(m, 2), var_sr):.3f}")
```

Cùng một chuỗi PnL: nếu đó là lần thử duy nhất, DSR cao; nếu là lần tốt nhất trong 1000 lần thử, DSR thấp hẳn.

## 5. Kết nối với BRAIN

Các kiểm tra khi nộp mà nguồn cộng đồng mô tả (sub-universe, self-correlation, ngưỡng Sharpe và Fitness) chính là các phép thử độ bền được tự động hoá. Nhưng chỉ bạn biết mình đã thử bao nhiêu biến thể, nên chỉ bạn có thể tự “deflate” kết quả của mình.

```brain
rank(-ts_delta(close, 5) / close / ts_std_dev(returns, 20))
```

Trước khi nộp biểu thức trên, hãy thử cửa sổ 4 và 6, 15 và 25; thử vũ trụ TOP1000; nhìn Sharpe từng năm.

## 6. Bẫy thường gặp

- Chỉ kiểm tra độ bền **sau** khi đã tối ưu tham số trên chính dữ liệu đó.
- Đếm thiếu số lần thử (bỏ qua các thử nghiệm “nháp”).
- Coi kiểm tra của nền tảng là đủ.
- Đổ lỗi cho “thị trường thay đổi” mỗi khi alpha hỏng ngoài mẫu, thay vì nghi ngờ overfit.

## 7. Kiểm tra nhanh

```quiz
? Deflated Sharpe Ratio hiệu chỉnh hai nguồn thổi phồng nào?
+ Thiên lệch chọn lọc khi thử nhiều lần và lợi suất không phân phối chuẩn
- Phí giao dịch và thuế
- Turnover và drawdown
> Đúng như tóm tắt của Bailey và López de Prado (2014).

? Cùng một chuỗi PnL, DSR thay đổi thế nào khi số lần thử tăng từ 1 lên 1000?
- Tăng
+ Giảm mạnh
- Không đổi
> Ngưỡng may rủi (Sharpe lớn nhất kỳ vọng) tăng theo số lần thử.

? Alpha tốt ở cửa sổ 10 nhưng âm ở cửa sổ 8 và 12. Kết luận hợp lý?
- Chọn cửa sổ 10 và nộp
+ Có khả năng cao là overfit; hiệu quả thật hiếm khi nhạy như vậy
- Thử thêm cửa sổ 9 và 11 rồi chọn tốt nhất
> Độ nhạy cao với tham số là dấu hiệu kinh điển của overfitting.
```

## 8. Đọc thêm

- [The Deflated Sharpe Ratio](https://www.davidhbailey.com/dhbpapers/deflated-sharpe.pdf) (Bailey & López de Prado, 2014).
- [The Probability of Backtest Overfitting](https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf) (Bailey, Borwein, López de Prado, Zhu).
- Bài liên quan: [2.7 Suy luận thống kê](#stats-inference), [6.5 Quy trình nghiên cứu](#alpha-research-workflow).
::: en
## 1. Core idea

A robust alpha is one whose **results do not hinge on random details** of how you found it. Bailey and López de Prado show that with big data and fast computers we can try millions of strategies, and the best backtest is almost always inflated: "leading to backtest overfitting".

## 2. How it works: five robustness tests

| Test | Question | Bad sign |
| --- | --- | --- |
| Neighbouring parameters | Do results survive ±20% window changes? | A sharp peak at one value |
| Periods | Is Sharpe stable year by year? | One year carries the whole backtest |
| Sub-universe | Does it work on liquid stocks? | Only small caps pay |
| Region | Does the idea exist in other markets? | One market only |
| Correlation | Does it duplicate existing alphas? | High self-correlation |

Two quantitative tools:
- **Deflated Sharpe Ratio (DSR)**: it "corrects for two leading sources of performance inflation: Selection bias under multiple testing and non-Normally distributed returns". It asks: given your number of trials and the skew and kurtosis of returns, does the observed Sharpe beat what luck would deliver?
- **Probability of Backtest Overfitting (PBO)** uses CSCV: split the data into blocks, repeatedly pick the best configuration on one half, and measure its rank on the other half.

## 3. Mathematics

The Probabilistic Sharpe Ratio (the basis of the DSR), with $\widehat{\mathrm{SR}}$ estimated at the data frequency, $T$ observations, skewness $\gamma_3$ and kurtosis $\gamma_4$:

$$\mathrm{PSR}(\mathrm{SR}^*)=\Phi\!\left(\frac{(\widehat{\mathrm{SR}}-\mathrm{SR}^*)\sqrt{T-1}}{\sqrt{1-\gamma_3\widehat{\mathrm{SR}}+\frac{\gamma_4-1}{4}\widehat{\mathrm{SR}}^2}}\right)$$

The DSR sets $\mathrm{SR}^*$ to the expected maximum Sharpe of $m$ trials (formula in lesson 6.5). A DSR near 1: hard to explain by luck; near 0.5 or below: unconvincing.

## 4. Python

```python
import numpy as np
from scipy import stats

def expected_max_sr(m, var_sr):
    g = 0.5772156649
    return np.sqrt(var_sr) * ((1 - g) * stats.norm.ppf(1 - 1 / m) + g * stats.norm.ppf(1 - 1 / (m * np.e)))

def deflated_sharpe(daily_pnl, n_trials, var_sr_trials):
    sr = daily_pnl.mean() / daily_pnl.std(ddof=1)                 # per-day Sharpe
    T = daily_pnl.size
    g3, g4 = stats.skew(daily_pnl), stats.kurtosis(daily_pnl, fisher=False)
    sr0 = expected_max_sr(n_trials, var_sr_trials)
    z = (sr - sr0) * np.sqrt(T - 1) / np.sqrt(1 - g3 * sr + (g4 - 1) / 4 * sr**2)
    return stats.norm.cdf(z)

rng = np.random.default_rng(42)
T = 252 * 5
pnl = rng.standard_t(5, T) * 0.006 + 0.0006                         # true annual Sharpe ≈ 1.2 (this sample differs), fat tails
var_sr = 1 / T                                                      # rough variance of per-day SR across trials
for m in [1, 10, 100, 1000]:
    print(f"trials={m:5d}  annual SR={np.sqrt(252) * pnl.mean() / pnl.std():.2f}  DSR={deflated_sharpe(pnl, max(m, 2), var_sr):.3f}")
```

The same PnL series: as your only trial its DSR is high; as the best of 1000 trials its DSR drops sharply.

## 5. BRAIN connection

The submission checks community sources describe (sub-universe, self-correlation, Sharpe and Fitness bars) are automated robustness tests. But only you know how many variants you tried, so only you can "deflate" your own results.

```brain
rank(-ts_delta(close, 5) / close / ts_std_dev(returns, 20))
```

Before submitting this, try windows 4 and 6, 15 and 25; try the TOP1000 universe; look at Sharpe year by year.

## 6. Pitfalls

- Testing robustness only **after** tuning parameters on the same data.
- Under-counting trials (ignoring "scratch" experiments).
- Treating the platform's checks as sufficient.
- Blaming "the market changed" whenever an alpha fails out of sample instead of suspecting overfitting.

## 7. Quick check

```quiz
? Which two sources of inflation does the Deflated Sharpe Ratio correct?
+ Selection bias from multiple testing and non-normal returns
- Trading costs and taxes
- Turnover and drawdown
> Exactly as Bailey and López de Prado (2014) summarize it.

? For the same PnL series, how does the DSR change as trials grow from 1 to 1000?
- It rises
+ It falls sharply
- It stays the same
> The luck threshold (expected maximum Sharpe) rises with the number of trials.

? An alpha is good at window 10 but negative at 8 and 12. Sensible conclusion?
- Pick window 10 and submit
+ Very likely overfit; real effects are rarely that sensitive
- Try 9 and 11 too and pick the best
> High parameter sensitivity is the classic overfitting signature.
```

## 8. Further reading

- [The Deflated Sharpe Ratio](https://www.davidhbailey.com/dhbpapers/deflated-sharpe.pdf) (Bailey & López de Prado, 2014).
- [The Probability of Backtest Overfitting](https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf) (Bailey, Borwein, López de Prado, Zhu).
- Related: [2.7 Statistical inference](#stats-inference), [6.5 Research workflow](#alpha-research-workflow).
