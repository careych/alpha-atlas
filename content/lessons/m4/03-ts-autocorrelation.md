---
id: ts-autocorrelation
module: m4
order: 3
minutes: 30
terms: autocorrelation, autoregressive-model, mean-reversion, momentum, half-life, lag
labs: stationarity
vi.title: Tự tương quan: đảo chiều và momentum
en.title: Autocorrelation: reversal and momentum
vi.summary: Tự tương quan âm là đảo chiều, dương là momentum; đo bằng ACF, mô hình hoá bằng AR(1), và dùng chu kỳ bán rã để chọn cửa sổ alpha có cơ sở.
en.summary: Negative autocorrelation is reversal, positive is momentum; measure it with the ACF, model it with AR(1), and use the half-life to choose alpha windows on principle.
---
::: vi
## 1. Bản chất

Tự tương quan đo một chuỗi tương quan với chính nó trễ $k$ kỳ. Với lợi suất:
- $\rho_1<0$: hôm nay tăng thì ngày mai có xu hướng giảm, **đảo chiều**.
- $\rho_k>0$ ở chân trời vài tháng: thắng tiếp tục thắng, **momentum**.

Hai họ alpha cơ bản nhất (101 Formulaic Alphas gọi là mean-reversion và momentum) chính là đặt cược vào dấu của tự tương quan ở các chân trời khác nhau, thường theo **lát cắt ngang** (so với cổ phiếu khác) thay vì tuyệt đối.

## 2. Cách hoạt động

- **ACF**: vẽ $\hat\rho_k$ theo $k$. Giá trị vượt khoảng $\pm1{,}96/\sqrt T$ đáng chú ý.
- **AR(1)**: $x_t=\phi x_{t-1}+\varepsilon_t$ có $\rho_k=\phi^k$.
- **Chu kỳ bán rã**: số ngày để độ lệch còn một nửa, $h=\ln 0{,}5/\ln\phi$.
- Trong lab dưới đây, đường đứt là $\phi^k$ lý thuyết, cột là ACF mẫu.

```lab
stationarity
```

## 3. Toán

$$\rho_k=\Corr(x_t,x_{t-k}),\qquad \hat\rho_k=\frac{\sum_{t=k+1}^{T}(x_t-\bar x)(x_{t-k}-\bar x)}{\sum_{t=1}^{T}(x_t-\bar x)^2}$$

Với chênh lệch giá (spread) theo AR(1), kỳ vọng thay đổi ngày mai là

$$\E[x_{t+1}-x_t\mid x_t]=(\phi-1)\,x_t$$

nên vị thế tối ưu tỷ lệ với $-x_t$: càng lệch xa càng đặt cược quay về nhiều. Đây là logic toán học của alpha đảo chiều.

## 4. Python

```python
import numpy as np
import pandas as pd
from statsmodels.tsa.stattools import acf

rng = np.random.default_rng(22)
T, N = 1500, 300
common = rng.normal(0, 0.01, size=(T, 1))
idio = np.zeros((T, N))
shock = rng.normal(0, 0.02, size=(T, N))
for t in range(1, T):
    idio[t] = shock[t] - 0.05 * shock[t - 1]          # small negative lag-1 autocorrelation
ret = pd.DataFrame(common + idio)

print("ACF of one stock (lags 1..3):", np.round(acf(ret[0], nlags=3)[1:], 3))
rel = ret.sub(ret.mean(axis=1), axis=0)                # relative to the market each day
ic = rel.corrwith(rel.shift(-1).mul(-1), axis=1).dropna()   # reversal signal: -today vs tomorrow
print("mean cross-sectional IC of -returns:", round(ic.mean(), 4), "| t-stat:", round(ic.mean() / ic.std() * np.sqrt(len(ic)), 1))
phi = 0.9
print("half-life for phi=0.9:", round(np.log(0.5) / np.log(phi), 2), "days")
```

Tự tương quan âm rất nhỏ ở từng cổ phiếu, nhưng khi đo theo lát cắt ngang trên 300 cổ phiếu mỗi ngày, tín hiệu đảo chiều có t-stat lớn: lại là độ rộng.

## 5. Kết nối với BRAIN

```brain
rank(-ts_delta(close, 5) / close)
```

```brain
rank(close / ts_delay(close, 250) - close / ts_delay(close, 20))
```

Biểu thức đầu là đảo chiều 5 ngày. Biểu thức thứ hai là momentum 12 tháng bỏ qua tháng gần nhất, cách làm phổ biến trong nghiên cứu momentum để tránh hiệu ứng đảo chiều ngắn hạn. Thử cả hai trên BRAIN và quan sát turnover: đảo chiều ngắn hạn đổi vị thế nhanh hơn nhiều.

## 6. Bẫy thường gặp

- **Bid–ask bounce**: giá khớp nhảy giữa giá mua và giá bán tạo tự tương quan âm giả ở dữ liệu tần suất cao.
- **Chọn cửa sổ bằng cách thử mọi số**: dùng chu kỳ bán rã hoặc lý do kinh tế.
- **Momentum crash**: momentum có thể lỗ rất nặng khi thị trường đảo chiều mạnh.
- **ACF trên giá thay vì lợi suất**: giá không dừng nên ACF gần 1 ở mọi độ trễ, vô nghĩa.

## 7. Kiểm tra nhanh

```quiz
? Lợi suất có tự tương quan bậc 1 âm gợi ý loại alpha nào?
+ Đảo chiều ngắn hạn
- Momentum dài hạn
- Không có alpha nào
> ρ₁ < 0: hôm nay tăng thì ngày mai có xu hướng giảm, nên đặt cược ngược hướng hôm nay.

? AR(1) với φ = 0,8 có chu kỳ bán rã khoảng bao nhiêu?
- 0,8 ngày
+ Khoảng 3,1 ngày
- 8 ngày
> ln(0,5)/ln(0,8) ≈ 3,1.

? Vì sao momentum 12 tháng thường bỏ qua tháng gần nhất?
- Vì dữ liệu tháng gần nhất chưa có
+ Vì chân trời 1 tháng thường có đảo chiều, làm nhiễu tín hiệu momentum
- Vì BRAIN không cho dùng
> Kết hợp hai hiệu ứng ngược chiều trong cùng tín hiệu làm nó yếu đi.
```

## 8. Đọc thêm

- [Forecasting: Principles and Practice](https://otexts.com/fpp3/), chương ARIMA.
- [Wikipedia: Momentum (finance)](https://en.wikipedia.org/wiki/Momentum_(finance)).
- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991), mục 2: mean-reversion và momentum.
::: en
## 1. Core idea

Autocorrelation measures how a series correlates with itself $k$ periods back. For returns:
- $\rho_1<0$: up today tends to mean down tomorrow, **reversal**.
- $\rho_k>0$ at multi-month horizons: winners keep winning, **momentum**.

The two most basic alpha families (101 Formulaic Alphas calls them mean-reversion and momentum) are bets on the sign of autocorrelation at different horizons, usually **cross-sectionally** (relative to other stocks) rather than in absolute terms.

## 2. How it works

- **ACF**: plot $\hat\rho_k$ against $k$. Values beyond $\pm1.96/\sqrt T$ are notable.
- **AR(1)**: $x_t=\phi x_{t-1}+\varepsilon_t$ has $\rho_k=\phi^k$.
- **Half-life**: days for a deviation to halve, $h=\ln 0.5/\ln\phi$.
- In the lab below, the dashed line is the theoretical $\phi^k$ and the bars are the sample ACF.

```lab
stationarity
```

## 3. Mathematics

$$\rho_k=\Corr(x_t,x_{t-k}),\qquad \hat\rho_k=\frac{\sum_{t=k+1}^{T}(x_t-\bar x)(x_{t-k}-\bar x)}{\sum_{t=1}^{T}(x_t-\bar x)^2}$$

For a spread following AR(1), the expected change tomorrow is

$$\E[x_{t+1}-x_t\mid x_t]=(\phi-1)\,x_t$$

so the optimal position is proportional to $-x_t$: the further the deviation, the larger the bet on its return. This is the mathematical logic of reversal alphas.

## 4. Python

```python
import numpy as np
import pandas as pd
from statsmodels.tsa.stattools import acf

rng = np.random.default_rng(22)
T, N = 1500, 300
common = rng.normal(0, 0.01, size=(T, 1))
idio = np.zeros((T, N))
shock = rng.normal(0, 0.02, size=(T, N))
for t in range(1, T):
    idio[t] = shock[t] - 0.05 * shock[t - 1]          # small negative lag-1 autocorrelation
ret = pd.DataFrame(common + idio)

print("ACF of one stock (lags 1..3):", np.round(acf(ret[0], nlags=3)[1:], 3))
rel = ret.sub(ret.mean(axis=1), axis=0)                # relative to the market each day
ic = rel.corrwith(rel.shift(-1).mul(-1), axis=1).dropna()   # reversal signal: -today vs tomorrow
print("mean cross-sectional IC of -returns:", round(ic.mean(), 4), "| t-stat:", round(ic.mean() / ic.std() * np.sqrt(len(ic)), 1))
phi = 0.9
print("half-life for phi=0.9:", round(np.log(0.5) / np.log(phi), 2), "days")
```

Each stock's negative autocorrelation is tiny, but measured cross-sectionally over 300 stocks a day the reversal signal has a large t-stat: breadth again.

## 5. BRAIN connection

```brain
rank(-ts_delta(close, 5) / close)
```

```brain
rank(close / ts_delay(close, 250) - close / ts_delay(close, 20))
```

The first is 5-day reversal. The second is 12-month momentum skipping the latest month, the usual choice in momentum research to avoid short-term reversal. Try both on BRAIN and compare turnover: short-term reversal trades far more.

## 6. Pitfalls

- **Bid–ask bounce**: trades bouncing between bid and ask create fake negative autocorrelation in high-frequency data.
- **Picking windows by trying every number**: use the half-life or an economic reason.
- **Momentum crashes**: momentum can lose heavily in sharp market rebounds.
- **ACF on prices instead of returns**: prices are non-stationary, so the ACF is near 1 at every lag and meaningless.

## 7. Quick check

```quiz
? Returns with negative lag-1 autocorrelation suggest which alpha?
+ Short-term reversal
- Long-term momentum
- No alpha
> ρ₁ < 0: an up day tends to be followed by a down day, so bet against today's move.

? What is the half-life of an AR(1) with φ = 0.8?
- 0.8 days
+ About 3.1 days
- 8 days
> ln(0.5)/ln(0.8) ≈ 3.1.

? Why does 12-month momentum usually skip the latest month?
- The latest month's data is not available
+ The 1-month horizon tends to reverse, diluting the momentum signal
- BRAIN forbids it
> Mixing two opposite effects in one signal weakens it.
```

## 8. Further reading

- [Forecasting: Principles and Practice](https://otexts.com/fpp3/), the ARIMA chapter.
- [Wikipedia: Momentum (finance)](https://en.wikipedia.org/wiki/Momentum_(finance)).
- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991), section 2: mean-reversion and momentum.
