---
id: py-cross-section
module: m1
order: 4
minutes: 30
terms: cross-section, rank-operator, zscore-operator, group-neutralize, groupby, neutralization, industry-classification
vi.title: Thao tác theo lát cắt ngang: rank, zscore, trung hoà nhóm
en.title: Cross-sectional operations: rank, zscore, group neutralization
vi.summary: Tự cài đặt rank, zscore và group_neutralize bằng pandas để hiểu chính xác các toán tử lát cắt ngang của BRAIN làm gì với tín hiệu.
en.summary: Implement rank, zscore and group_neutralize in pandas to understand exactly what BRAIN's cross-sectional operators do to a signal.
---
::: vi
## 1. Bản chất

Phép toán theo lát cắt ngang so sánh **các cổ phiếu với nhau trong cùng một ngày**. Nó trả lời “hôm nay cổ phiếu này tốt hơn hay kém hơn các cổ phiếu khác?”, chứ không phải “hôm nay cổ phiếu này tốt hơn chính nó hôm qua không?”.

Lý do alpha cần bước này: lợi suất của mọi cổ phiếu có một phần chung (thị trường, ngành). Một alpha long–short chỉ kiếm tiền từ **chênh lệch tương đối**, nên tín hiệu phải được đưa về dạng tương đối mỗi ngày.

## 2. Cách hoạt động

- **rank**: thay giá trị bằng thứ hạng phần trăm trong ngày. Chỉ giữ thứ tự, bỏ khoảng cách.
- **zscore**: trừ trung bình ngày, chia độ lệch chuẩn ngày. Giữ khoảng cách tương đối.
- **trung hoà nhóm**: trừ trung bình của **nhóm ngành** chứa cổ phiếu. Sau bước này, tổng tín hiệu trong mỗi ngành mỗi ngày bằng 0.

Một tính chất quan trọng của rank: mọi phép biến đổi **đơn điệu tăng** (log, căn bậc hai, nhân với số dương) không làm đổi rank. Vì vậy `rank(volume)` và `rank(log(volume))` cho cùng kết quả.

## 3. Toán

Rank phần trăm của cổ phiếu $i$ ngày $t$ trong tập $\mathcal{U}_t$ gồm $N_t$ cổ phiếu:

$$\rank(x)_{t,i}=\frac{\#\{j\in\mathcal{U}_t:\ x_{t,j}\le x_{t,i}\}}{N_t}$$

Trung hoà theo nhóm $G(i)$ (ví dụ ngành của $i$):

$$\tilde{x}_{t,i}=x_{t,i}-\frac{1}{|G(i)|}\sum_{j\in G(i)}x_{t,j}$$

Khi đó $\sum_{i\in G}\tilde{x}_{t,i}=0$ với mọi nhóm $G$ và mọi ngày $t$: danh mục không đặt cược vào việc cả ngành tăng hay giảm.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(11)
dates = pd.bdate_range("2024-06-03", periods=3)
tickers = [f"S{i}" for i in range(8)]
industry = pd.Series(["Tech", "Tech", "Tech", "Bank", "Bank", "Energy", "Energy", "Energy"], index=tickers)
x = pd.DataFrame(rng.normal(size=(3, 8)), index=dates, columns=tickers)
x.iloc[:, :3] += 2.0                      # Tech stocks all high: an industry effect

r = x.rank(axis=1, pct=True)             # rank(x)
z = x.sub(x.mean(axis=1), axis=0).div(x.std(axis=1), axis=0)            # zscore(x)
gn = x - x.T.groupby(industry).transform("mean").T                      # group_neutralize(x, industry)

print(r.round(2).iloc[0].to_dict())
print(gn.T.groupby(industry).sum().T.round(12))     # zero per industry per day
print((np.log(x - x.min().min() + 1).rank(axis=1, pct=True) == r).all().all())  # rank ignores monotone transforms
```

Bảng `gn` cho thấy sau trung hoà, ba cổ phiếu Tech không còn “được ưu ái” chỉ vì cả ngành cao.

## 5. Kết nối với BRAIN

```brain
group_neutralize(rank(ts_delta(close, 5) / close), industry)
```

| Bước | pandas | BRAIN |
| --- | --- | --- |
| Xếp hạng | `x.rank(axis=1, pct=True)` | `rank(x)` |
| Chuẩn hoá z | `x.sub(mean).div(std)` theo hàng | `zscore(x)` |
| Trừ trung bình ngành | `groupby(industry).transform("mean")` | `group_neutralize(x, industry)` |
| Trừ trung bình thị trường | `x.sub(x.mean(axis=1), axis=0)` | Neutralization = Market |

Cấu hình Neutralization (Market, Sector, Industry, Subindustry) áp dụng phép trung hoà ở **cuối cùng** cho cả alpha, còn `group_neutralize` cho phép bạn trung hoà **một phần** của biểu thức.

> [!warn]
> Tên trường nhóm (`industry`, `subindustry`, `sector`) và tham số của `group_neutralize` lấy theo ghi chú cộng đồng và 101 Formulaic Alphas. Hãy kiểm tra cú pháp chính xác trong mục Operators của BRAIN Learn.

## 6. Bẫy thường gặp

- **Nhóm quá nhỏ**: ngành chỉ có một cổ phiếu thì tín hiệu sau trung hoà luôn bằng 0.
- **Rank với NaN**: pandas bỏ qua NaN, nên $N_t$ thay đổi theo ngày; rank vẫn nằm trong (0, 1].
- **zscore với đuôi dày**: một ngoại lai kéo lệch trung bình và độ lệch chuẩn của cả ngày. Ưu tiên rank, hoặc cắt đuôi trước.
- **Phân ngành không theo thời điểm**: công ty đổi ngành; dùng phân ngành hiện tại cho quá khứ là nhìn trước nhẹ.

## 7. Kiểm tra nhanh

```quiz
? Sau `group_neutralize(x, industry)`, tổng tín hiệu trong mỗi ngành mỗi ngày bằng bao nhiêu?
+ 0
- 1
- Bằng số cổ phiếu trong ngành
> Mỗi cổ phiếu bị trừ trung bình ngành, nên tổng trong ngành bằng 0.

? `rank(volume)` và `rank(log(volume))` khác nhau thế nào?
- rank(log(volume)) bền với ngoại lai hơn
+ Giống hệt nhau, vì log là hàm đơn điệu tăng nên không đổi thứ tự
- rank(log(volume)) bị lỗi vì log âm
> Rank chỉ phụ thuộc thứ tự; mọi phép biến đổi đơn điệu tăng giữ nguyên thứ tự.

? Vì sao alpha long–short cần đưa tín hiệu về dạng tương đối mỗi ngày?
- Để turnover cao hơn
+ Vì lợi nhuận đến từ chênh lệch giữa các cổ phiếu, không phải từ hướng chung của thị trường
- Vì BRAIN không nhận số âm
> Trừ phần chung (thị trường, ngành) giúp alpha chỉ đặt cược vào chênh lệch tương đối.
```

## 8. Đọc thêm

- [pandas DataFrame.rank](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rank.html): tham số `pct`, `method` (xử lý giá trị trùng).
- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991), phụ lục A: định nghĩa `rank` và `indneutralize`.
::: en
## 1. Core idea

A cross-sectional operation compares **stocks with each other on the same day**. It answers "is this stock better or worse than the others today?", not "is this stock better than itself yesterday?".

Why alphas need it: every stock's return has a common part (market, industry). A long–short alpha earns only from **relative** differences, so the signal must be made relative every day.

## 2. How it works

- **rank**: replace values with their percentile rank on the day. Keeps order, drops distances.
- **zscore**: subtract the day's mean, divide by the day's standard deviation. Keeps relative distances.
- **group neutralization**: subtract the mean of the stock's **industry group**. Afterwards the signal sums to zero within each industry every day.

A key property of rank: any **monotonically increasing** transform (log, square root, multiplying by a positive number) leaves ranks unchanged. So `rank(volume)` and `rank(log(volume))` are identical.

## 3. Mathematics

Percentile rank of stock $i$ on day $t$ within the set $\mathcal{U}_t$ of $N_t$ stocks:

$$\rank(x)_{t,i}=\frac{\#\{j\in\mathcal{U}_t:\ x_{t,j}\le x_{t,i}\}}{N_t}$$

Neutralization within group $G(i)$ (e.g. the industry of $i$):

$$\tilde{x}_{t,i}=x_{t,i}-\frac{1}{|G(i)|}\sum_{j\in G(i)}x_{t,j}$$

Then $\sum_{i\in G}\tilde{x}_{t,i}=0$ for every group $G$ and day $t$: the book never bets on a whole industry rising or falling.

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(11)
dates = pd.bdate_range("2024-06-03", periods=3)
tickers = [f"S{i}" for i in range(8)]
industry = pd.Series(["Tech", "Tech", "Tech", "Bank", "Bank", "Energy", "Energy", "Energy"], index=tickers)
x = pd.DataFrame(rng.normal(size=(3, 8)), index=dates, columns=tickers)
x.iloc[:, :3] += 2.0                      # Tech stocks all high: an industry effect

r = x.rank(axis=1, pct=True)             # rank(x)
z = x.sub(x.mean(axis=1), axis=0).div(x.std(axis=1), axis=0)            # zscore(x)
gn = x - x.T.groupby(industry).transform("mean").T                      # group_neutralize(x, industry)

print(r.round(2).iloc[0].to_dict())
print(gn.T.groupby(industry).sum().T.round(12))     # zero per industry per day
print((np.log(x - x.min().min() + 1).rank(axis=1, pct=True) == r).all().all())  # rank ignores monotone transforms
```

The `gn` table shows that after neutralization the three Tech stocks no longer win just because the whole industry is high.

## 5. BRAIN connection

```brain
group_neutralize(rank(ts_delta(close, 5) / close), industry)
```

| Step | pandas | BRAIN |
| --- | --- | --- |
| Rank | `x.rank(axis=1, pct=True)` | `rank(x)` |
| Z-score | row-wise `x.sub(mean).div(std)` | `zscore(x)` |
| Remove industry mean | `groupby(industry).transform("mean")` | `group_neutralize(x, industry)` |
| Remove market mean | `x.sub(x.mean(axis=1), axis=0)` | Neutralization = Market |

The Neutralization setting (Market, Sector, Industry, Subindustry) neutralizes the **whole** alpha at the end, while `group_neutralize` lets you neutralize **part** of an expression.

> [!warn]
> The group field names (`industry`, `subindustry`, `sector`) and the arguments of `group_neutralize` follow community notes and 101 Formulaic Alphas. Check the exact syntax in the Operators section of BRAIN Learn.

## 6. Pitfalls

- **Tiny groups**: an industry with one stock always neutralizes to 0.
- **Rank with NaN**: pandas skips NaN, so $N_t$ varies by day; ranks still lie in (0, 1].
- **zscore with fat tails**: one outlier distorts the whole day's mean and standard deviation. Prefer rank, or clip first.
- **Non point-in-time industries**: firms change industry; applying today's classification to the past is mild look-ahead.

## 7. Quick check

```quiz
? After `group_neutralize(x, industry)`, what does the signal sum to within each industry on each day?
+ 0
- 1
- The number of stocks in the industry
> Each stock has its industry mean removed, so the industry total is 0.

? How do `rank(volume)` and `rank(log(volume))` differ?
- rank(log(volume)) is more robust to outliers
+ They are identical, because log is monotonically increasing and keeps the order
- rank(log(volume)) errors because log can be negative
> Rank depends only on order; any increasing transform preserves order.

? Why must a long–short alpha make its signal relative every day?
- To raise turnover
+ Profit comes from differences between stocks, not from the market's overall direction
- BRAIN does not accept negative numbers
> Removing the common part (market, industry) leaves only bets on relative performance.
```

## 8. Further reading

- [pandas DataFrame.rank](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rank.html): the `pct` and `method` (ties) arguments.
- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991), Appendix A: definitions of `rank` and `indneutralize`.
