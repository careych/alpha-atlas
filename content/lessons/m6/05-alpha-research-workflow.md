---
id: alpha-research-workflow
module: m6
order: 5
minutes: 30
terms: submission-criteria, self-correlation, sub-universe-test, multiple-testing, out-of-sample, iqc
vi.title: Quy trình nghiên cứu alpha và nhật ký thử nghiệm
en.title: The alpha research workflow and the trial log
vi.summary: Một vòng lặp nghiên cứu có kỷ luật từ giả thuyết đến nộp alpha, bảng kiểm trước khi nộp, và mẫu nhật ký giúp bạn trung thực với chính mình.
en.summary: A disciplined loop from hypothesis to submission, a pre-submission checklist, and a log template that keeps you honest with yourself.
---
::: vi
## 1. Bản chất

Người nộp được nhiều alpha tốt không phải người thử nhiều nhất, mà là người **học được nhiều nhất từ mỗi lần thử**. Quy trình có kỷ luật biến mỗi mô phỏng thành dữ liệu về thị trường, thay vì một lần quay số.

## 2. Cách hoạt động: vòng lặp 6 bước

1. **Giả thuyết**: một câu, có dấu kỳ vọng và lý do kinh tế.
2. **Biểu thức đơn giản nhất** thể hiện giả thuyết.
3. **Mô phỏng** với bộ cấu hình cố định của bạn.
4. **Chẩn đoán**: đường PnL (đều hay dồn vào vài giai đoạn?), turnover, Sharpe theo năm, drawdown.
5. **Cải tiến có lý do**: trung hoà, chuẩn hoá theo volatility, làm mượt, kết hợp với ý tưởng khác loại. Mỗi thay đổi ghi lại.
6. **Kiểm tra độ bền** trước khi nộp: tham số lân cận, vũ trụ khác, giai đoạn khác.

### Bảng kiểm trước khi nộp

- [ ] Có câu chuyện kinh tế viết ra trước khi mô phỏng.
- [ ] Kết quả ổn định khi đổi cửa sổ ±20%.
- [ ] Không dựa vào vài cổ phiếu hoặc vài ngày (xem PnL, trọng số tối đa).
- [ ] Đạt các kiểm tra nộp mà BRAIN hiển thị (Sharpe, Fitness, Turnover, self-correlation, sub-universe…).
- [ ] Đã ghi tổng số biến thể đã thử cho ý tưởng này.

> [!warn]
> Ngưỡng nộp cụ thể (nguồn cộng đồng nêu Sharpe > 1,25, Fitness > 1,0, Turnover 1%–70% cho delay-1) có thể thay đổi theo khu vực, delay và thời gian. Bảng kiểm tra hiện ra sau mỗi mô phỏng trên BRAIN là nguồn đúng nhất.

## 3. Toán: chi phí của việc thử

Nếu thử $m$ biến thể độc lập không có lợi thế, mỗi Sharpe năm ước lượng có độ lệch chuẩn khoảng $1/\sqrt{\text{số năm}}$. Bailey và López de Prado (2014, bài Deflated Sharpe Ratio) cho xấp xỉ Sharpe lớn nhất kỳ vọng:

$$\E\Big[\max_{k\le m}\widehat{\mathrm{SR}}_k\Big]\approx\frac{1}{\sqrt{\text{số năm}}}\Big[(1-\gamma)\,\Phi^{-1}\big(1-\tfrac{1}{m}\big)+\gamma\,\Phi^{-1}\big(1-\tfrac{1}{m e}\big)\Big]$$

với $\gamma\approx0{,}5772$ (hằng số Euler–Mascheroni). Với $m=100$: khoảng 1,13 trên 5 năm dữ liệu, khoảng 1,46 trên 3 năm. Tức là chỉ bằng may rủi, biến thể tốt nhất đã sát hoặc vượt ngưỡng Sharpe 1,25. Các biến thể của cùng một ý tưởng tương quan với nhau nên “số lần thử hiệu dụng” nhỏ hơn $m$, nhưng thông điệp vẫn đúng.

## 4. Python

```python
import numpy as np
import pandas as pd
from scipy.stats import norm

def expected_max_sr(m, years):
    """Bailey & López de Prado (2014): expected best Sharpe among m useless trials."""
    g = 0.5772156649
    z = (1 - g) * norm.ppf(1 - 1 / m) + g * norm.ppf(1 - 1 / (m * np.e))
    return z / np.sqrt(years)

rng = np.random.default_rng(34)
years = 5
for m in [10, 100, 1000]:
    sr = rng.normal(0, 1 / np.sqrt(years), size=(2000, m)).max(axis=1)     # best Sharpe of m useless trials
    print(f"m={m:5d}: simulated E[max SR]={sr.mean():.2f}  formula={expected_max_sr(m, years):.2f}")

log = pd.DataFrame([
    {"date": "2026-12-22", "idea": "5d reversal", "expr": "rank(-ts_delta(close,5)/close)", "settings": "USA/TOP3000/D1/subind/decay4",
     "sharpe": 1.1, "turnover": 0.55, "fitness": 0.7, "decision": "add vol scaling", "trial_no": 1},
    {"date": "2026-12-22", "idea": "5d reversal", "expr": "rank(-ts_delta(close,5)/close/ts_std_dev(returns,20))", "settings": "same",
     "sharpe": 1.3, "turnover": 0.52, "fitness": 0.85, "decision": "check windows 4 and 6", "trial_no": 2},
])
print(log[["idea", "trial_no", "sharpe", "decision"]])
```

Các con số trong nhật ký mẫu là ví dụ minh hoạ cách ghi, không phải kết quả thật.

## 5. Kết nối với BRAIN

Thể lệ IQC 2026 nói alpha được tính điểm khi “qualify for out-of-sample testing”, và việc “deliberate introduction of noise to subvert our scoring” có thể bị loại. Nói cách khác, nền tảng thưởng cho alpha **thật**, không phải alpha được làm đẹp. Quy trình trên chính là cách tạo ra alpha thật.

```brain
rank(-ts_delta(close, 5) / close / ts_std_dev(returns, 20))
```

## 6. Bẫy thường gặp

- Không ghi lại thử nghiệm thất bại: về sau tưởng mình thử ít hơn thực tế.
- Đổi nhiều thứ một lúc.
- Bỏ qua đường PnL, chỉ nhìn Sharpe tổng.
- Nộp nhiều biến thể gần giống nhau: self-correlation cao, không thêm giá trị.

## 7. Kiểm tra nhanh

```quiz
? Thử 100 biến thể vô dụng trên 5 năm dữ liệu, Sharpe lớn nhất kỳ vọng khoảng bao nhiêu?
- 0
+ Khoảng 1,1
- Khoảng 5
> Theo công thức của Bailey và López de Prado: khoảng 2,53/√5 ≈ 1,13, sát ngưỡng 1,25 chỉ bằng may rủi.

? Bước nào nên làm **trước** khi mô phỏng một ý tưởng?
+ Viết giả thuyết, dấu kỳ vọng và lý do kinh tế
- Tinh chỉnh cấu hình
- Nộp thử
> Giả thuyết viết trước là thứ phân biệt kiểm định với dò tìm.

? Một alpha có Sharpe tốt nhưng toàn bộ lợi nhuận đến từ 3 tháng năm 2020. Kết luận?
- Nộp ngay
+ Alpha không bền, phụ thuộc vào một giai đoạn; cần điều tra trước khi dùng
- Tăng decay để sửa
> PnL dồn vào một giai đoạn thường là may rủi hoặc phụ thuộc chế độ thị trường.
```

## 8. Đọc thêm

- [WorldQuant IQC Guidelines](https://www.worldquant.com/brain/iqc-guidelines/).
- [The Deflated Sharpe Ratio](https://www.davidhbailey.com/dhbpapers/deflated-sharpe.pdf).
- Bài tiếp: [8.1 Các chỉ số hiệu quả](#eval-performance-metrics).
::: en
## 1. Core idea

The people who submit many good alphas are not those who try the most, but those who **learn the most from each try**. A disciplined workflow turns every simulation into data about the market instead of a spin of the wheel.

## 2. How it works: a 6-step loop

1. **Hypothesis**: one sentence, with an expected sign and an economic reason.
2. **The simplest expression** of it.
3. **Simulate** with your fixed settings block.
4. **Diagnose**: the PnL curve (steady or concentrated?), turnover, Sharpe by year, drawdown.
5. **Improve for a reason**: neutralize, scale by volatility, smooth, combine with a different kind of idea. Log every change.
6. **Stress-test** before submitting: neighbouring parameters, other universes, other periods.

### Pre-submission checklist

- [ ] An economic story written down before simulating.
- [ ] Results stable when windows move ±20%.
- [ ] Not driven by a few stocks or days (check PnL and max weight).
- [ ] Passes the submission checks BRAIN shows (Sharpe, Fitness, Turnover, self-correlation, sub-universe…).
- [ ] The total number of variants tried for this idea is recorded.

> [!warn]
> Exact submission thresholds (community sources quote Sharpe > 1.25, Fitness > 1.0, Turnover 1%–70% for delay-1) may vary by region, delay and over time. The checks panel BRAIN shows after each simulation is the authority.

## 3. Mathematics: the cost of trying

With $m$ independent useless variants, each estimated annual Sharpe has a standard deviation of about $1/\sqrt{\text{years}}$. Bailey and López de Prado (2014, the Deflated Sharpe Ratio paper) approximate the expected best one as:

$$\E\Big[\max_{k\le m}\widehat{\mathrm{SR}}_k\Big]\approx\frac{1}{\sqrt{\text{years}}}\Big[(1-\gamma)\,\Phi^{-1}\big(1-\tfrac{1}{m}\big)+\gamma\,\Phi^{-1}\big(1-\tfrac{1}{m e}\big)\Big]$$

with $\gamma\approx0.5772$ (the Euler–Mascheroni constant). For $m=100$: about 1.13 on 5 years of data, about 1.46 on 3 years. Luck alone brings the best variant close to, or past, a 1.25 Sharpe bar. Variants of one idea are correlated, so the "effective number of trials" is below $m$, but the message stands.

## 4. Python

```python
import numpy as np
import pandas as pd
from scipy.stats import norm

def expected_max_sr(m, years):
    """Bailey & López de Prado (2014): expected best Sharpe among m useless trials."""
    g = 0.5772156649
    z = (1 - g) * norm.ppf(1 - 1 / m) + g * norm.ppf(1 - 1 / (m * np.e))
    return z / np.sqrt(years)

rng = np.random.default_rng(34)
years = 5
for m in [10, 100, 1000]:
    sr = rng.normal(0, 1 / np.sqrt(years), size=(2000, m)).max(axis=1)     # best Sharpe of m useless trials
    print(f"m={m:5d}: simulated E[max SR]={sr.mean():.2f}  formula={expected_max_sr(m, years):.2f}")

log = pd.DataFrame([
    {"date": "2026-12-22", "idea": "5d reversal", "expr": "rank(-ts_delta(close,5)/close)", "settings": "USA/TOP3000/D1/subind/decay4",
     "sharpe": 1.1, "turnover": 0.55, "fitness": 0.7, "decision": "add vol scaling", "trial_no": 1},
    {"date": "2026-12-22", "idea": "5d reversal", "expr": "rank(-ts_delta(close,5)/close/ts_std_dev(returns,20))", "settings": "same",
     "sharpe": 1.3, "turnover": 0.52, "fitness": 0.85, "decision": "check windows 4 and 6", "trial_no": 2},
])
print(log[["idea", "trial_no", "sharpe", "decision"]])
```

The numbers in the sample log only illustrate the format; they are not real results.

## 5. BRAIN connection

The 2026 IQC rules say alphas are scored if they "qualify for out-of-sample testing", and that the "deliberate introduction of noise to subvert our scoring" can disqualify them. The platform rewards **real** alphas, not polished ones. The workflow above is how real alphas get made.

```brain
rank(-ts_delta(close, 5) / close / ts_std_dev(returns, 20))
```

## 6. Pitfalls

- Not logging failed trials: later you think you tried less than you did.
- Changing several things at once.
- Ignoring the PnL curve and looking only at total Sharpe.
- Submitting many near-identical variants: high self-correlation, no added value.

## 7. Quick check

```quiz
? Trying 100 useless variants on 5 years of data, what best Sharpe do you expect?
- 0
+ About 1.1
- About 5
> By Bailey and López de Prado's formula: about 2.53/√5 ≈ 1.13, close to a 1.25 bar by luck alone.

? What should you do **before** simulating an idea?
+ Write the hypothesis, expected sign and economic reason
- Tune the settings
- Submit a test
> A hypothesis written first is what separates testing from searching.

? An alpha has a good Sharpe but all its profit came from 3 months in 2020. Conclusion?
- Submit now
+ It is fragile and regime-dependent; investigate before using it
- Raise decay to fix it
> PnL concentrated in one period is usually luck or regime dependence.
```

## 8. Further reading

- [WorldQuant IQC Guidelines](https://www.worldquant.com/brain/iqc-guidelines/).
- [The Deflated Sharpe Ratio](https://www.davidhbailey.com/dhbpapers/deflated-sharpe.pdf).
- Next: [8.1 Performance metrics](#eval-performance-metrics).
