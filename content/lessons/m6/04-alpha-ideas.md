---
id: alpha-ideas
module: m6
order: 4
minutes: 40
terms: mean-reversion, momentum, value-factor, volatility, liquidity, alpha, correlation-vs-causation
vi.title: Từ giả thuyết đến biểu thức: sáu họ ý tưởng alpha
en.title: From hypothesis to expression: six families of alpha ideas
vi.summary: Mỗi alpha tốt bắt đầu bằng một câu chuyện kinh tế có thể sai. Sáu họ ý tưởng (đảo chiều, momentum, khối lượng, biến động, định giá, chất lượng) và cách biến từng câu chuyện thành biểu thức kiểm tra được.
en.summary: Every good alpha starts with an economic story that could be wrong. Six idea families (reversal, momentum, volume, volatility, value, quality) and how to turn each story into a testable expression.
---
::: vi
## 1. Bản chất

Một alpha bền vững hiếm khi đến từ việc ghép toán tử ngẫu nhiên. Nó đến từ một **giả thuyết**: ai đó trên thị trường hành xử có hệ thống (phản ứng thái quá, phản ứng chậm, bị buộc phải bán, cần thanh khoản), và hành vi đó để lại dấu vết trong dữ liệu. Giả thuyết cho bạn ba thứ: biểu thức đầu tiên, **dấu** kỳ vọng, và lý do để tin kết quả không phải may rủi.

## 2. Cách hoạt động: sáu họ ý tưởng

| Họ | Câu chuyện | Biểu thức khởi đầu |
| --- | --- | --- |
| Đảo chiều ngắn hạn | Nhà đầu tư phản ứng thái quá với tin ngắn hạn; người cung cấp thanh khoản được trả công | `rank(-ts_delta(close, 5) / close)` |
| Momentum trung hạn | Thông tin thấm vào giá chậm | `rank(close / ts_delay(close, 250) - close / ts_delay(close, 20))` |
| Khối lượng / chú ý | Khối lượng bất thường báo hiệu tin tức hoặc dòng tiền lớn | `rank(volume / adv20)` kết hợp với chiều giá |
| Biến động thấp | Nhà đầu tư trả giá cao cho cổ phiếu “xổ số”, cổ phiếu ít biến động bị định giá thấp | `rank(-ts_std_dev(returns, 60))` |
| Định giá | Cổ phiếu rẻ so với cơ bản có lợi suất tốt hơn dài hạn | `group_rank(earnings / cap, industry)` (tên trường minh hoạ) |
| Trong phiên | Vị trí giá đóng cửa, chênh lệch với VWAP | `rank(-(close - vwap) / close)` |

Với mỗi họ, hãy viết **dấu kỳ vọng trước** khi mô phỏng. Nếu kết quả ngược dấu, đừng chỉ đảo dấu cho đẹp: hãy hỏi câu chuyện nào giải thích được.

## 3. Toán: kết hợp hai ý tưởng

Cộng hai tín hiệu đã chuẩn hoá $a,b$ (cùng phương sai, tương quan $\rho$) với IC lần lượt $\IC_a,\IC_b$:

$$\IC_{a+b}\approx\frac{\IC_a+\IC_b}{\sqrt{2(1+\rho)}}$$

Hai tín hiệu yếu nhưng ít tương quan ($\rho\approx0$) cộng lại cho IC lớn hơn từng cái; hai tín hiệu gần giống nhau ($\rho\approx1$) cộng lại chẳng được gì. Đây là lý do tìm ý tưởng **khác loại** quan trọng hơn tinh chỉnh một ý tưởng.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(33)
T, N = 600, 500
a = rng.normal(size=(T, N))
b = 0.2 * a + np.sqrt(1 - 0.2**2) * rng.normal(size=(T, N))    # a second idea, corr 0.2 with the first
fwd = 0.03 * a + 0.03 * b + rng.normal(size=(T, N))

def mean_ic(sig):
    s, f = pd.DataFrame(sig), pd.DataFrame(fwd)
    return round(s.rank(axis=1).corrwith(f.rank(axis=1), axis=1).mean(), 4)

print("IC a:", mean_ic(a), "| IC b:", mean_ic(b), "| IC a+b:", mean_ic(a + b))
print("formula estimate:", round((mean_ic(a) + mean_ic(b)) / np.sqrt(2 * (1 + 0.2)), 4))
```

## 5. Kết nối với BRAIN

101 Formulaic Alphas là “sách bài tập” tuyệt vời: mỗi công thức là một ý tưởng đã từng được dùng thật. Ví dụ đọc và đoán câu chuyện:

```brain
(-1 * correlation(open, volume, 10))
```

Alpha#6: đặt cược ngược với cổ phiếu có giá mở cửa và khối lượng cùng chiều 10 ngày qua. Câu chuyện có thể là: giá tăng kèm khối lượng tăng thường là dòng tiền đuổi theo, dễ đảo chiều.

```brain
((close - open) / ((high - low) + .001))
```

Alpha#101: bài báo mô tả là alpha momentum delay-1: cổ phiếu tăng trong phiên thì ngày sau mua.

> [!tip]
> Bài tập hằng tuần: chọn 3 alpha trong 101 Formulaic Alphas, viết câu chuyện cho mỗi cái, dịch sang cú pháp BRAIN hiện hành (tên toán tử có thể khác bài báo), mô phỏng, ghi kết quả.

## 6. Bẫy thường gặp

- Ghép toán tử ngẫu nhiên đến khi Sharpe đẹp: data snooping.
- Đảo dấu mọi alpha có Sharpe âm mà không có câu chuyện.
- Chỉ đào sâu một họ ý tưởng: các alpha tương quan cao với nhau, self-correlation không qua.
- Dùng trực tiếp công thức 101 Alphas mà không kiểm tra cú pháp BRAIN: tên toán tử như `correlation`, `delta`, `Ts_ArgMax` có thể khác.

## 7. Kiểm tra nhanh

```quiz
? Hai tín hiệu có IC bằng nhau và tương quan với nhau gần 1. Cộng lại thì IC thế nào?
- Gấp đôi
+ Gần như không đổi
- Bằng 0
> Với ρ ≈ 1, (IC_a + IC_b)/√(2·2) = IC: không thêm thông tin.

? Theo 101 Formulaic Alphas, Alpha#101 `(close − open)/((high − low) + .001)` là loại gì?
+ Momentum delay-1: tăng trong phiên thì ngày sau mua
- Đảo chiều delay-0
- Nhân tố giá trị
> Bài báo dùng chính Alpha#101 làm ví dụ momentum delay-1.

? Mô phỏng một ý tưởng ra Sharpe âm rõ rệt. Nên làm gì trước?
- Đảo dấu ngay rồi nộp
+ Kiểm tra lại câu chuyện và cách căn thời gian; chỉ đảo dấu nếu có lý giải kinh tế
- Bỏ qua
> Đảo dấu không có lý do là một lần thử nữa, dễ thành kết quả may rủi.
```

## 8. Đọc thêm

- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991): toàn bộ phụ lục A.
- [Wikipedia: Momentum (finance)](https://en.wikipedia.org/wiki/Momentum_(finance)).
- [machine-learning-for-trading](https://github.com/stefan-jansen/machine-learning-for-trading): chương về alpha factor research.
::: en
## 1. Core idea

A durable alpha rarely comes from randomly stacking operators. It comes from a **hypothesis**: someone in the market behaves systematically (overreacts, underreacts, is forced to sell, needs liquidity), and that behaviour leaves traces in data. The hypothesis gives you three things: a first expression, the expected **sign**, and a reason to believe the result is not luck.

## 2. How it works: six idea families

| Family | Story | Starting expression |
| --- | --- | --- |
| Short-term reversal | Investors overreact to short-term news; liquidity providers get paid | `rank(-ts_delta(close, 5) / close)` |
| Medium-term momentum | Information seeps into prices slowly | `rank(close / ts_delay(close, 250) - close / ts_delay(close, 20))` |
| Volume / attention | Abnormal volume signals news or large flows | `rank(volume / adv20)` combined with price direction |
| Low volatility | Investors overpay for "lottery" stocks; calm stocks are underpriced | `rank(-ts_std_dev(returns, 60))` |
| Value | Stocks cheap relative to fundamentals earn more over time | `group_rank(earnings / cap, industry)` (illustrative field) |
| Intraday | Where the close sits, distance from VWAP | `rank(-(close - vwap) / close)` |

For each family, write down the **expected sign before** simulating. If the result has the opposite sign, do not just flip it for looks: ask which story explains it.

## 3. Mathematics: combining two ideas

Adding two standardized signals $a,b$ (equal variance, correlation $\rho$) with ICs $\IC_a,\IC_b$:

$$\IC_{a+b}\approx\frac{\IC_a+\IC_b}{\sqrt{2(1+\rho)}}$$

Two weak but uncorrelated signals ($\rho\approx0$) add up to a larger IC than either; two near-identical ones ($\rho\approx1$) gain nothing. That is why finding **different kinds** of ideas matters more than polishing one.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(33)
T, N = 600, 500
a = rng.normal(size=(T, N))
b = 0.2 * a + np.sqrt(1 - 0.2**2) * rng.normal(size=(T, N))    # a second idea, corr 0.2 with the first
fwd = 0.03 * a + 0.03 * b + rng.normal(size=(T, N))

def mean_ic(sig):
    s, f = pd.DataFrame(sig), pd.DataFrame(fwd)
    return round(s.rank(axis=1).corrwith(f.rank(axis=1), axis=1).mean(), 4)

print("IC a:", mean_ic(a), "| IC b:", mean_ic(b), "| IC a+b:", mean_ic(a + b))
print("formula estimate:", round((mean_ic(a) + mean_ic(b)) / np.sqrt(2 * (1 + 0.2)), 4))
```

## 5. BRAIN connection

101 Formulaic Alphas is a superb workbook: every formula is an idea that was used for real. Read one and guess its story:

```brain
(-1 * correlation(open, volume, 10))
```

Alpha#6: bets against stocks whose open price and volume moved together over 10 days. A possible story: rising prices on rising volume are often chasing flows that tend to reverse.

```brain
((close - open) / ((high - low) + .001))
```

Alpha#101: the paper describes it as a delay-1 momentum alpha: if a stock rises intraday, buy it the next day.

> [!tip]
> Weekly exercise: pick 3 alphas from 101 Formulaic Alphas, write the story for each, translate to current BRAIN syntax (operator names may differ from the paper), simulate, and log the results.

## 6. Pitfalls

- Stacking random operators until Sharpe looks good: data snooping.
- Flipping the sign of every negative-Sharpe alpha with no story.
- Mining only one idea family: alphas correlate and fail self-correlation.
- Pasting 101 Alphas formulas without checking BRAIN syntax: names like `correlation`, `delta`, `Ts_ArgMax` may differ.

## 7. Quick check

```quiz
? Two signals have equal IC and correlate near 1 with each other. What happens to IC when you add them?
- It doubles
+ It barely changes
- It becomes 0
> With ρ ≈ 1, (IC_a + IC_b)/√(2·2) = IC: no new information.

? Per 101 Formulaic Alphas, what kind of alpha is #101 `(close − open)/((high − low) + .001)`?
+ Delay-1 momentum: up intraday, buy the next day
- Delay-0 reversal
- A value factor
> The paper uses Alpha#101 as its delay-1 momentum example.

? An idea simulates with a clearly negative Sharpe. What first?
- Flip the sign and submit
+ Revisit the story and the timing; flip only if there is an economic explanation
- Ignore it
> Flipping without a reason is yet another trial, prone to luck.
```

## 8. Further reading

- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991): all of Appendix A.
- [Wikipedia: Momentum (finance)](https://en.wikipedia.org/wiki/Momentum_(finance)).
- [machine-learning-for-trading](https://github.com/stefan-jansen/machine-learning-for-trading): the alpha factor research chapters.
