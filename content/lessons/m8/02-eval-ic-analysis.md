---
id: eval-ic-analysis
module: m8
order: 2
minutes: 40
terms: information-coefficient, rank-ic, icir, ic-decay, quantile-analysis, fundamental-law, breadth, information-ratio
labs: ic
vi.title: IC, ICIR và Định luật cơ bản: vì sao lợi thế nhỏ vẫn đáng giá
en.title: IC, ICIR and the Fundamental Law: why a small edge is worth a lot
vi.summary: Phân tích một alpha bằng IC theo ngày, độ ổn định ICIR, suy giảm IC theo chân trời và phân tích nhóm; rồi nối IC với Sharpe qua IR ≈ IC·√breadth.
en.summary: Analyse an alpha with daily IC, ICIR stability, IC decay across horizons and quantile analysis; then link IC to Sharpe through IR ≈ IC·√breadth.
---
::: vi
## 1. Bản chất

Sharpe cho biết alpha **có** kiếm tiền không; phân tích IC cho biết **vì sao** và **ở đâu**. Bộ công cụ chuẩn (như trong Alphalens):

- **IC theo ngày**: tương quan hạng giữa alpha hôm nay và lợi suất kỳ tới. Trung bình bao nhiêu, dao động bao nhiêu?
- **ICIR**: IC trung bình / độ lệch chuẩn IC. Đo độ **ổn định** của kỹ năng.
- **IC decay**: IC với lợi suất 1, 2, 5, 10 ngày sau. Tín hiệu tắt nhanh thì cần giao dịch nhanh.
- **Phân tích nhóm**: lợi suất từng nhóm ngũ phân vị phải tăng đơn điệu.

## 2. Cách hoạt động: Fundamental Law

Grinold (1989) đưa ra **Định luật cơ bản của quản lý chủ động**: hiệu quả điều chỉnh rủi ro ≈ kỹ năng mỗi lần dự báo × căn số lần dự báo độc lập. Bài đọc của CFA Institute trình bày nó cùng các mở rộng của Clarke, de Silva và Thorley (2002).

Thông điệp cho BRAIN: IC 0,02 nghe nhỏ, nhưng áp dụng cho 3000 cổ phiếu mỗi ngày trong nhiều năm, nó có thể tạo Sharpe cao, **nếu** các lần đặt cược đủ độc lập. Kéo thanh trượt để thấy:

```lab
ic
```

So cột “Sharpe (ann.)” mô phỏng với “IC·√N·√252” lý thuyết: chúng gần nhau khi cổ phiếu độc lập. Thực tế cổ phiếu tương quan và có phí, nên breadth hiệu dụng nhỏ hơn nhiều, và Sharpe thật thấp hơn lý thuyết.

## 3. Toán

$$[[f-ic]] \IC_t=\Corr_i\big(\alpha_{i,t},\,r_{i,t+1}\big),\qquad \mathrm{ICIR}=\frac{\overline{\IC}}{\sigma(\IC_t)}$$

$$[[f-fundamental-law]] \IR\approx\IC\cdot\sqrt{\mathrm{BR}},\qquad \IR=\mathrm{TC}\cdot\IC\cdot\sqrt{\mathrm{BR}}\ \text{(dạng mở rộng)}$$

Với danh mục tỷ lệ với alpha mỗi ngày, Sharpe ngày xấp xỉ $\IC\sqrt{N}$ khi $N$ cổ phiếu độc lập, nên Sharpe năm $\approx\IC\sqrt{N}\sqrt{252}$. Và $\mathrm{SR}_{\text{năm}}\approx\mathrm{ICIR}\cdot\sqrt{252}$ khi PnL ngày tỷ lệ với IC ngày.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(41)
T, N = 750, 1000
alpha = pd.DataFrame(rng.normal(size=(T, N)))
persist = alpha.ewm(alpha=0.2, adjust=False).mean()                     # old alpha values fade by 0.8 per day
ret = 0.1 * persist.shift(1) + pd.DataFrame(rng.normal(size=(T, N)))   # ret[t] depends on alpha up to t-1

ar = alpha.rank(axis=1)
def ic_at(h):
    fwd = ret.shift(-h)                                                 # return h days after the signal
    return ar.corrwith(fwd.rank(axis=1), axis=1).dropna()

ic1 = ic_at(1)
print(f"mean IC={ic1.mean():.4f}  std={ic1.std():.4f}  ICIR={ic1.mean() / ic1.std():.3f}  "
      f"-> implied annual Sharpe≈{ic1.mean() / ic1.std() * np.sqrt(252):.1f}")
print("IC decay (h=1,2,5,10,20):", [round(float(ic_at(h).mean()), 4) for h in (1, 2, 5, 10, 20)])

quint = alpha.apply(lambda row: pd.qcut(row, 5, labels=False), axis=1)
print("next-day return by alpha quintile:", ret.shift(-1).stack().groupby(quint.stack()).mean().round(4).tolist())
print("fundamental law check: IC*sqrt(N)*sqrt(252) =", round(ic1.mean() * np.sqrt(N) * np.sqrt(252), 1))
```

IC giảm dần theo chân trời vì lợi thế phai đi khoảng 20% mỗi ngày. Con số Sharpe ngụ ý rất cao vì đây là thế giới lý tưởng: 1000 cổ phiếu độc lập, không phí.

## 5. Kết nối với BRAIN

- IC decay nhanh → cần turnover cao → dễ trượt Fitness. Cân nhắc làm mượt (bài 8.4).
- Vũ trụ lớn hơn (TOP3000 so với TOP500) tăng breadth, thường làm Sharpe ổn định hơn, nếu tín hiệu vẫn có ở cổ phiếu nhỏ.
- Trung hoà ngành làm các lần đặt cược độc lập hơn (bỏ phần chung của ngành), về tinh thần là tăng breadth hiệu dụng.

```brain
group_neutralize(rank(-ts_delta(close, 5) / close), subindustry)
```

## 6. Bẫy thường gặp

- Báo cáo IC trung bình mà không có ICIR hay t-stat.
- Tin Fundamental Law với $N$ = số cổ phiếu: breadth thật nhỏ hơn rất nhiều.
- Tính IC với lợi suất cùng ngày (nhìn trước).
- Bỏ qua phân tích nhóm: IC dương có thể chỉ do một đầu của phân phối.

## 7. Kiểm tra nhanh

```quiz
? IC trung bình 0,02, IC ngày có độ lệch chuẩn 0,05. ICIR và Sharpe năm ngụ ý xấp xỉ?
+ ICIR = 0,4; Sharpe ≈ 0,4 × √252 ≈ 6,3
- ICIR = 2,5; Sharpe ≈ 2,5
- ICIR = 0,001; Sharpe ≈ 0
> ICIR = 0,02/0,05 = 0,4; nhân √252 ≈ 15,9.

? Theo Fundamental Law, muốn IR tăng gấp đôi với cùng IC thì breadth phải thế nào?
- Gấp đôi
+ Gấp bốn
- Giảm một nửa
> IR tỷ lệ với √BR; √4 = 2.

? Vì sao Sharpe thực tế thường thấp hơn IC·√N·√252 rất nhiều?
+ Cổ phiếu tương quan nên các lần đặt cược không độc lập, cộng thêm phí giao dịch và ràng buộc
- Vì công thức sai
- Vì BRAIN chia Sharpe cho 2
> Breadth hiệu dụng nhỏ hơn N, và hệ số chuyển giao TC < 1.
```

## 8. Đọc thêm

- [CFA Institute: Analysis of Active Portfolio Management](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/analysis-active-portfolio-management).
- [CFI: Fundamental Law of Active Management](https://corporatefinanceinstitute.com/resources/capital-markets/fundamental-law-of-active-management/).
- [alphalens-reloaded](https://github.com/stefan-jansen/alphalens-reloaded): IC, IC decay, phân tích nhóm.
- [Wikipedia: Information coefficient](https://en.wikipedia.org/wiki/Information_coefficient).
::: en
## 1. Core idea

Sharpe tells you **whether** an alpha makes money; IC analysis tells you **why** and **where**. The standard toolkit (as in Alphalens):

- **Daily IC**: the rank correlation between today's alpha and next-period returns. What is its mean and how much does it swing?
- **ICIR**: mean IC / IC standard deviation. Measures the **stability** of skill.
- **IC decay**: IC against returns 1, 2, 5, 10 days ahead. A fast-fading signal must be traded fast.
- **Quantile analysis**: returns across quintiles should rise monotonically.

## 2. How it works: the Fundamental Law

Grinold (1989) introduced the **Fundamental Law of Active Management**: risk-adjusted performance ≈ skill per forecast × the square root of independent forecasts. The CFA Institute reading presents it with the extensions of Clarke, de Silva and Thorley (2002).

The message for BRAIN: an IC of 0.02 sounds tiny, but applied to 3000 stocks a day over years it can produce a high Sharpe, **if** the bets are independent enough. Drag the sliders:

```lab
ic
```

Compare the simulated "Sharpe (ann.)" with the theoretical "IC·√N·√252": they are close when stocks are independent. Real stocks are correlated and trading costs money, so effective breadth is far smaller and real Sharpe falls short of the theory.

## 3. Mathematics

$$[[f-ic]] \IC_t=\Corr_i\big(\alpha_{i,t},\,r_{i,t+1}\big),\qquad \mathrm{ICIR}=\frac{\overline{\IC}}{\sigma(\IC_t)}$$

$$[[f-fundamental-law]] \IR\approx\IC\cdot\sqrt{\mathrm{BR}},\qquad \IR=\mathrm{TC}\cdot\IC\cdot\sqrt{\mathrm{BR}}\ \text{(extended form)}$$

For a book proportional to the alpha each day, the daily Sharpe is about $\IC\sqrt{N}$ with $N$ independent stocks, so the annual Sharpe is about $\IC\sqrt{N}\sqrt{252}$. And $\mathrm{SR}_{\text{yr}}\approx\mathrm{ICIR}\cdot\sqrt{252}$ when daily PnL is proportional to daily IC.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(41)
T, N = 750, 1000
alpha = pd.DataFrame(rng.normal(size=(T, N)))
persist = alpha.ewm(alpha=0.2, adjust=False).mean()                     # old alpha values fade by 0.8 per day
ret = 0.1 * persist.shift(1) + pd.DataFrame(rng.normal(size=(T, N)))   # ret[t] depends on alpha up to t-1

ar = alpha.rank(axis=1)
def ic_at(h):
    fwd = ret.shift(-h)                                                 # return h days after the signal
    return ar.corrwith(fwd.rank(axis=1), axis=1).dropna()

ic1 = ic_at(1)
print(f"mean IC={ic1.mean():.4f}  std={ic1.std():.4f}  ICIR={ic1.mean() / ic1.std():.3f}  "
      f"-> implied annual Sharpe≈{ic1.mean() / ic1.std() * np.sqrt(252):.1f}")
print("IC decay (h=1,2,5,10,20):", [round(float(ic_at(h).mean()), 4) for h in (1, 2, 5, 10, 20)])

quint = alpha.apply(lambda row: pd.qcut(row, 5, labels=False), axis=1)
print("next-day return by alpha quintile:", ret.shift(-1).stack().groupby(quint.stack()).mean().round(4).tolist())
print("fundamental law check: IC*sqrt(N)*sqrt(252) =", round(ic1.mean() * np.sqrt(N) * np.sqrt(252), 1))
```

IC fades with the horizon because the edge loses about 20% per day. The implied Sharpe is very high because this is an ideal world: 1000 independent stocks, no costs.

## 5. BRAIN connection

- Fast IC decay → high turnover needed → Fitness suffers. Consider smoothing (lesson 8.4).
- A larger universe (TOP3000 versus TOP500) raises breadth and usually steadies Sharpe, if the signal holds for smaller stocks.
- Industry neutralization makes bets more independent (removing the shared industry part), in spirit raising effective breadth.

```brain
group_neutralize(rank(-ts_delta(close, 5) / close), subindustry)
```

## 6. Pitfalls

- Reporting mean IC without ICIR or a t-stat.
- Trusting the Fundamental Law with $N$ = number of stocks: true breadth is much smaller.
- Computing IC against same-day returns (look-ahead).
- Skipping quantile analysis: a positive IC may come from one tail only.

## 7. Quick check

```quiz
? Mean IC 0.02, daily IC standard deviation 0.05. What are the ICIR and implied annual Sharpe?
+ ICIR = 0.4; Sharpe ≈ 0.4 × √252 ≈ 6.3
- ICIR = 2.5; Sharpe ≈ 2.5
- ICIR = 0.001; Sharpe ≈ 0
> ICIR = 0.02/0.05 = 0.4; times √252 ≈ 15.9.

? Under the Fundamental Law, to double IR at the same IC, breadth must be?
- Doubled
+ Quadrupled
- Halved
> IR scales with √BR; √4 = 2.

? Why is real Sharpe usually far below IC·√N·√252?
+ Stocks are correlated, so bets are not independent, plus costs and constraints
- The formula is wrong
- BRAIN divides Sharpe by 2
> Effective breadth is below N, and the transfer coefficient TC is below 1.
```

## 8. Further reading

- [CFA Institute: Analysis of Active Portfolio Management](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/analysis-active-portfolio-management).
- [CFI: Fundamental Law of Active Management](https://corporatefinanceinstitute.com/resources/capital-markets/fundamental-law-of-active-management/).
- [alphalens-reloaded](https://github.com/stefan-jansen/alphalens-reloaded): IC, IC decay, quantile analysis.
- [Wikipedia: Information coefficient](https://en.wikipedia.org/wiki/Information_coefficient).
