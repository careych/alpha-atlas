---
id: fin-price-volume
module: m5
order: 1
minutes: 30
terms: ohlcv, vwap, adjusted-price, market-cap, adv, liquidity, universe
vi.title: Dữ liệu giá–khối lượng: OHLCV, VWAP, vốn hoá, ADV
en.title: Price–volume data: OHLCV, VWAP, market cap, ADV
vi.summary: Hiểu từng trường giá–khối lượng nói gì về hành vi giao dịch trong ngày, vì sao phải điều chỉnh giá, và cách chuẩn hoá theo quy mô và thanh khoản.
en.summary: What each price–volume field says about a day's trading, why prices must be adjusted, and how to normalize by size and liquidity.
---
::: vi
## 1. Bản chất

Dữ liệu giá–khối lượng là nguyên liệu phổ biến nhất của alpha: có cho mọi cổ phiếu, mọi ngày, cập nhật nhanh. Mỗi trường kể một phần câu chuyện của phiên giao dịch:

| Trường | Nói gì |
| --- | --- |
| `open`, `close` | Giá đầu và cuối phiên; `close - open` là chiều đi trong phiên |
| `high`, `low` | Biên độ dao động; `high - low` đo biến động trong ngày |
| `vwap` | Giá trung bình có trọng số khối lượng: “giá công bằng” của ngày |
| `volume` | Mức quan tâm; tăng đột biến thường đi kèm tin tức |
| `cap` | Quy mô công ty |
| `adv20` | Khối lượng (giá trị) giao dịch trung bình 20 ngày: thanh khoản |

## 2. Cách hoạt động

**Vị trí giá đóng cửa trong biên độ ngày**: $(close-low)/(high-low)$ gần 1 nghĩa là đóng cửa sát mức cao nhất (bên mua thắng cuối phiên). Đây là thành phần của nhiều alpha trong 101 Formulaic Alphas (ví dụ Alpha#101 dùng `(close - open) / ((high - low) + .001)`).

**Chuẩn hoá**: cổ phiếu lớn có khối lượng lớn, cổ phiếu giá cao có chênh lệch giá tuyệt đối lớn. Để so sánh được giữa cổ phiếu, chia cho mức “bình thường” của chính nó: `volume / adv20`, `(close - vwap) / close`.

**Điều chỉnh giá**: chia tách và cổ tức làm giá nhảy mà nhà đầu tư không lời lỗ; lợi suất phải tính từ giá đã điều chỉnh.

## 3. Toán

$$\mathrm{VWAP}=\frac{\sum_k p_k v_k}{\sum_k v_k},\qquad \mathrm{ADV}_{d}=\frac{1}{d}\sum_{k=0}^{d-1}p_{t-k}v_{t-k}$$

Khối lượng bất thường (so với chính cổ phiếu):

$$\text{AbnVol}_{i,t}=\frac{v_{i,t}}{\frac{1}{20}\sum_{k=1}^{20}v_{i,t-k}}$$

Vị trí đóng cửa: $\text{CLV}_{i,t}=\frac{(c-l)-(h-c)}{h-l}\in[-1,1]$ (Alpha#100 của 101 Formulaic Alphas dùng đúng đại lượng này nhân khối lượng).

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(26)
N = 1000
cap = np.exp(rng.normal(22, 1.5, N))                     # market caps, log-normal
adv20 = cap * np.exp(rng.normal(-5.5, 0.4, N))           # big firms trade more
abnormal = np.exp(rng.normal(0, 0.5, N))                 # today's surprise factor
volume_value = adv20 * abnormal
df = pd.DataFrame({"cap": cap, "volume": volume_value, "adv20": adv20})

raw = df["volume"].rank(pct=True)
rel = (df["volume"] / df["adv20"]).rank(pct=True)
size = df["cap"].rank(pct=True)
print("corr(rank(volume), size)        :", round(raw.corr(size), 3))
print("corr(rank(volume/adv20), size)  :", round(rel.corr(size), 3))

h, l, o, c = 105.0, 98.0, 99.0, 104.0
print("close location value:", round(((c - l) - (h - c)) / (h - l), 3), "| alpha#101 piece:", round((c - o) / ((h - l) + 0.001), 3))
```

`rank(volume)` gần như trùng với quy mô công ty; `rank(volume / adv20)` gần như không liên quan đến quy mô, đúng là “khối lượng bất thường”.

## 5. Kết nối với BRAIN

```brain
rank(volume / adv20) * rank(-(close - vwap) / close)
```

Biểu thức trên kết hợp “khối lượng bất thường” với “giá đóng cửa thấp hơn VWAP” (đảo chiều trong ngày khi có dòng tiền lớn). Đây là một giả thuyết để kiểm tra, không phải alpha đã được chứng minh.

> [!tip]
> Khi thấy một alpha giá–khối lượng tốt, hãy kiểm tra tương quan của nó với `rank(cap)`. Nếu cao, có thể bạn chỉ đang tái tạo nhân tố quy mô.

## 6. Bẫy thường gặp

- Lợi suất từ giá chưa điều chỉnh.
- So sánh khối lượng thô giữa cổ phiếu.
- `high - low` bằng 0 (ngừng giao dịch): chia cho 0; thêm hằng số nhỏ như Alpha#101 (`+ .001`).
- Dùng `close` của ngày $t$ khi giả định giao dịch ở giá mở cửa ngày $t$.

## 7. Kiểm tra nhanh

```quiz
? Vì sao `volume / adv20` tốt hơn `volume` để đo khối lượng bất thường?
+ Nó so khối lượng hôm nay với mức bình thường của chính cổ phiếu, loại bỏ hiệu ứng quy mô
- Vì adv20 luôn lớn hơn volume
- Vì BRAIN không có trường volume
> Công ty lớn luôn giao dịch nhiều; tỷ lệ so với trung bình của chính nó mới đo “bất thường”.

? Giá: high 105, low 98, close 104. Giá trị (close − low − (high − close)) / (high − low) gần bằng bao nhiêu?
- −0,71
+ 0,71
- 0
> ((104 − 98) − (105 − 104)) / 7 = 5/7 ≈ 0,71: đóng cửa gần mức cao nhất.

? Cổ phiếu chia tách 2:1. Nếu không điều chỉnh giá, alpha sẽ thấy gì?
- Không có gì thay đổi
+ Một “cú giảm 50%” giả trong một ngày
- Khối lượng giảm một nửa
> Giá danh nghĩa giảm một nửa dù giá trị nắm giữ không đổi.
```

## 8. Đọc thêm

- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991), phụ lục A.2: định nghĩa returns, vwap, cap, adv{d}.
- [machine-learning-for-trading](https://github.com/stefan-jansen/machine-learning-for-trading): chương về dữ liệu thị trường.
::: en
## 1. Core idea

Price–volume data is the most common alpha ingredient: available for every stock, every day, updated quickly. Each field tells part of the session's story:

| Field | What it says |
| --- | --- |
| `open`, `close` | First and last prices; `close - open` is the session's direction |
| `high`, `low` | The range; `high - low` measures intraday volatility |
| `vwap` | Volume-weighted average price: the day's "fair price" |
| `volume` | Attention; spikes often accompany news |
| `cap` | Company size |
| `adv20` | 20-day average daily traded value: liquidity |

## 2. How it works

**Where the close sits in the day's range**: $(close-low)/(high-low)$ near 1 means the close is near the high (buyers won the end of the day). This piece appears in many alphas of 101 Formulaic Alphas (e.g. Alpha#101 uses `(close - open) / ((high - low) + .001)`).

**Normalization**: big companies trade more, high-priced stocks have larger absolute moves. To compare stocks, divide by each stock's own "normal": `volume / adv20`, `(close - vwap) / close`.

**Price adjustment**: splits and dividends make prices jump without anyone gaining or losing; compute returns from adjusted prices.

## 3. Mathematics

$$\mathrm{VWAP}=\frac{\sum_k p_k v_k}{\sum_k v_k},\qquad \mathrm{ADV}_{d}=\frac{1}{d}\sum_{k=0}^{d-1}p_{t-k}v_{t-k}$$

Abnormal volume (relative to the stock itself):

$$\text{AbnVol}_{i,t}=\frac{v_{i,t}}{\frac{1}{20}\sum_{k=1}^{20}v_{i,t-k}}$$

Close location: $\text{CLV}_{i,t}=\frac{(c-l)-(h-c)}{h-l}\in[-1,1]$ (Alpha#100 of 101 Formulaic Alphas uses exactly this, times volume).

## 4. Python

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(26)
N = 1000
cap = np.exp(rng.normal(22, 1.5, N))                     # market caps, log-normal
adv20 = cap * np.exp(rng.normal(-5.5, 0.4, N))           # big firms trade more
abnormal = np.exp(rng.normal(0, 0.5, N))                 # today's surprise factor
volume_value = adv20 * abnormal
df = pd.DataFrame({"cap": cap, "volume": volume_value, "adv20": adv20})

raw = df["volume"].rank(pct=True)
rel = (df["volume"] / df["adv20"]).rank(pct=True)
size = df["cap"].rank(pct=True)
print("corr(rank(volume), size)        :", round(raw.corr(size), 3))
print("corr(rank(volume/adv20), size)  :", round(rel.corr(size), 3))

h, l, o, c = 105.0, 98.0, 99.0, 104.0
print("close location value:", round(((c - l) - (h - c)) / (h - l), 3), "| alpha#101 piece:", round((c - o) / ((h - l) + 0.001), 3))
```

`rank(volume)` nearly coincides with company size; `rank(volume / adv20)` is almost unrelated to size: genuinely "abnormal volume".

## 5. BRAIN connection

```brain
rank(volume / adv20) * rank(-(close - vwap) / close)
```

This combines "abnormal volume" with "close below VWAP" (intraday reversal on heavy flow). It is a hypothesis to test, not a proven alpha.

> [!tip]
> When a price–volume alpha looks good, check its correlation with `rank(cap)`. If it is high, you may just be rebuilding the size factor.

## 6. Pitfalls

- Returns from unadjusted prices.
- Comparing raw volume across stocks.
- `high - low` equal to 0 (halts): division by zero; add a small constant as Alpha#101 does (`+ .001`).
- Using day-$t$ `close` while assuming trades at day-$t$ open.

## 7. Quick check

```quiz
? Why is `volume / adv20` better than `volume` for abnormal volume?
+ It compares today's volume with the stock's own normal level, removing the size effect
- adv20 is always larger than volume
- BRAIN has no volume field
> Big firms always trade more; only the ratio to their own average measures "abnormal".

? Prices: high 105, low 98, close 104. What is (close − low − (high − close)) / (high − low)?
- −0.71
+ 0.71
- 0
> ((104 − 98) − (105 − 104)) / 7 = 5/7 ≈ 0.71: the close is near the high.

? A stock splits 2:1. Without adjustment, what does an alpha see?
- Nothing changes
+ A fake one-day "50% drop"
- Volume halves
> The nominal price halves although holdings keep their value.
```

## 8. Further reading

- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991), Appendix A.2: definitions of returns, vwap, cap, adv{d}.
- [machine-learning-for-trading](https://github.com/stefan-jansen/machine-learning-for-trading): the market data chapters.
