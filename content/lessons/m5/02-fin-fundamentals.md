---
id: fin-fundamentals
module: m5
order: 2
minutes: 30
terms: fundamental-data, value-factor, reporting-lag, point-in-time
vi.title: Dữ liệu cơ bản: báo cáo tài chính thành tín hiệu
en.title: Fundamental data: from financial statements to signals
vi.summary: Ba báo cáo tài chính, các tỷ số định giá và chất lượng, cách xử lý dữ liệu theo quý, độ trễ công bố, và vì sao tín hiệu cơ bản có turnover thấp.
en.summary: The three statements, valuation and quality ratios, handling quarterly data and reporting lags, and why fundamental signals have low turnover.
---
::: vi
## 1. Bản chất

Giá phản ánh kỳ vọng; báo cáo tài chính cho biết công ty **thật sự** làm ăn ra sao. Alpha cơ bản so sánh hai thứ này: công ty nào đang rẻ so với lợi nhuận, công ty nào có chất lượng lợi nhuận tốt, công ty nào đang cải thiện.

| Báo cáo | Ví dụ khoản mục | Câu hỏi |
| --- | --- | --- |
| Kết quả kinh doanh | doanh thu, lợi nhuận, EPS | Kiếm được bao nhiêu? |
| Cân đối kế toán | tài sản, nợ, vốn chủ sở hữu | Sở hữu gì, nợ gì? |
| Lưu chuyển tiền tệ | dòng tiền hoạt động, capex | Tiền thật vào ra thế nào? |

## 2. Cách hoạt động

- **Tỷ số thay cho số tuyệt đối**: lợi nhuận 1 tỷ USD lớn với công ty nhỏ, nhỏ với công ty khổng lồ. Dùng lợi nhuận/vốn hoá (earnings yield), giá trị sổ sách/vốn hoá (book-to-market), lợi nhuận/tài sản (ROA).
- **Tần suất quý**: giá trị đứng yên giữa các kỳ báo cáo. Lấp bằng giá trị gần nhất **đã công bố**.
- **Độ trễ công bố**: chỉ dùng số liệu từ ngày công bố.
- **Thay đổi**: tốc độ cải thiện (tăng trưởng lợi nhuận, thay đổi biên lợi nhuận) thường có thông tin khác với mức.

Tín hiệu cơ bản thay đổi chậm nên **turnover thấp**: hợp với Fitness trên BRAIN, nhưng IC mỗi ngày thường nhỏ.

## 3. Toán

$$\text{Earnings yield}=\frac{\text{EPS}\times\text{số cổ phiếu}}{\text{vốn hoá}}=\frac{\text{lợi nhuận}}{\text{cap}},\qquad \text{B/M}=\frac{\text{vốn chủ sở hữu}}{\text{cap}}$$

Tăng trưởng so cùng kỳ: $g_t=\frac{E_t-E_{t-4q}}{|E_{t-4q}|}$ (chia trị tuyệt đối để xử lý lợi nhuận âm).

Lấp dữ liệu theo thời điểm: $x^{\text{pit}}_{t}=x_{q^*}$ với $q^*$ là kỳ báo cáo gần nhất có ngày công bố $\le t$.

## 4. Python

```python
import numpy as np
import pandas as pd

days = pd.bdate_range("2023-01-02", "2023-12-29")
reports = pd.DataFrame({
    "period_end": pd.to_datetime(["2022-12-31", "2023-03-31", "2023-06-30", "2023-09-30"]),
    "release":    pd.to_datetime(["2023-02-15", "2023-05-10", "2023-08-09", "2023-11-08"]),
    "earnings":   [120.0, 80.0, 95.0, 130.0],
})
wrong = reports.set_index("period_end")["earnings"].reindex(days, method="ffill")    # stamped at period end
right = reports.set_index("release")["earnings"].reindex(days, method="ffill")       # available at release
check = pd.DataFrame({"wrong": wrong, "right": right})
print(check.loc[["2023-04-03", "2023-05-09", "2023-05-10"]])

cap = pd.Series(2000.0, index=days)
earnings_yield = right * 4 / cap                                                     # annualized quarterly earnings
print("earnings yield on 2023-12-01:", round(earnings_yield.loc["2023-12-01"], 3))
print("days the 'wrong' version leaks the future:", int((wrong != right).sum()))
```

Phiên bản “sai” biết lợi nhuận quý I từ ngày 3/4, trong khi thị trường chỉ biết từ 10/5: hơn một tháng nhìn trước tương lai.

## 5. Kết nối với BRAIN

BRAIN cung cấp các bộ dữ liệu cơ bản đã được căn thời gian. Ý tưởng điển hình (tên trường **minh hoạ**, hãy tra Data Explorer để có tên thật):

```brain
group_rank(earnings / cap, industry)
```

So sánh định giá **trong ngành** công bằng hơn: ngân hàng và công ty phần mềm có mức P/E bình thường rất khác nhau.

> [!warn]
> Tên trường dữ liệu cơ bản (ví dụ `earnings`) ở đây chỉ để minh hoạ. Mỗi bộ dữ liệu trên BRAIN có tên trường, tần suất và độ phủ riêng; đọc mô tả trong Data Explorer trước khi dùng.

## 6. Bẫy thường gặp

- Gắn số liệu vào ngày kết thúc kỳ thay vì ngày công bố.
- Dùng số liệu đã điều chỉnh lại (restated) cho quá khứ.
- So sánh tỷ số giữa các ngành có cấu trúc khác nhau.
- Mẫu số âm hoặc gần 0 (lợi nhuận âm trong P/E): dùng earnings yield thay vì P/E.

## 7. Kiểm tra nhanh

```quiz
? Vì sao nên dùng earnings yield (E/P) thay vì P/E?
+ E/P xử lý được lợi nhuận âm và gần 0 mà không bùng nổ giá trị
- P/E không có trên BRAIN
- E/P luôn lớn hơn
> P/E có mẫu số là lợi nhuận, nên lợi nhuận gần 0 làm tỷ số vô cùng lớn và đổi dấu khó hiểu.

? Báo cáo quý I công bố ngày 10/5. Backtest ngày 20/4 được dùng số liệu nào?
- Quý I
+ Quý IV năm trước (số đã công bố gần nhất)
- Không có số liệu nào
> Tại 20/4 thị trường mới chỉ biết báo cáo quý IV năm trước.

? Vì sao tín hiệu cơ bản thường có turnover thấp?
- Vì BRAIN tự giảm turnover cho chúng
+ Vì dữ liệu chỉ đổi theo quý nên thứ hạng cổ phiếu thay đổi chậm
- Vì cổ phiếu giá trị ít giao dịch
> Giữa các kỳ báo cáo, chỉ giá làm tín hiệu thay đổi.
```

## 8. Đọc thêm

- [machine-learning-for-trading](https://github.com/stefan-jansen/machine-learning-for-trading): chương về dữ liệu cơ bản và alpha factor.
- [Ricequant Docs](https://www.ricequant.com/doc/): tài liệu dữ liệu tài chính và nhân tố (tiếng Trung).
::: en
## 1. Core idea

Prices reflect expectations; financial statements tell how a company is **actually** doing. Fundamental alphas compare the two: which firms are cheap relative to earnings, which have high-quality earnings, which are improving.

| Statement | Example items | Question |
| --- | --- | --- |
| Income statement | revenue, earnings, EPS | How much does it earn? |
| Balance sheet | assets, debt, equity | What does it own and owe? |
| Cash flow | operating cash flow, capex | How does real cash move? |

## 2. How it works

- **Ratios, not raw numbers**: USD 1 billion of earnings is large for a small firm and small for a giant. Use earnings/cap (earnings yield), book/cap (book-to-market), earnings/assets (ROA).
- **Quarterly frequency**: values sit still between reports. Fill with the latest **released** value.
- **Reporting lag**: use numbers only from their release date.
- **Changes**: improvement (earnings growth, margin change) often carries different information from levels.

Fundamental signals move slowly, so **turnover is low**: good for Fitness on BRAIN, though the daily IC is usually small.

## 3. Mathematics

$$\text{Earnings yield}=\frac{\text{EPS}\times\text{shares}}{\text{cap}}=\frac{\text{earnings}}{\text{cap}},\qquad \text{B/M}=\frac{\text{book equity}}{\text{cap}}$$

Year-over-year growth: $g_t=\frac{E_t-E_{t-4q}}{|E_{t-4q}|}$ (absolute value handles negative earnings).

Point-in-time filling: $x^{\text{pit}}_{t}=x_{q^*}$ where $q^*$ is the latest report with release date $\le t$.

## 4. Python

```python
import numpy as np
import pandas as pd

days = pd.bdate_range("2023-01-02", "2023-12-29")
reports = pd.DataFrame({
    "period_end": pd.to_datetime(["2022-12-31", "2023-03-31", "2023-06-30", "2023-09-30"]),
    "release":    pd.to_datetime(["2023-02-15", "2023-05-10", "2023-08-09", "2023-11-08"]),
    "earnings":   [120.0, 80.0, 95.0, 130.0],
})
wrong = reports.set_index("period_end")["earnings"].reindex(days, method="ffill")    # stamped at period end
right = reports.set_index("release")["earnings"].reindex(days, method="ffill")       # available at release
check = pd.DataFrame({"wrong": wrong, "right": right})
print(check.loc[["2023-04-03", "2023-05-09", "2023-05-10"]])

cap = pd.Series(2000.0, index=days)
earnings_yield = right * 4 / cap                                                     # annualized quarterly earnings
print("earnings yield on 2023-12-01:", round(earnings_yield.loc["2023-12-01"], 3))
print("days the 'wrong' version leaks the future:", int((wrong != right).sum()))
```

The "wrong" version knows Q1 earnings from 3 April while the market learns them on 10 May: more than a month of look-ahead.

## 5. BRAIN connection

BRAIN provides time-aligned fundamental datasets. A typical idea (field names are **illustrative**; look up real ones in the Data Explorer):

```brain
group_rank(earnings / cap, industry)
```

Comparing valuation **within an industry** is fairer: banks and software firms have very different normal P/E levels.

> [!warn]
> Fundamental field names such as `earnings` are illustrative only. Each BRAIN dataset has its own field names, frequency and coverage; read its description in the Data Explorer first.

## 6. Pitfalls

- Stamping numbers at period end instead of release date.
- Using restated numbers for the past.
- Comparing ratios across industries with different structures.
- Negative or near-zero denominators (negative earnings in P/E): use earnings yield instead of P/E.

## 7. Quick check

```quiz
? Why prefer earnings yield (E/P) to P/E?
+ E/P handles negative and near-zero earnings without blowing up
- P/E is not on BRAIN
- E/P is always larger
> P/E divides by earnings, so near-zero earnings make it explode and flip sign confusingly.

? Q1 results are released on 10 May. Which numbers may a backtest use on 20 April?
- Q1
+ Last year's Q4 (the latest released report)
- None
> On 20 April the market only knows last year's Q4 report.

? Why do fundamental signals usually have low turnover?
- BRAIN lowers their turnover automatically
+ The data changes quarterly, so stock rankings move slowly
- Value stocks trade less
> Between reports, only the price moves the signal.
```

## 8. Further reading

- [machine-learning-for-trading](https://github.com/stefan-jansen/machine-learning-for-trading): chapters on fundamental data and alpha factors.
- [Ricequant Docs](https://www.ricequant.com/doc/): financial data and factor documentation (Chinese).
