---
id: ts-biases
module: m4
order: 5
minutes: 30
terms: look-ahead-bias, survivorship-bias, point-in-time, data-snooping, reporting-lag, data-leakage
vi.title: Bốn thiên lệch làm backtest đẹp giả
en.title: Four biases that make backtests lie
vi.summary: Nhìn trước tương lai, thiên lệch sống sót, dữ liệu không theo thời điểm và data snooping: nhận diện từng loại bằng ví dụ có số liệu và cách phòng tránh.
en.summary: Look-ahead, survivorship, non point-in-time data and data snooping: recognize each with a numeric example and learn the defences.
---
::: vi
## 1. Bản chất

Một backtest chỉ có giá trị nếu nó mô phỏng đúng những gì bạn **đã có thể biết và làm** tại từng thời điểm trong quá khứ. Bốn thiên lệch phổ biến nhất đều vi phạm điều này:

| Thiên lệch | Sai ở đâu | Ví dụ |
| --- | --- | --- |
| Nhìn trước (look-ahead) | Dùng thông tin chưa có | Giao dịch ở giá mở cửa bằng tín hiệu từ giá đóng cửa cùng ngày |
| Sống sót (survivorship) | Vũ trụ chỉ gồm công ty còn sống | Backtest trên danh sách chỉ số hiện tại |
| Không theo thời điểm (non point-in-time) | Dùng số liệu đã sửa sau này | Báo cáo quý gắn vào ngày kết thúc quý |
| Data snooping | Thử quá nhiều trên cùng dữ liệu | Giữ biến thể tốt nhất trong 300 lần thử |

## 2. Cách hoạt động

- **Nhìn trước** thường đến từ một `shift` sai, chuẩn hoá trên toàn giai đoạn, hoặc dùng `close` khi giao dịch ở `open`.
- **Sống sót**: công ty phá sản biến mất khỏi dữ liệu; chiến lược mua cổ phiếu yếu được hưởng lợi giả vì những cổ phiếu yếu nhất (phá sản) đã bị loại.
- **Không theo thời điểm**: doanh thu quý I công bố cuối tháng 4 nhưng dữ liệu ghi ngày 31/3; thêm nữa số liệu có thể bị điều chỉnh lại.
- **Snooping**: mỗi lần nhìn kết quả rồi sửa alpha là một lần “học” trên dữ liệu kiểm tra.

## 3. Toán

Điều kiện hợp lệ của tín hiệu: $s_t$ phải đo được theo thông tin tại $t$, ký hiệu $s_t\in\mathcal F_t$. PnL hợp lệ:

$$\mathrm{PnL}_{t+1}=\sum_i w_{i,t}\,R_{i,t+1},\qquad w_{\cdot,t}\in\mathcal F_t$$

Nhìn trước nghĩa là $w_{\cdot,t}$ phụ thuộc $R_{t+1}$ hoặc thông tin công bố sau $t$. Khi đó $\E[\mathrm{PnL}]$ bị thổi phồng một lượng tương ứng với hiệp phương sai giữa phần thông tin tương lai và lợi suất.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(25)
T, N = 750, 400
dates = pd.bdate_range("2020-01-01", periods=T)
ret = pd.DataFrame(rng.normal(0, 0.02, (T, N)), index=dates)          # pure noise: no real alpha exists

def sharpe(signal, r):
    w = signal.sub(signal.mean(axis=1), axis=0)
    w = w.div(w.abs().sum(axis=1), axis=0)
    pnl = (w * r.shift(-1)).sum(axis=1).iloc[:-1]
    return round(np.sqrt(252) * pnl.mean() / pnl.std(), 2)

print("honest (yesterday's return)  :", sharpe(-ret.shift(1), ret))
print("look-ahead (tomorrow's sign) :", sharpe(np.sign(ret.shift(-1)), ret))

# survivorship: drop the 20% of stocks with the worst full-period return, then 'buy losers'
total = (1 + ret).prod()
survivors = total[total > total.quantile(0.20)].index
losers_signal = -ret.rolling(20).sum()
print("all stocks, buy losers       :", sharpe(losers_signal, ret))
print("survivors only, buy losers   :", sharpe(losers_signal[survivors], ret[survivors]))
```

Trên dữ liệu hoàn toàn ngẫu nhiên: tín hiệu trung thực cho Sharpe quanh 0; nhìn trước cho Sharpe khổng lồ; chỉ giữ “cổ phiếu sống sót” làm chiến lược mua cổ phiếu yếu trông có lời dù không có alpha thật.

## 5. Kết nối với BRAIN

BRAIN che chắn phần lớn các lỗi này cho bạn: Delay quy định thời điểm giao dịch, vũ trụ được xác định theo từng thời điểm, dữ liệu được nền tảng chuẩn bị. Thứ BRAIN **không thể** che chắn là data snooping: bạn có thể mô phỏng bao nhiêu lần tuỳ thích. Ghi nhật ký, có giả thuyết trước, và kiểm tra trên giai đoạn bạn chưa tối ưu.

```brain
rank(-ts_delta(close, 5))
```

Khi tự kiểm tra một ý tưởng BRAIN trong Python, hãy dùng dữ liệu theo thời điểm và đối chiếu kết quả với BRAIN: chênh lệch lớn thường là dấu hiệu bạn có lỗi căn thời gian.

## 6. Bẫy thường gặp

- Tin vào Sharpe > 5 cho một chiến lược đơn giản theo ngày: gần như chắc chắn có lỗi.
- Dữ liệu tải từ nguồn miễn phí chỉ có cổ phiếu đang niêm yết.
- Dùng phân ngành hiện tại cho quá khứ.
- Chỉnh alpha sau khi xem kết quả giai đoạn kiểm tra cuối cùng.

## 7. Kiểm tra nhanh

```quiz
? Backtest chiến lược mua cổ phiếu yếu trên danh sách S&P 500 hiện tại cho 10 năm trước mắc thiên lệch gì?
+ Thiên lệch sống sót
- Nhìn trước tương lai về giá
- Data snooping
> Các công ty yếu đã bị loại khỏi chỉ số hoặc phá sản không có trong danh sách hiện tại.

? Báo cáo quý kết thúc 31/3, công bố 28/4. Nên gắn số liệu vào ngày nào trong backtest?
- 31/3
+ 28/4 (hoặc sau đó, khi dữ liệu thật sự có)
- 1/1
> Dữ liệu chỉ được dùng từ khi nó được công bố.

? BRAIN không thể bảo vệ bạn khỏi thiên lệch nào?
- Nhìn trước tương lai về thời điểm giao dịch
- Thiên lệch sống sót của vũ trụ
+ Data snooping do bạn thử quá nhiều biến thể
> Số lần thử là quyết định của người nghiên cứu.
```

## 8. Đọc thêm

- [Advances in Financial Machine Learning](https://www.wiley.com/en-us/Advances+in+Financial+Machine+Learning-p-9781119482086), các chương về backtesting.
- [The Probability of Backtest Overfitting](https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf).
- Bài sau: [8.3 Độ bền và overfitting](#eval-robustness).
::: en
## 1. Core idea

A backtest is worth something only if it simulates what you **could have known and done** at each past moment. The four most common biases all break that rule:

| Bias | What goes wrong | Example |
| --- | --- | --- |
| Look-ahead | Using information not yet available | Trading at the open on a signal from the same day's close |
| Survivorship | Universe holds only firms that survived | Backtesting today's index membership |
| Non point-in-time | Using numbers revised later | Stamping quarterly reports on the quarter-end date |
| Data snooping | Trying too much on the same data | Keeping the best of 300 variants |

## 2. How it works

- **Look-ahead** usually comes from a wrong `shift`, full-period normalization, or using `close` while trading at `open`.
- **Survivorship**: bankrupt firms vanish from the data; strategies that buy weak stocks look better because the weakest (bankrupt) ones were removed.
- **Non point-in-time**: Q1 revenue released in late April but stamped 31 March; numbers may also be restated later.
- **Snooping**: every look at results followed by a tweak is "training" on test data.

## 3. Mathematics

A valid signal is measurable with information at $t$: $s_t\in\mathcal F_t$. Valid PnL:

$$\mathrm{PnL}_{t+1}=\sum_i w_{i,t}\,R_{i,t+1},\qquad w_{\cdot,t}\in\mathcal F_t$$

Look-ahead means $w_{\cdot,t}$ depends on $R_{t+1}$ or on information released after $t$. Then $\E[\mathrm{PnL}]$ is inflated by the covariance between that future information and returns.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(25)
T, N = 750, 400
dates = pd.bdate_range("2020-01-01", periods=T)
ret = pd.DataFrame(rng.normal(0, 0.02, (T, N)), index=dates)          # pure noise: no real alpha exists

def sharpe(signal, r):
    w = signal.sub(signal.mean(axis=1), axis=0)
    w = w.div(w.abs().sum(axis=1), axis=0)
    pnl = (w * r.shift(-1)).sum(axis=1).iloc[:-1]
    return round(np.sqrt(252) * pnl.mean() / pnl.std(), 2)

print("honest (yesterday's return)  :", sharpe(-ret.shift(1), ret))
print("look-ahead (tomorrow's sign) :", sharpe(np.sign(ret.shift(-1)), ret))

# survivorship: drop the 20% of stocks with the worst full-period return, then 'buy losers'
total = (1 + ret).prod()
survivors = total[total > total.quantile(0.20)].index
losers_signal = -ret.rolling(20).sum()
print("all stocks, buy losers       :", sharpe(losers_signal, ret))
print("survivors only, buy losers   :", sharpe(losers_signal[survivors], ret[survivors]))
```

On pure noise: the honest signal's Sharpe is near 0; look-ahead gives an enormous Sharpe; keeping only "survivors" makes buying losers look profitable although no alpha exists.

## 5. BRAIN connection

BRAIN shields you from most of these: Delay fixes the trading time, universes are point-in-time, and the platform prepares the data. What BRAIN **cannot** shield you from is data snooping: you can simulate as often as you like. Keep a log, state the hypothesis first, and check on a period you never optimized on.

```brain
rank(-ts_delta(close, 5))
```

When you re-check a BRAIN idea in Python, use point-in-time data and compare with BRAIN: a big gap usually means a timing bug.

## 6. Pitfalls

- Believing a Sharpe above 5 for a simple daily strategy: almost certainly a bug.
- Free data sources that only list currently traded stocks.
- Applying today's industry classification to the past.
- Tweaking the alpha after seeing the final test period.

## 7. Quick check

```quiz
? Backtesting "buy losers" on today's S&P 500 list over the past 10 years suffers from which bias?
+ Survivorship bias
- Price look-ahead
- Data snooping
> Weak firms that were dropped or went bankrupt are missing from today's list.

? A quarter ends 31 March and the report comes out 28 April. When can the backtest use the numbers?
- 31 March
+ 28 April (or later, when the data truly exists)
- 1 January
> Data can be used only after it is released.

? Which bias can BRAIN not protect you from?
- Look-ahead in trade timing
- Universe survivorship
+ Data snooping from trying too many variants
> The number of trials is the researcher's decision.
```

## 8. Further reading

- [Advances in Financial Machine Learning](https://www.wiley.com/en-us/Advances+in+Financial+Machine+Learning-p-9781119482086), the backtesting chapters.
- [The Probability of Backtest Overfitting](https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf).
- Next: [8.3 Robustness and overfitting](#eval-robustness).
