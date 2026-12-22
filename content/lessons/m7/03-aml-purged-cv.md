---
id: aml-purged-cv
module: m7
order: 3
minutes: 30
terms: purged-cv, embargo, walk-forward, cross-validation, data-leakage
vi.title: Purged cross-validation và embargo
en.title: Purged cross-validation and embargo
vi.summary: Khi nhãn kéo dài nhiều ngày, mẫu huấn luyện sát tập kiểm tra đã “biết” một phần tương lai. Purging loại chúng, embargo thêm khoảng đệm; tự cài đặt cả hai.
en.summary: When labels span several days, training samples next to the test fold already "know" part of the future. Purging removes them, an embargo adds a buffer; implement both.
---
::: vi
## 1. Bản chất

López de Prado (Advances in Financial Machine Learning, chương 7) chỉ ra hai nguồn rò rỉ trong kiểm định chéo tài chính:

1. **Chồng lấn nhãn**: nhãn của mẫu ngày $t$ là lợi suất từ $t$ đến $t+h$. Mẫu huấn luyện có khoảng nhãn giao với khoảng thời gian của tập kiểm tra mang thông tin của tập kiểm tra.
2. **Tự tương quan sau tập kiểm tra**: mẫu ngay sau tập kiểm tra vẫn còn “dư âm” của nó.

**Purging** xoá các mẫu huấn luyện có khoảng nhãn chồng lên tập kiểm tra. **Embargo** xoá thêm một đoạn sau tập kiểm tra.

## 2. Cách hoạt động

Với k-fold theo khối liên tiếp (không xáo trộn):
1. Chọn khối kiểm tra $[t_a, t_b]$.
2. **Purge**: bỏ mọi mẫu huấn luyện $t$ có $[t, t+h]$ giao $[t_a, t_b]$, tức $t\in[t_a-h,\,t_b]$.
3. **Embargo**: bỏ thêm các mẫu $t\in(t_b,\,t_b+e]$.
4. Huấn luyện trên phần còn lại, đánh giá trên khối kiểm tra.

Khác walk-forward, cách này dùng được cả dữ liệu **sau** tập kiểm tra để huấn luyện, nên có nhiều dữ liệu hơn, nhưng phải chấp nhận giả định quan hệ ổn định theo thời gian.

## 3. Toán

Gọi $[t, t+h]$ là khoảng thông tin của nhãn mẫu $t$. Tập huấn luyện sạch cho khối kiểm tra $V=[t_a,t_b]$:

$$\mathcal T_{\text{clean}}=\big\{t\notin V:\ [t,t+h]\cap[t_a,t_b]=\varnothing\ \text{ và }\ t\notin(t_b,\,t_b+e]\big\}$$

## 4. Python

```python
import numpy as np

def purged_kfold(n, k=5, horizon=10, embargo=10):
    bounds = np.linspace(0, n, k + 1, dtype=int)
    for a, b in zip(bounds[:-1], bounds[1:]):
        t = np.arange(n)
        overlap = (t + horizon >= a) & (t < b)                 # label window [t, t+h] touches the test block
        after = (t >= b) & (t < b + embargo)
        yield t[~overlap & ~after], np.arange(a, b)

rng = np.random.default_rng(37)
n, h = 3000, 10
daily = rng.normal(size=n + h)
y = np.array([daily[t + 1:t + 1 + h].sum() for t in range(n)])   # label of day t: next 10 days' return

print("corr of labels one day apart:", round(np.corrcoef(y[:-1], y[1:])[0, 1], 3))     # ~0.9: near copies
print("corr of labels 10 days apart:", round(np.corrcoef(y[:-10], y[10:])[0, 1], 3))   # ~0: independent

naive = [(tr, te) for tr, te in purged_kfold(n, horizon=0, embargo=0)]
clean = [(tr, te) for tr, te in purged_kfold(n, horizon=h, embargo=h)]
tr0, te0 = naive[1]
tr1, te1 = clean[1]
leaky = [t for t in tr0 if t < te0[0] and t + h >= te0[0]]
print("test block:", te0[0], "to", te0[-1])
print("naive train days whose label overlaps the test block:", [int(t) for t in leaky[:3]], "...", len(leaky), "days")
print("removed by purge + embargo:", len(tr0) - len(tr1), "days | overlap left:",
      sum(1 for t in tr1 if t + h >= te1[0] and t <= te1[-1]))
```

Nhãn của hai ngày liền nhau tương quan khoảng 0,9: chúng gần như là cùng một con số. Nếu ngày cuối tập huấn luyện nằm sát ngày đầu tập kiểm tra, mô hình được “xem trước” đáp án. Purging xoá đúng 10 ngày có nhãn chồng lấn đó; embargo xoá thêm 10 ngày sau khối kiểm tra.

## 5. Kết nối với BRAIN

Khi bạn dùng Python để chọn tham số cho một ý tưởng (cửa sổ, cách kết hợp) trước khi viết biểu thức BRAIN, purged CV giúp tránh chọn ra tham số chỉ đẹp vì rò rỉ. Đặc biệt quan trọng với tín hiệu chậm (định giá, momentum dài) vốn có nhãn và đặc trưng tự tương quan rất cao.

```brain
rank(ts_mean(returns, 120))
```

## 6. Bẫy thường gặp

- Purge theo horizon của nhãn nhưng quên tự tương quan của **đặc trưng**: dùng embargo.
- Embargo quá nhỏ với đặc trưng rất chậm (ví dụ dữ liệu quý).
- Dùng purged k-fold rồi tinh chỉnh hàng trăm cấu hình: vẫn là kiểm định bội.

## 7. Kiểm tra nhanh

```quiz
? Nhãn là lợi suất 10 ngày; khối kiểm tra bắt đầu ngày 1000. Mẫu huấn luyện nào cần purge?
+ Các mẫu từ khoảng ngày 990 đến trước ngày 1000 (và mọi mẫu trong khối kiểm tra)
- Chỉ ngày 999
- Không cần purge
> Nhãn của ngày 990–999 kéo dài vào giai đoạn kiểm tra.

? Embargo giải quyết vấn đề gì mà purging không giải quyết?
- Chồng lấn nhãn trước tập kiểm tra
+ Tự tương quan khiến các mẫu ngay sau tập kiểm tra mang thông tin của nó
- Ngoại lai
> Purging xử lý phía trước; embargo xử lý phía sau tập kiểm tra.

? Ưu điểm của purged k-fold so với walk-forward?
+ Dùng được cả dữ liệu sau tập kiểm tra để huấn luyện, nên nhiều dữ liệu hơn
- Không bao giờ rò rỉ
- Không cần chọn horizon
> Đổi lại, nó giả định quan hệ ổn định theo thời gian.
```

## 8. Đọc thêm

- [Advances in Financial Machine Learning](https://www.wiley.com/en-us/Advances+in+Financial+Machine+Learning-p-9781119482086), chương 7.
- [scikit-learn TimeSeriesSplit](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html): tham số `gap`.
- Bài trước: [3.6 Kiểm định chéo cho dữ liệu thời gian](#ml-cross-validation).
::: en
## 1. Core idea

López de Prado (Advances in Financial Machine Learning, chapter 7) points to two leakage sources in financial cross-validation:

1. **Overlapping labels**: the label of the day-$t$ sample is the return from $t$ to $t+h$. Training samples whose label windows overlap the test period carry test information.
2. **Autocorrelation after the test fold**: samples right after the test fold still carry its echo.

**Purging** removes training samples whose label windows overlap the test fold. An **embargo** removes a stretch after the test fold too.

## 2. How it works

With contiguous-block k-fold (no shuffling):
1. Pick the test block $[t_a, t_b]$.
2. **Purge**: drop every training sample $t$ whose $[t, t+h]$ meets $[t_a, t_b]$, i.e. $t\in[t_a-h,\,t_b]$.
3. **Embargo**: also drop samples $t\in(t_b,\,t_b+e]$.
4. Train on what remains, evaluate on the test block.

Unlike walk-forward, this also uses data **after** the test fold for training, so there is more data, at the cost of assuming relationships are stable over time.

## 3. Mathematics

Let $[t, t+h]$ be the information window of sample $t$'s label. The clean training set for test block $V=[t_a,t_b]$:

$$\mathcal T_{\text{clean}}=\big\{t\notin V:\ [t,t+h]\cap[t_a,t_b]=\varnothing\ \text{ and }\ t\notin(t_b,\,t_b+e]\big\}$$

## 4. Python

```python
import numpy as np

def purged_kfold(n, k=5, horizon=10, embargo=10):
    bounds = np.linspace(0, n, k + 1, dtype=int)
    for a, b in zip(bounds[:-1], bounds[1:]):
        t = np.arange(n)
        overlap = (t + horizon >= a) & (t < b)                 # label window [t, t+h] touches the test block
        after = (t >= b) & (t < b + embargo)
        yield t[~overlap & ~after], np.arange(a, b)

rng = np.random.default_rng(37)
n, h = 3000, 10
daily = rng.normal(size=n + h)
y = np.array([daily[t + 1:t + 1 + h].sum() for t in range(n)])   # label of day t: next 10 days' return

print("corr of labels one day apart:", round(np.corrcoef(y[:-1], y[1:])[0, 1], 3))     # ~0.9: near copies
print("corr of labels 10 days apart:", round(np.corrcoef(y[:-10], y[10:])[0, 1], 3))   # ~0: independent

naive = [(tr, te) for tr, te in purged_kfold(n, horizon=0, embargo=0)]
clean = [(tr, te) for tr, te in purged_kfold(n, horizon=h, embargo=h)]
tr0, te0 = naive[1]
tr1, te1 = clean[1]
leaky = [t for t in tr0 if t < te0[0] and t + h >= te0[0]]
print("test block:", te0[0], "to", te0[-1])
print("naive train days whose label overlaps the test block:", [int(t) for t in leaky[:3]], "...", len(leaky), "days")
print("removed by purge + embargo:", len(tr0) - len(tr1), "days | overlap left:",
      sum(1 for t in tr1 if t + h >= te1[0] and t <= te1[-1]))
```

Labels one day apart correlate at about 0.9: they are almost the same number. If the last training day sits right next to the first test day, the model gets a preview of the answer. Purging removes exactly those 10 overlapping days; the embargo removes 10 more after the test block.

## 5. BRAIN connection

When you use Python to choose parameters for an idea (windows, how to combine) before writing the BRAIN expression, purged CV keeps you from picking parameters that only look good through leakage. It matters most for slow signals (value, long momentum) whose labels and features are highly autocorrelated.

```brain
rank(ts_mean(returns, 120))
```

## 6. Pitfalls

- Purging by the label horizon but forgetting the **features'** autocorrelation: use an embargo.
- An embargo too short for very slow features (e.g. quarterly data).
- Using purged k-fold and then tuning hundreds of configurations: still multiple testing.

## 7. Quick check

```quiz
? Labels are 10-day returns; the test block starts on day 1000. Which training samples must be purged?
+ Samples from about day 990 up to day 999 (plus everything inside the test block)
- Only day 999
- None
> The labels of days 990–999 extend into the test period.

? What does an embargo fix that purging does not?
- Label overlap before the test fold
+ Autocorrelation that makes samples right after the test fold carry its information
- Outliers
> Purging handles the side before the test fold; the embargo handles the side after.

? What is purged k-fold's advantage over walk-forward?
+ It can also train on data after the test fold, so more data is used
- It never leaks
- No horizon needs choosing
> In exchange it assumes relationships are stable over time.
```

## 8. Further reading

- [Advances in Financial Machine Learning](https://www.wiley.com/en-us/Advances+in+Financial+Machine+Learning-p-9781119482086), chapter 7.
- [scikit-learn TimeSeriesSplit](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html): the `gap` parameter.
- Earlier: [3.6 Cross-validation for time-ordered data](#ml-cross-validation).
