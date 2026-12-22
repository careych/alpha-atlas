---
id: alpha-what-is
module: m6
order: 1
minutes: 30
terms: alpha, alpha-what, long-short, dollar-neutral, delay, brain-platform, brain-consultant
vi.title: Alpha là gì: từ định nghĩa đến trọng số mỗi ngày
en.title: What an alpha is: from definition to daily weights
vi.summary: Định nghĩa chính thức của WorldQuant, alpha biến thành danh mục long–short như thế nào, delay-0 và delay-1, và con đường từ người dùng BRAIN đến Research Consultant.
en.summary: WorldQuant's official definition, how an alpha becomes a long–short book, delay-0 versus delay-1, and the path from BRAIN user to Research Consultant.
---
::: vi
## 1. Bản chất

WorldQuant định nghĩa: “Alphas as mathematical models that seek to predict the future price movements of various financial instruments” (trang consultant, kiểm tra 22/12/2026). Thể lệ IQC mô tả cụ thể hơn: alpha dùng dữ liệu lịch sử và toán tử định sẵn để “simulate equity positions, assigning weights to securities based on a prediction of the expected returns in the next-defined time period”.

Tóm lại, trên BRAIN một alpha là **một công thức trả về một con số cho mỗi cổ phiếu mỗi ngày**; con số đó được biến thành tỷ trọng vốn.

## 2. Cách hoạt động

1. Bạn viết biểu thức, ví dụ `rank(-ts_delta(close, 5))`.
2. Mỗi ngày, biểu thức cho ra một giá trị cho mỗi cổ phiếu trong vũ trụ.
3. Nền tảng trung hoà (trừ trung bình theo nhóm), chuẩn hoá, giới hạn trọng số: được danh mục **long–short** trung tính đô la.
4. Danh mục giữ đến ngày sau, PnL được ghi nhận, rồi lặp lại.

**Delay** (theo 101 Formulaic Alphas): delay-1 là alpha giao dịch vào ngày **sau** ngày của dữ liệu mới nhất; delay-0 là thời điểm dữ liệu trùng thời điểm giao dịch, thường giao dịch sát giờ đóng cửa. Bốn trong 101 alpha của bài báo là delay-0 (số 42, 48, 53, 54).

**Hai họ ý tưởng nền tảng** (cũng theo bài báo): mean-reversion (dấu ngược với lợi suất gốc) và momentum (cùng dấu). Alpha phức tạp thường trộn các khối nhỏ của cả hai.

## 3. Toán

Alpha là ánh xạ $\alpha:\mathcal F_t\to\R^{N_t}$, từ thông tin đến hết ngày $t$ thành vector giá trị cho $N_t$ cổ phiếu. Trọng số:

$$w_{i,t}=\frac{\alpha_{i,t}-\bar\alpha_{G(i),t}}{\sum_j\big|\alpha_{j,t}-\bar\alpha_{G(j),t}\big|}$$

với $\bar\alpha_{G(i),t}$ là trung bình nhóm trung hoà của cổ phiếu $i$. PnL ngày tiếp theo:

$$[[f-pnl]] \mathrm{PnL}_{t+1}=\sum_i w_{i,t}\,r_{i,t+1}$$

Vì vậy mọi phép biến đổi **đơn điệu tăng** của alpha (ví dụ `rank`) giữ nguyên thứ tự; còn nhân với hằng số dương không đổi gì cả sau khi chuẩn hoá.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(30)
T, N = 500, 300
dates = pd.bdate_range("2022-01-03", periods=T)
close = pd.DataFrame(50 * np.exp(np.cumsum(rng.normal(0, 0.02, (T, N)), axis=0)), index=dates)
ret = close.pct_change()

def book(alpha):
    w = alpha.sub(alpha.mean(axis=1), axis=0)
    return w.div(w.abs().sum(axis=1), axis=0)

alpha = (-(close - close.shift(5))).rank(axis=1, pct=True)          # rank(-ts_delta(close, 5))
w = book(alpha)
print("net exposure (should be 0):", float(w.sum(axis=1).abs().max().round(12)))
print("gross exposure on the last day (should be 1):", round(float(w.abs().sum(axis=1).iloc[-1]), 12))
print("long names / short names on last day:", int((w.iloc[-1] > 0).sum()), int((w.iloc[-1] < 0).sum()))
same = np.allclose(book(alpha).fillna(0), book(3 * alpha + 7).fillna(0))
print("3*alpha+7 gives the same book:", same)
```

## 5. Kết nối với BRAIN: con đường đến Research Consultant

Trang consultant chính thức (kiểm tra 22/12/2026) nêu bốn bước: **Sign up → Learn → Submit Alphas → Onboard**. Điểm tích luỹ khi nộp alpha đạt tiêu chí; “Once you hit 10,000 points on BRAIN and reach gold, you may receive an invitation to join” chương trình. Việt Nam nằm trong 17 khu vực được liệt kê. Trả công dựa trên chất lượng ý tưởng; bài đánh giá của Quantt nhấn mạnh các con số thu nhập trên trang là mức có thể đạt ở cấp cao, không phải mức điển hình.

```brain
rank(-ts_delta(close, 5))
```

> [!tip]
> Hãy coi alpha đầu tiên của bạn là bài tập hiểu nền tảng, không phải để nộp: xem đường PnL, turnover, và thử đổi Neutralization để thấy kết quả thay đổi ra sao.

## 6. Bẫy thường gặp

- Nghĩ alpha phải dự báo giá **tăng hay giảm**: alpha chỉ cần xếp thứ tự **tương đối** đúng.
- Nhầm nghĩa học thuật của alpha (lợi suất vượt trội) với alpha trên BRAIN (công thức tạo trọng số).
- Quên rằng nhân alpha với số dương hay cộng hằng số không thay đổi danh mục.
- Kỳ vọng thu nhập ngay: chương trình consultant cần điểm, cấp độ, và lời mời.

## 7. Kiểm tra nhanh

```quiz
? Theo 101 Formulaic Alphas, “delay-1” nghĩa là gì?
+ Alpha được giao dịch vào ngày sau ngày của dữ liệu mới nhất dùng để tính nó
- Alpha chờ 1 giờ sau khi mở cửa
- Alpha dùng dữ liệu trễ 1 tuần
> Delay đếm số ngày giữa dữ liệu mới nhất và thời điểm giao dịch.

? Alpha A và alpha B = 3·A + 7 tạo ra danh mục thế nào trên BRAIN?
+ Giống hệt nhau, vì trung hoà và chuẩn hoá loại bỏ hằng số cộng và hệ số nhân dương
- B có vốn gấp 3
- B luôn long nhiều hơn
> Trừ trung bình xoá +7; chia tổng trị tuyệt đối xoá hệ số 3.

? Theo trang consultant chính thức, điều kiện để có thể được mời là gì?
- Có bằng thạc sĩ tài chính
+ Đạt 10.000 điểm trên BRAIN và lên cấp Gold
- Nộp 1 alpha có Sharpe trên 3
> Trang ghi: đạt 10.000 điểm và cấp Gold thì có thể nhận lời mời (không phải tự động).
```

## 8. Đọc thêm

- [WorldQuant BRAIN: Consultant Program](https://worldquantbrain.com/consultant).
- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991), mục 2.
- [Quantt: WorldQuant BRAIN Review 2026](https://www.quantt.co.uk/resources/worldquant-brain).
::: en
## 1. Core idea

WorldQuant's definition: "Alphas as mathematical models that seek to predict the future price movements of various financial instruments" (consultant page, checked 22 Dec 2026). The IQC rules are more concrete: an alpha uses historical data and predefined operators to "simulate equity positions, assigning weights to securities based on a prediction of the expected returns in the next-defined time period".

In short, on BRAIN an alpha is **a formula returning one number per stock per day**; that number becomes a capital weight.

## 2. How it works

1. You write an expression, e.g. `rank(-ts_delta(close, 5))`.
2. Each day it returns a value for every stock in the universe.
3. The platform neutralizes (subtracts group means), scales and caps weights: a dollar-neutral **long–short** book.
4. The book is held to the next day, PnL is booked, and the loop repeats.

**Delay** (per 101 Formulaic Alphas): delay-1 means the alpha trades on the day **after** its most recent data; delay-0 means the data time coincides with the trading time, usually trading near the close. Four of the paper's 101 alphas are delay-0 (numbers 42, 48, 53, 54).

**Two founding idea families** (also from the paper): mean-reversion (opposite sign to the underlying return) and momentum (same sign). Complex alphas usually mix small blocks of both.

## 3. Mathematics

An alpha maps $\alpha:\mathcal F_t\to\R^{N_t}$, from information up to day $t$ to a vector of values for $N_t$ stocks. Weights:

$$w_{i,t}=\frac{\alpha_{i,t}-\bar\alpha_{G(i),t}}{\sum_j\big|\alpha_{j,t}-\bar\alpha_{G(j),t}\big|}$$

with $\bar\alpha_{G(i),t}$ the mean of stock $i$'s neutralization group. Next-day PnL:

$$[[f-pnl]] \mathrm{PnL}_{t+1}=\sum_i w_{i,t}\,r_{i,t+1}$$

So any **monotonically increasing** transform of an alpha (e.g. `rank`) keeps the order, and multiplying by a positive constant changes nothing after scaling.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(30)
T, N = 500, 300
dates = pd.bdate_range("2022-01-03", periods=T)
close = pd.DataFrame(50 * np.exp(np.cumsum(rng.normal(0, 0.02, (T, N)), axis=0)), index=dates)
ret = close.pct_change()

def book(alpha):
    w = alpha.sub(alpha.mean(axis=1), axis=0)
    return w.div(w.abs().sum(axis=1), axis=0)

alpha = (-(close - close.shift(5))).rank(axis=1, pct=True)          # rank(-ts_delta(close, 5))
w = book(alpha)
print("net exposure (should be 0):", float(w.sum(axis=1).abs().max().round(12)))
print("gross exposure on the last day (should be 1):", round(float(w.abs().sum(axis=1).iloc[-1]), 12))
print("long names / short names on last day:", int((w.iloc[-1] > 0).sum()), int((w.iloc[-1] < 0).sum()))
same = np.allclose(book(alpha).fillna(0), book(3 * alpha + 7).fillna(0))
print("3*alpha+7 gives the same book:", same)
```

## 5. BRAIN connection: the path to Research Consultant

The official consultant page (checked 22 Dec 2026) lists four steps: **Sign up → Learn → Submit Alphas → Onboard**. Points accrue from submitting alphas that meet the criteria; "Once you hit 10,000 points on BRAIN and reach gold, you may receive an invitation to join" the programme. Vietnam is among the 17 listed regions. Pay is merit-based; the Quantt review stresses that the income figures on the page are attainable at top levels, not typical outcomes.

```brain
rank(-ts_delta(close, 5))
```

> [!tip]
> Treat your first alpha as an exercise in understanding the platform, not a submission: study the PnL curve and turnover, and change Neutralization to see how results move.

## 6. Pitfalls

- Thinking an alpha must predict **up or down**: it only needs the **relative** order right.
- Confusing alpha in the academic sense (excess return) with an alpha on BRAIN (a weight-producing formula).
- Forgetting that scaling an alpha by a positive number or adding a constant leaves the book unchanged.
- Expecting income immediately: the consultant programme needs points, a level and an invitation.

## 7. Quick check

```quiz
? Per 101 Formulaic Alphas, what does "delay-1" mean?
+ The alpha trades on the day after the date of the most recent data used to compute it
- The alpha waits an hour after the open
- The alpha uses week-old data
> Delay counts the days between the latest data and the trade.

? On BRAIN, how do alpha A and alpha B = 3·A + 7 compare?
+ Identical books, because neutralization and scaling remove the constant and the positive factor
- B has 3× the capital
- B is always longer
> De-meaning removes the +7; dividing by the absolute sum removes the factor 3.

? According to the official consultant page, what may lead to an invitation?
- A master's degree in finance
+ Reaching 10,000 points on BRAIN and the Gold level
- One alpha with Sharpe above 3
> The page says 10,000 points and Gold may bring an invitation (not automatically).
```

## 8. Further reading

- [WorldQuant BRAIN: Consultant Program](https://worldquantbrain.com/consultant).
- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991), section 2.
- [Quantt: WorldQuant BRAIN Review 2026](https://www.quantt.co.uk/resources/worldquant-brain).
