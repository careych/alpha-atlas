---
id: ml-cross-validation
module: m3
order: 6
minutes: 30
terms: cross-validation, data-leakage, walk-forward, embargo, hyperparameter, out-of-sample
vi.title: Kiểm định chéo cho dữ liệu thời gian
en.title: Cross-validation for time-ordered data
vi.summary: Vì sao k-fold xáo trộn cho kết quả đẹp giả trên dữ liệu tài chính, và cách dùng TimeSeriesSplit với khoảng trống (gap) để đánh giá trung thực.
en.summary: Why shuffled k-fold flatters financial models, and how TimeSeriesSplit with a gap gives an honest estimate.
---
::: vi
## 1. Bản chất

Kiểm định chéo ước lượng mô hình sẽ hoạt động thế nào trên dữ liệu chưa thấy, và giúp chọn siêu tham số. k-fold chuẩn **xáo trộn** dữ liệu rồi chia $k$ phần. Với dữ liệu tài chính, điều này sai vì hai lý do:

1. **Thời gian**: mô hình được huấn luyện trên tương lai để dự báo quá khứ.
2. **Chồng lấn nhãn và tự tương quan**: nhãn lợi suất 5 ngày của ngày $t$ chồng với nhãn của $t+1,\dots,t+4$; đặc trưng hôm nay rất giống hôm qua. Mẫu huấn luyện và kiểm tra nằm sát nhau gần như là “bản sao”.

## 2. Cách hoạt động

- **Walk-forward / TimeSeriesSplit**: mỗi fold huấn luyện trên quá khứ, kiểm tra trên giai đoạn ngay sau.
- **Gap (khoảng trống)**: bỏ $g$ ngày giữa tập huấn luyện và kiểm tra, $g$ ít nhất bằng chân trời nhãn.
- **Purging và embargo** (bài 7.3): phiên bản đầy đủ cho k-fold không theo thứ tự.

Quy trình chọn siêu tham số: với mỗi giá trị, chạy walk-forward, lấy trung bình IC kiểm định; chọn giá trị tốt và **ổn định**; cuối cùng đánh giá một lần trên giai đoạn kiểm tra cuối.

## 3. Toán

Ước lượng sai số kiểm định chéo:

$$\widehat{\mathrm{Err}}_{CV}=\frac{1}{K}\sum_{k=1}^{K}\frac{1}{|V_k|}\sum_{(i,t)\in V_k}L\big(y_{i,t},\hat f^{(-k)}(x_{i,t})\big)$$

Với dữ liệu thời gian, điều kiện cần cho mọi fold: $\max\{t:(i,t)\in\text{train}_k\}+g<\min\{t:(i,t)\in V_k\}$, với $g\ge h$ (chân trời nhãn).

## 4. Python

```python
import numpy as np
from sklearn.model_selection import KFold, TimeSeriesSplit
from sklearn.ensemble import RandomForestRegressor

rng = np.random.default_rng(18)
T = 5000
X = np.zeros((T, 2))
for t in range(1, T):                       # slow features: they mostly encode "where in time" we are
    X[t] = 0.99 * X[t - 1] + rng.normal(size=2)
y = np.convolve(rng.normal(size=T + 19), np.ones(20) / 20, mode="valid")   # 20-day overlapping label, unrelated to X

def cv_score(splitter):
    scores = []
    for tr, te in splitter.split(X):
        m = RandomForestRegressor(n_estimators=50, min_samples_leaf=20, random_state=0, n_jobs=-1).fit(X[tr], y[tr])
        scores.append(np.corrcoef(m.predict(X[te]), y[te])[0, 1])
    return np.mean(scores)

print("shuffled 5-fold :", round(cv_score(KFold(5, shuffle=True, random_state=0)), 3))
print("time split      :", round(cv_score(TimeSeriesSplit(5)), 3))
print("time split + gap:", round(cv_score(TimeSeriesSplit(5, gap=20)), 3))
```

Ở đây X **không hề** liên quan đến y. Vậy mà k-fold xáo trộn vẫn cho tương quan kiểm tra cao, vì mô hình chỉ cần “nội suy” giữa các ngày lân cận có đặc trưng và nhãn gần giống nhau. Chia theo thời gian cho con số quanh 0: đúng sự thật.

## 5. Kết nối với BRAIN

Mô phỏng trên BRAIN là một backtest trên toàn giai đoạn có sẵn, và thể lệ IQC nói alpha chỉ được tính điểm khi “qualify for out-of-sample testing”. Trong Python, hãy mô phỏng điều đó: chia giai đoạn bạn được phép tối ưu và giai đoạn bạn **không bao giờ** dùng để chỉnh alpha.

```brain
rank(ts_mean(returns, 60) - ts_mean(returns, 5))
```

Khi so sánh các cửa sổ (60/5, 40/5, 60/10), chọn theo kết quả trung bình qua các giai đoạn walk-forward, không theo một con số tổng hợp.

## 6. Bẫy thường gặp

- `KFold(shuffle=True)` trên dữ liệu thời gian.
- Không có gap khi nhãn là lợi suất nhiều ngày.
- Chuẩn hoá (scaler) học trên toàn bộ dữ liệu trước khi chia: rò rỉ thống kê tương lai. Dùng `Pipeline` để scaler chỉ học trên tập huấn luyện của từng fold.
- Chạy kiểm định chéo hàng trăm lần với nhiều cấu hình rồi chọn tốt nhất: lại là kiểm định bội.

## 7. Kiểm tra nhanh

```quiz
? Nhãn là lợi suất 10 ngày tới. Gap tối thiểu giữa tập huấn luyện và kiểm tra nên là bao nhiêu?
- 0 ngày
- 1 ngày
+ Khoảng 10 ngày
> Nhãn của ngày cuối tập huấn luyện bao phủ 10 ngày sau đó; gap ít nhất bằng chân trời nhãn.

? Vì sao k-fold xáo trộn cho kết quả đẹp giả trên dữ liệu tài chính?
+ Các ngày lân cận gần như giống nhau nằm ở cả hai tập, mô hình chỉ cần nội suy
- Vì k quá nhỏ
- Vì random forest không hỗ trợ k-fold
> Tự tương quan và nhãn chồng lấn làm mẫu kiểm tra gần như đã thấy khi huấn luyện.

? Cách đúng để chuẩn hoá đặc trưng trong kiểm định chéo là gì?
- Chuẩn hoá trên toàn bộ dữ liệu một lần trước khi chia
+ Học tham số chuẩn hoá trên tập huấn luyện của mỗi fold rồi áp dụng cho tập kiểm tra
- Không chuẩn hoá
> Pipeline đảm bảo thống kê dùng để chuẩn hoá không chứa thông tin của tập kiểm tra.
```

## 8. Đọc thêm

- [scikit-learn: Cross-validation](https://scikit-learn.org/stable/modules/cross_validation.html) và [TimeSeriesSplit](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html).
- [Advances in Financial Machine Learning](https://www.wiley.com/en-us/Advances+in+Financial+Machine+Learning-p-9781119482086), chương 7 (purged k-fold).
- Bài sau: [7.3 Purged CV](#aml-purged-cv).
::: en
## 1. Core idea

Cross-validation estimates how a model will do on unseen data and helps choose hyperparameters. Standard k-fold **shuffles** the data and splits it into $k$ parts. On financial data this is wrong for two reasons:

1. **Time**: the model trains on the future to predict the past.
2. **Overlapping labels and autocorrelation**: a 5-day return label on day $t$ overlaps those of $t+1,\dots,t+4$; today's features look like yesterday's. Neighbouring train and test samples are near copies.

## 2. How it works

- **Walk-forward / TimeSeriesSplit**: each fold trains on the past and tests on the period right after.
- **Gap**: drop $g$ days between train and test, with $g$ at least the label horizon.
- **Purging and embargo** (lesson 7.3): the full version for non-sequential k-fold.

Hyperparameter workflow: for each value, run walk-forward and average the validation IC; pick a value that is good and **stable**; finally evaluate once on the last held-out period.

## 3. Mathematics

The cross-validated error estimate:

$$\widehat{\mathrm{Err}}_{CV}=\frac{1}{K}\sum_{k=1}^{K}\frac{1}{|V_k|}\sum_{(i,t)\in V_k}L\big(y_{i,t},\hat f^{(-k)}(x_{i,t})\big)$$

For time-ordered data every fold must satisfy $\max\{t:(i,t)\in\text{train}_k\}+g<\min\{t:(i,t)\in V_k\}$, with $g\ge h$ (the label horizon).

## 4. Python

```python
import numpy as np
from sklearn.model_selection import KFold, TimeSeriesSplit
from sklearn.ensemble import RandomForestRegressor

rng = np.random.default_rng(18)
T = 5000
X = np.zeros((T, 2))
for t in range(1, T):                       # slow features: they mostly encode "where in time" we are
    X[t] = 0.99 * X[t - 1] + rng.normal(size=2)
y = np.convolve(rng.normal(size=T + 19), np.ones(20) / 20, mode="valid")   # 20-day overlapping label, unrelated to X

def cv_score(splitter):
    scores = []
    for tr, te in splitter.split(X):
        m = RandomForestRegressor(n_estimators=50, min_samples_leaf=20, random_state=0, n_jobs=-1).fit(X[tr], y[tr])
        scores.append(np.corrcoef(m.predict(X[te]), y[te])[0, 1])
    return np.mean(scores)

print("shuffled 5-fold :", round(cv_score(KFold(5, shuffle=True, random_state=0)), 3))
print("time split      :", round(cv_score(TimeSeriesSplit(5)), 3))
print("time split + gap:", round(cv_score(TimeSeriesSplit(5, gap=20)), 3))
```

Here X has **no** link to y. Shuffled k-fold still reports a high test correlation, because the model only has to "interpolate" between neighbouring days whose features and labels are nearly identical. Time-based splits give a number near 0: the truth.

## 5. BRAIN connection

A BRAIN simulation is a backtest over the available history, and the IQC rules say alphas are scored only if they "qualify for out-of-sample testing". Mimic that in Python: separate the period you may optimize on from a period you **never** use to tune the alpha.

```brain
rank(ts_mean(returns, 60) - ts_mean(returns, 5))
```

When comparing windows (60/5, 40/5, 60/10), choose by the average across walk-forward periods, not by one aggregate number.

## 6. Pitfalls

- `KFold(shuffle=True)` on time series.
- No gap when labels are multi-day returns.
- Fitting a scaler on all data before splitting: future statistics leak. Use a `Pipeline` so the scaler learns only from each fold's training set.
- Running CV hundreds of times over many configurations and keeping the best: multiple testing again.

## 7. Quick check

```quiz
? Labels are 10-day forward returns. What minimum gap between train and test?
- 0 days
- 1 day
+ About 10 days
> The last training day's label covers the following 10 days; the gap should be at least the label horizon.

? Why does shuffled k-fold flatter financial models?
+ Nearly identical neighbouring days end up in both sets, so the model only interpolates
- k is too small
- Random forests do not support k-fold
> Autocorrelation and overlapping labels make test samples almost seen during training.

? What is the right way to scale features in cross-validation?
- Scale all data once before splitting
+ Learn the scaling on each fold's training set and apply it to that fold's test set
- Do not scale
> A Pipeline ensures scaling statistics contain no test information.
```

## 8. Further reading

- [scikit-learn: Cross-validation](https://scikit-learn.org/stable/modules/cross_validation.html) and [TimeSeriesSplit](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html).
- [Advances in Financial Machine Learning](https://www.wiley.com/en-us/Advances+in+Financial+Machine+Learning-p-9781119482086), chapter 7 (purged k-fold).
- Next: [7.3 Purged CV](#aml-purged-cv).
