---
id: ts-volatility
module: m4
order: 4
minutes: 30
terms: volatility, ewma, volatility-clustering, garch, standard-deviation
vi.title: Volatility: đo, dự báo và dùng để chuẩn hoá tín hiệu
en.title: Volatility: measuring, forecasting and risk-scaling signals
vi.summary: Volatility thay đổi theo thời gian và tụ thành cụm, nên dự báo được tốt hơn hướng giá; cửa sổ trượt, EWMA, GARCH và cách chia tín hiệu cho volatility.
en.summary: Volatility varies and clusters, so it is far more forecastable than direction; rolling windows, EWMA, GARCH and dividing signals by volatility.
---
::: vi
## 1. Bản chất

Volatility là độ lệch chuẩn của lợi suất. Hai sự thật thực nghiệm quan trọng:
1. **Cụm biến động**: ngày biến động mạnh thường theo sau ngày biến động mạnh. Lợi suất gần như không tự tương quan, nhưng **bình phương** lợi suất tự tương quan rõ.
2. Vì vậy volatility **dự báo được** khá tốt, khác hẳn hướng giá.

Trong alpha, volatility có ba vai trò: chuẩn hoá rủi ro tín hiệu, làm đặc trưng (nhân tố low-volatility), và điều kiện hoá tín hiệu khác (bài 3.5).

## 2. Cách hoạt động

- **Cửa sổ trượt**: $\hat\sigma_t$ = độ lệch chuẩn của $d$ lợi suất gần nhất, trọng số đều.
- **EWMA**: quan sát gần đây nặng hơn, phản ứng nhanh hơn, không có hiệu ứng “rơi khỏi cửa sổ”.
- **GARCH(1,1)**: phương sai hôm nay = hằng số + phần cú sốc hôm qua + phần phương sai hôm qua; volatility quay về mức dài hạn.

## 3. Toán

$$\hat\sigma^2_{t}=\frac{1}{d-1}\sum_{k=0}^{d-1}(r_{t-k}-\bar r)^2$$

$$[[f-ewma]] \hat\sigma^2_t=\lambda\,\hat\sigma^2_{t-1}+(1-\lambda)\,r_t^2$$

$$\sigma_t^2=\omega+\alpha\,r_{t-1}^2+\beta\,\sigma_{t-1}^2,\qquad \alpha+\beta<1$$

Chuẩn hoá rủi ro: thay vì $s_{t,i}$, dùng $s_{t,i}/\hat\sigma_{t,i}$. Hai cổ phiếu cùng tín hiệu nhưng một cổ phiếu biến động gấp đôi sẽ nhận nửa vốn, nên mỗi vị thế đóng góp rủi ro tương đương.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(23)
T = 3000
omega, a, b = 1e-6, 0.08, 0.9
sig2 = np.empty(T); r = np.empty(T)
sig2[0] = omega / (1 - a - b)
for t in range(T):
    if t > 0:
        sig2[t] = omega + a * r[t - 1] ** 2 + b * sig2[t - 1]
    r[t] = np.sqrt(sig2[t]) * rng.standard_t(5) / np.sqrt(5 / 3)       # GARCH(1,1) with fat-tailed shocks
r = pd.Series(r)

lag1 = lambda x: x.autocorr(1)
print("autocorr of returns  :", round(lag1(r), 3))
print("autocorr of returns^2:", round(lag1(r ** 2), 3))
roll = r.rolling(20).std()
ewma = np.sqrt((r ** 2).ewm(alpha=1 - 0.94).mean())
future = r.shift(-1).abs()
print("corr(rolling vol, |next return|):", round(roll.corr(future), 3))
print("corr(EWMA vol,    |next return|):", round(ewma.corr(future), 3))
```

Lợi suất gần như không tự tương quan, nhưng bình phương lợi suất thì có; cả volatility trượt lẫn EWMA đều tương quan dương với độ lớn lợi suất ngày sau.

## 5. Kết nối với BRAIN

Chuẩn hoá rủi ro một tín hiệu đảo chiều:

```brain
rank(-ts_delta(close, 5) / close / ts_std_dev(returns, 20))
```

Nhân tố low-volatility (cổ phiếu ít biến động có lợi suất điều chỉnh rủi ro tốt hơn, theo nhiều nghiên cứu thực nghiệm):

```brain
rank(-ts_std_dev(returns, 60))
```

Khi dùng volatility làm mẫu số, cổ phiếu gần như không biến động (ngừng giao dịch, dữ liệu lỗi) có thể nhận trọng số khổng lồ: hãy rank hoặc chặn dưới mẫu số.

## 6. Bẫy thường gặp

- Chia cho volatility rất nhỏ: trọng số bùng nổ. Truncation trên BRAIN giúp, nhưng hãy xử lý từ trong biểu thức.
- Cửa sổ quá ngắn: ước lượng nhiễu; quá dài: phản ứng chậm khi khủng hoảng.
- Quy đổi năm volatility bằng 252 thay vì $\sqrt{252}$.
- Quên đuôi dày: volatility thấp không có nghĩa rủi ro đuôi thấp.

## 7. Kiểm tra nhanh

```quiz
? Bằng chứng nào cho thấy volatility tụ thành cụm?
- Lợi suất có tự tương quan bậc 1 lớn
+ Bình phương lợi suất có tự tương quan dương rõ rệt
- Lợi suất có trung bình dương
> Độ lớn biến động hôm nay dự báo được độ lớn ngày mai, dù hướng thì không.

? Trong EWMA với λ = 0,94, quan sát mới nhất có trọng số bao nhiêu?
+ 0,06
- 0,94
- 1/20
> Phần (1 − λ) dành cho quan sát mới.

? Vì sao chia tín hiệu cho volatility?
- Để tăng turnover
+ Để mỗi vị thế đóng góp rủi ro tương đương, tránh cổ phiếu biến động mạnh chi phối PnL
- Vì BRAIN yêu cầu
> Cổ phiếu biến động gấp đôi nhận nửa vốn, cân bằng đóng góp rủi ro.
```

## 8. Đọc thêm

- [MIT 18.S096](https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/): bài về mô hình volatility.
- [Forecasting: Principles and Practice](https://otexts.com/fpp3/).
- Glossary: [GARCH](#term-garch), [EWMA](#term-ewma).
::: en
## 1. Core idea

Volatility is the standard deviation of returns. Two key empirical facts:
1. **Clustering**: turbulent days tend to follow turbulent days. Returns are nearly uncorrelated, but **squared** returns are clearly autocorrelated.
2. So volatility is fairly **forecastable**, unlike price direction.

In alphas, volatility plays three roles: risk-scaling signals, a feature in its own right (the low-volatility factor), and a conditioner for other signals (lesson 3.5).

## 2. How it works

- **Rolling window**: $\hat\sigma_t$ = standard deviation of the last $d$ returns, equally weighted.
- **EWMA**: recent observations weigh more, reacts faster, no "dropping out of the window" effect.
- **GARCH(1,1)**: today's variance = constant + part of yesterday's shock + part of yesterday's variance; volatility reverts to a long-run level.

## 3. Mathematics

$$\hat\sigma^2_{t}=\frac{1}{d-1}\sum_{k=0}^{d-1}(r_{t-k}-\bar r)^2$$

$$[[f-ewma]] \hat\sigma^2_t=\lambda\,\hat\sigma^2_{t-1}+(1-\lambda)\,r_t^2$$

$$\sigma_t^2=\omega+\alpha\,r_{t-1}^2+\beta\,\sigma_{t-1}^2,\qquad \alpha+\beta<1$$

Risk scaling: instead of $s_{t,i}$, use $s_{t,i}/\hat\sigma_{t,i}$. Two stocks with the same signal, one twice as volatile, get half the capital in the volatile one, so each position contributes similar risk.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(23)
T = 3000
omega, a, b = 1e-6, 0.08, 0.9
sig2 = np.empty(T); r = np.empty(T)
sig2[0] = omega / (1 - a - b)
for t in range(T):
    if t > 0:
        sig2[t] = omega + a * r[t - 1] ** 2 + b * sig2[t - 1]
    r[t] = np.sqrt(sig2[t]) * rng.standard_t(5) / np.sqrt(5 / 3)       # GARCH(1,1) with fat-tailed shocks
r = pd.Series(r)

lag1 = lambda x: x.autocorr(1)
print("autocorr of returns  :", round(lag1(r), 3))
print("autocorr of returns^2:", round(lag1(r ** 2), 3))
roll = r.rolling(20).std()
ewma = np.sqrt((r ** 2).ewm(alpha=1 - 0.94).mean())
future = r.shift(-1).abs()
print("corr(rolling vol, |next return|):", round(roll.corr(future), 3))
print("corr(EWMA vol,    |next return|):", round(ewma.corr(future), 3))
```

Returns are nearly uncorrelated while squared returns are not; both rolling and EWMA volatility correlate positively with the size of the next day's return.

## 5. BRAIN connection

Risk-scaling a reversal signal:

```brain
rank(-ts_delta(close, 5) / close / ts_std_dev(returns, 20))
```

The low-volatility factor (calmer stocks have shown better risk-adjusted returns in many empirical studies):

```brain
rank(-ts_std_dev(returns, 60))
```

With volatility in a denominator, nearly motionless stocks (halts, bad data) can get enormous weights: rank, or floor the denominator.

## 6. Pitfalls

- Dividing by tiny volatility: weights explode. BRAIN's truncation helps, but fix it inside the expression.
- Windows too short: noisy estimates; too long: slow to react in crises.
- Annualizing volatility by 252 instead of $\sqrt{252}$.
- Forgetting fat tails: low volatility does not mean low tail risk.

## 7. Quick check

```quiz
? What evidence shows volatility clusters?
- Returns have large lag-1 autocorrelation
+ Squared returns have clearly positive autocorrelation
- Returns have a positive mean
> Today's move size predicts tomorrow's size, even though the direction does not.

? In an EWMA with λ = 0.94, what weight does the newest observation get?
+ 0.06
- 0.94
- 1/20
> The (1 − λ) share goes to the new observation.

? Why divide a signal by volatility?
- To raise turnover
+ So each position contributes similar risk and volatile stocks do not dominate PnL
- BRAIN requires it
> A stock twice as volatile gets half the capital, balancing risk contributions.
```

## 8. Further reading

- [MIT 18.S096](https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/): lectures on volatility models.
- [Forecasting: Principles and Practice](https://otexts.com/fpp3/).
- Glossary: [GARCH](#term-garch), [EWMA](#term-ewma).
