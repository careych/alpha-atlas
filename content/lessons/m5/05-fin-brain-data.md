---
id: fin-brain-data
module: m5
order: 5
minutes: 25
terms: data-field, brain-platform, nan-value, point-in-time, fundamental-data
vi.title: Đọc một bộ dữ liệu trên BRAIN như nhà nghiên cứu
en.title: Reading a BRAIN dataset like a researcher
vi.summary: Trước khi viết biểu thức với một trường dữ liệu mới, hãy hỏi năm câu: nó đo gì, cập nhật khi nào, phủ bao nhiêu cổ phiếu, phân phối ra sao, và có lý do kinh tế nào để nó dự báo lợi suất.
en.summary: Before writing an expression with a new data field, ask five questions: what it measures, when it updates, how many stocks it covers, how it is distributed, and why it should predict returns.
---
::: vi
## 1. Bản chất

Trang consultant của WorldQuant nhắc tới “400,000+ data fields from 12 regions” cho consultant. Với số lượng đó, kỹ năng quan trọng không phải là thử từng trường, mà là **đọc** một trường dữ liệu và quyết định nó đáng thử hay không. Một trường tốt cho alpha phải có thông tin chưa được giá phản ánh hết, và phải dùng đúng cách.

## 2. Cách hoạt động: năm câu hỏi

| Câu hỏi | Vì sao quan trọng | Phản ứng trong biểu thức |
| --- | --- | --- |
| Đo cái gì, đơn vị gì? | Quyết định cách chuẩn hoá | chia cho `cap`, `close`, hoặc `rank` |
| Cập nhật khi nào (ngày, quý, theo sự kiện)? | Dữ liệu thưa cần lấp; tín hiệu chậm cho turnover thấp | lấp giá trị gần nhất, dùng `ts_*` dài |
| Phủ bao nhiêu cổ phiếu? | Độ phủ thấp làm alpha tập trung vào ít cổ phiếu | kết hợp với tín hiệu khác hoặc đổi vũ trụ |
| Phân phối thế nào? | Đuôi dày, lệch, nhiều giá trị 0 | `rank`, winsorize, `log` |
| Vì sao nó dự báo lợi suất? | Lý do kinh tế giảm nguy cơ tương quan giả | viết giả thuyết trước khi mô phỏng |

## 3. Toán

Độ phủ theo ngày: $\text{coverage}_t=\frac{\#\{i\in\mathcal U_t: x_{i,t}\text{ không NaN}\}}{|\mathcal U_t|}$.

Tần suất cập nhật ước lượng bằng tỷ lệ ngày giá trị thay đổi: $\frac{1}{T}\sum_t\mathbf 1[x_{i,t}\ne x_{i,t-1}]$. Trường thay đổi mỗi ngày cho turnover cao; trường đổi theo quý cho turnover thấp.

Tự tương quan của **thứ hạng** theo thời gian, $\Corr\big(\rank(x)_t,\rank(x)_{t-1}\big)$, dự báo turnover của alpha dựa trên trường đó: càng gần 1, turnover càng thấp.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(29)
T, N = 260, 300
dates = pd.bdate_range("2024-01-01", periods=T)
quarter_vals = rng.lognormal(0, 1, size=(4, N))
quarter_of_day = np.minimum(np.arange(T) // 65, 3)
field = pd.DataFrame(quarter_vals[quarter_of_day], index=dates)        # a quarterly field
field.iloc[:, rng.choice(N, 90, replace=False)] = np.nan                # 30% of stocks never covered
field.iloc[::7] = np.nan                                                # some missing days

coverage = field.notna().mean(axis=1)
filled = field.ffill(limit=10)                                          # forward-fill short gaps only
change_rate = (filled.diff().abs() > 0).mean().mean()
r = filled.rank(axis=1, pct=True)
rank_autocorr = r.corrwith(r.shift(1), axis=1).mean()
print("mean coverage raw / filled:", round(coverage.mean(), 3), round(filled.notna().mean(axis=1).mean(), 3))
print("share of days the value changes:", round(change_rate, 4))
print("rank autocorrelation (turnover proxy):", round(rank_autocorr, 3))
print("skew of raw values:", round(pd.Series(field.stack()).skew(), 2), "| skew of log:", round(np.log(pd.Series(field.stack())).skew(), 2))
```

## 5. Kết nối với BRAIN

Quy trình thực tế khi gặp một trường mới trong Data Explorer:
1. Đọc mô tả, đơn vị, tần suất.
2. Mô phỏng phiên bản đơn giản nhất: `rank(field)` hoặc `rank(field / cap)`.
3. Nhìn turnover, Sharpe, độ phủ trên đường PnL; thử dấu ngược nếu lý do kinh tế cho phép.
4. Chỉ sau đó mới thêm `ts_*`, `group_*`.

```brain
rank(ts_delta(field, 65))
```

> [!warn]
> `field` ở đây là tên giữ chỗ. Tên trường, cách BRAIN xử lý NaN (tham số NaN handling trong cấu hình) và các toán tử lấp dữ liệu như `ts_backfill` cần được kiểm tra trong BRAIN Learn và Data Explorer.

## 6. Bẫy thường gặp

- Dùng trường mà không đọc mô tả: hiểu sai dấu hoặc đơn vị.
- Lấp NaN quá dài: giá trị cũ hàng tháng vẫn được dùng như mới.
- Alpha có độ phủ 10%: Sharpe đẹp nhưng chỉ đặt cược vào vài trăm cổ phiếu, rủi ro tập trung.
- Thử mọi trường không có giả thuyết: data snooping quy mô lớn.

## 7. Kiểm tra nhanh

```quiz
? Một trường chỉ thay đổi mỗi quý. Alpha `rank(field)` dự kiến có turnover thế nào?
+ Thấp, vì thứ hạng cổ phiếu ít thay đổi giữa các kỳ báo cáo
- Rất cao
- Không xác định được
> Tự tương quan của thứ hạng cao nên trọng số ít đổi từ ngày này sang ngày khác.

? Vì sao nên viết lý do kinh tế trước khi mô phỏng một trường mới?
- BRAIN yêu cầu
+ Để giảm nguy cơ chọn ra tương quan giả khi thử rất nhiều trường
- Để turnover thấp hơn
> Có giả thuyết trước giúp phân biệt phát hiện thật với kết quả may rủi.

? Trường có phân phối lệch phải mạnh (nhiều giá trị nhỏ, vài giá trị rất lớn). Biến đổi nào hợp lý?
+ `rank` hoặc `log` trước khi dùng
- Nhân với 100
- Không cần làm gì
> Rank và log làm giảm ảnh hưởng của vài giá trị cực lớn.
```

## 8. Đọc thêm

- [WorldQuant BRAIN: Consultant Program](https://worldquantbrain.com/consultant).
- [machine-learning-for-trading](https://github.com/stefan-jansen/machine-learning-for-trading): chương về dữ liệu thay thế (alternative data).
::: en
## 1. Core idea

WorldQuant's consultant page mentions "400,000+ data fields from 12 regions" for consultants. At that scale the key skill is not trying every field but **reading** a field and deciding whether it is worth a try. A useful field carries information prices have not fully absorbed, and it must be used correctly.

## 2. How it works: five questions

| Question | Why it matters | Response in the expression |
| --- | --- | --- |
| What does it measure, in which units? | Decides how to normalize | divide by `cap`, `close`, or `rank` |
| When does it update (daily, quarterly, on events)? | Sparse data needs filling; slow signals mean low turnover | fill the latest value, longer `ts_*` windows |
| How many stocks does it cover? | Low coverage concentrates the alpha in few names | combine with other signals or change universe |
| How is it distributed? | Fat tails, skew, many zeros | `rank`, winsorize, `log` |
| Why should it predict returns? | An economic reason lowers the risk of spurious correlation | write the hypothesis before simulating |

## 3. Mathematics

Daily coverage: $\text{coverage}_t=\frac{\#\{i\in\mathcal U_t: x_{i,t}\text{ not NaN}\}}{|\mathcal U_t|}$.

Update frequency is estimated by the share of days the value changes: $\frac{1}{T}\sum_t\mathbf 1[x_{i,t}\ne x_{i,t-1}]$. Daily-changing fields mean high turnover; quarterly ones, low turnover.

The time autocorrelation of **ranks**, $\Corr\big(\rank(x)_t,\rank(x)_{t-1}\big)$, predicts the turnover of an alpha built on the field: the closer to 1, the lower the turnover.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(29)
T, N = 260, 300
dates = pd.bdate_range("2024-01-01", periods=T)
quarter_vals = rng.lognormal(0, 1, size=(4, N))
quarter_of_day = np.minimum(np.arange(T) // 65, 3)
field = pd.DataFrame(quarter_vals[quarter_of_day], index=dates)        # a quarterly field
field.iloc[:, rng.choice(N, 90, replace=False)] = np.nan                # 30% of stocks never covered
field.iloc[::7] = np.nan                                                # some missing days

coverage = field.notna().mean(axis=1)
filled = field.ffill(limit=10)                                          # forward-fill short gaps only
change_rate = (filled.diff().abs() > 0).mean().mean()
r = filled.rank(axis=1, pct=True)
rank_autocorr = r.corrwith(r.shift(1), axis=1).mean()
print("mean coverage raw / filled:", round(coverage.mean(), 3), round(filled.notna().mean(axis=1).mean(), 3))
print("share of days the value changes:", round(change_rate, 4))
print("rank autocorrelation (turnover proxy):", round(rank_autocorr, 3))
print("skew of raw values:", round(pd.Series(field.stack()).skew(), 2), "| skew of log:", round(np.log(pd.Series(field.stack())).skew(), 2))
```

## 5. BRAIN connection

A practical routine for a new field in the Data Explorer:
1. Read its description, units and frequency.
2. Simulate the simplest version: `rank(field)` or `rank(field / cap)`.
3. Look at turnover, Sharpe and coverage on the PnL curve; try the opposite sign if the economics allow.
4. Only then add `ts_*` and `group_*` operators.

```brain
rank(ts_delta(field, 65))
```

> [!warn]
> `field` is a placeholder. Field names, how BRAIN handles NaN (the NaN-handling setting) and filling operators such as `ts_backfill` should be checked in BRAIN Learn and the Data Explorer.

## 6. Pitfalls

- Using a field without reading its description: wrong sign or units.
- Filling NaN too long: month-old values used as fresh.
- An alpha with 10% coverage: nice Sharpe, but bets on a few hundred names, concentrated risk.
- Trying every field with no hypothesis: data snooping at scale.

## 7. Quick check

```quiz
? A field only changes each quarter. What turnover do you expect from `rank(field)`?
+ Low, because stock rankings barely change between reports
- Very high
- Impossible to say
> Ranks are highly autocorrelated, so weights change little from day to day.

? Why write the economic reason before simulating a new field?
- BRAIN requires it
+ To lower the risk of picking spurious correlations when trying many fields
- To lower turnover
> A prior hypothesis separates real findings from lucky results.

? A field is strongly right-skewed (many small values, a few huge). Which transform fits?
+ `rank` or `log` before use
- Multiply by 100
- Nothing
> Rank and log shrink the influence of a few huge values.
```

## 8. Further reading

- [WorldQuant BRAIN: Consultant Program](https://worldquantbrain.com/consultant).
- [machine-learning-for-trading](https://github.com/stefan-jansen/machine-learning-for-trading): the alternative data chapters.
