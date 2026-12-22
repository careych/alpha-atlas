---
id: ml-supervised
module: m3
order: 1
minutes: 25
terms: supervised-learning, feature, label, loss-function, train-test-split, generalization, overfitting
vi.title: Học có giám sát: khung tư duy cho dự báo lợi suất
en.title: Supervised learning: the frame for predicting returns
vi.summary: Đặc trưng, nhãn, hàm mất mát, chia dữ liệu theo thời gian và tổng quát hoá: khung chung của mọi mô hình ML, đặt vào bối cảnh cổ phiếu.
en.summary: Features, labels, loss, time-based splits and generalization: the common frame of every ML model, placed in an equity setting.
---
::: vi
## 1. Bản chất

Học có giám sát học một hàm $f$ từ **đặc trưng** $X$ sang **nhãn** $y$ dựa trên các ví dụ đã biết đáp án. Trong nghiên cứu alpha:

- Mỗi mẫu là một cặp (cổ phiếu $i$, ngày $t$).
- $X_{i,t}$: đặc trưng tính từ dữ liệu đến ngày $t$ (momentum, volatility, định giá…).
- $y_{i,t}$: lợi suất ngày $t+1$ (hoặc hạng của nó trong ngày).
- Dự báo $\hat y=f(X)$ **chính là một alpha**.

Điều khác biệt so với ML thông thường: tín hiệu cực yếu, nhiễu cực lớn, và quan hệ thay đổi theo thời gian. Vì vậy cách **chia dữ liệu** và **đánh giá** quan trọng hơn chọn mô hình.

## 2. Cách hoạt động

1. Xây bảng dạng dài: mỗi hàng (ngày, cổ phiếu, đặc trưng…, nhãn).
2. Chia **theo thời gian**: huấn luyện trên quá khứ, kiểm định trên giai đoạn sau, kiểm tra trên giai đoạn sau nữa.
3. Chọn hàm mất mát (MSE cho hồi quy, log loss cho phân loại).
4. Huấn luyện, chọn siêu tham số trên tập kiểm định.
5. Đánh giá **một lần** trên tập kiểm tra bằng thước đo của alpha: IC theo ngày, Sharpe của danh mục long–short.

## 3. Toán

Mô hình tìm tham số tối thiểu **rủi ro thực nghiệm**:

$$\hat\theta=\argmin_\theta\ \frac{1}{n}\sum_{(i,t)\in\text{train}}L\big(y_{i,t},f_\theta(X_{i,t})\big)$$

Thứ ta thật sự quan tâm là sai số trên dữ liệu **tương lai**, ước lượng bằng tập kiểm tra. Khoảng cách giữa hai con số đó đo mức overfitting. Với dự báo lợi suất, một mô hình tốt có thể có $R^2$ ngoài mẫu chỉ 0,005, nhưng IC ổn định 0,03 trên hàng nghìn cổ phiếu là đủ tạo Sharpe cao.

## 4. Python

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression

rng = np.random.default_rng(13)
dates = pd.bdate_range("2019-01-01", periods=1000)
n_stocks = 200
idx = pd.MultiIndex.from_product([dates, range(n_stocks)], names=["date", "stock"])
X = pd.DataFrame(rng.normal(size=(len(idx), 3)), index=idx, columns=["mom", "rev", "noise"])
y = 0.02 * X["mom"] - 0.03 * X["rev"] + rng.normal(size=len(idx))     # weak true signal

train = X.index.get_level_values("date") < "2022-01-01"                  # split by TIME
test = ~train
model = LinearRegression().fit(X[train], y[train])
pred = pd.Series(model.predict(X[test]), index=X[test].index)

def daily_ic(pred, y):
    df = pd.DataFrame({"p": pred, "y": y})
    return df.groupby(level="date").apply(lambda g: g["p"].corr(g["y"], method="spearman"))

ic = daily_ic(pred, y[test])
print("coefs:", np.round(model.coef_, 3))
print("R2 test:", round(model.score(X[test], y[test]), 4), "| mean IC:", round(ic.mean(), 4),
      "| IC t-stat:", round(ic.mean() / ic.std() * np.sqrt(len(ic)), 2))
```

$R^2$ ngoài mẫu rất nhỏ, nhưng IC trung bình dương và có t-stat lớn: đúng bức tranh của dự báo lợi suất.

## 5. Kết nối với BRAIN

Trên BRAIN, bạn không “huấn luyện” mà **viết tay** hàm $f$. Nhưng tư duy giống hệt: đặc trưng có cơ sở, nhãn là lợi suất tương lai, đánh giá trên giai đoạn ngoài mẫu. Mô hình ML trong Python có thể gợi ý đặc trưng nào quan trọng và kết hợp chúng ra sao, rồi bạn viết lại thành biểu thức đơn giản:

```brain
rank(ts_delta(close, 20) / close) - rank(ts_delta(close, 5) / close)
```

## 6. Bẫy thường gặp

- **Chia ngẫu nhiên** thay vì theo thời gian: mô hình học được “tương lai” của cùng một giai đoạn.
- **Đánh giá bằng $R^2$ hay accuracy** thay vì IC và Sharpe.
- **Chọn mô hình trên tập kiểm tra**: tập kiểm tra chỉ dùng một lần.
- **Nhãn không căn đúng**: nhãn phải là lợi suất **sau** thời điểm đặc trưng.

## 7. Kiểm tra nhanh

```quiz
? Trong bài toán dự báo lợi suất cổ phiếu, mỗi mẫu huấn luyện thường là gì?
- Một cổ phiếu với toàn bộ lịch sử
+ Một cặp (cổ phiếu, ngày) với đặc trưng tại ngày đó và lợi suất kỳ sau làm nhãn
- Một ngày với lợi suất thị trường
> Dữ liệu dạng bảng ngày × cổ phiếu được trải thành các mẫu (i, t).

? Vì sao phải chia tập huấn luyện và kiểm tra theo thời gian?
+ Để mô phỏng đúng việc dùng quá khứ dự báo tương lai và tránh rò rỉ
- Vì scikit-learn yêu cầu
- Để tập kiểm tra lớn hơn
> Xáo trộn ngẫu nhiên đặt các ngày gần nhau vào cả hai tập, mô hình “nhìn” được tương lai.

? $R^2$ ngoài mẫu 0,005 nghĩa là mô hình vô dụng?
- Đúng, R² phải trên 0,5
+ Không nhất thiết; với lợi suất, IC ổn định nhỏ trên nhiều cổ phiếu vẫn tạo được Sharpe tốt
- Đúng, vì R² gần 0
> Lợi suất chủ yếu là nhiễu; giá trị nằm ở xếp hạng đúng một chút, lặp lại nhiều lần.
```

## 8. Đọc thêm

- [An Introduction to Statistical Learning](https://www.statlearning.com/), chương 2.
- [Coursera: Supervised Machine Learning](https://www.coursera.org/learn/machine-learning).
- [Machine Learning cơ bản](https://machinelearningcoban.com/): bài “Phân nhóm các thuật toán Machine Learning”.
::: en
## 1. Core idea

Supervised learning learns a function $f$ from **features** $X$ to **labels** $y$ using examples with known answers. In alpha research:

- Each sample is a (stock $i$, day $t$) pair.
- $X_{i,t}$: features computed from data up to day $t$ (momentum, volatility, valuation…).
- $y_{i,t}$: the day-$t+1$ return (or its rank that day).
- The prediction $\hat y=f(X)$ **is an alpha**.

What differs from ordinary ML: the signal is extremely weak, the noise huge, and relationships drift over time. So **how you split** and **how you evaluate** matter more than the model.

## 2. How it works

1. Build a long table: one row per (date, stock, features…, label).
2. Split **by time**: train on the past, validate on a later period, test on a later one still.
3. Choose a loss (MSE for regression, log loss for classification).
4. Train and pick hyperparameters on the validation set.
5. Evaluate **once** on the test set with alpha metrics: daily IC, long–short Sharpe.

## 3. Mathematics

The model minimizes **empirical risk**:

$$\hat\theta=\argmin_\theta\ \frac{1}{n}\sum_{(i,t)\in\text{train}}L\big(y_{i,t},f_\theta(X_{i,t})\big)$$

What we care about is error on **future** data, estimated on the test set. The gap between the two measures overfitting. For return prediction, a good model may have an out-of-sample $R^2$ of only 0.005, yet a stable IC of 0.03 across thousands of stocks is enough for a high Sharpe.

## 4. Python

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression

rng = np.random.default_rng(13)
dates = pd.bdate_range("2019-01-01", periods=1000)
n_stocks = 200
idx = pd.MultiIndex.from_product([dates, range(n_stocks)], names=["date", "stock"])
X = pd.DataFrame(rng.normal(size=(len(idx), 3)), index=idx, columns=["mom", "rev", "noise"])
y = 0.02 * X["mom"] - 0.03 * X["rev"] + rng.normal(size=len(idx))     # weak true signal

train = X.index.get_level_values("date") < "2022-01-01"                  # split by TIME
test = ~train
model = LinearRegression().fit(X[train], y[train])
pred = pd.Series(model.predict(X[test]), index=X[test].index)

def daily_ic(pred, y):
    df = pd.DataFrame({"p": pred, "y": y})
    return df.groupby(level="date").apply(lambda g: g["p"].corr(g["y"], method="spearman"))

ic = daily_ic(pred, y[test])
print("coefs:", np.round(model.coef_, 3))
print("R2 test:", round(model.score(X[test], y[test]), 4), "| mean IC:", round(ic.mean(), 4),
      "| IC t-stat:", round(ic.mean() / ic.std() * np.sqrt(len(ic)), 2))
```

The out-of-sample $R^2$ is tiny, yet the mean IC is positive with a large t-stat: exactly the picture of return prediction.

## 5. BRAIN connection

On BRAIN you do not "train"; you **hand-write** $f$. The thinking is the same: grounded features, a future-return label, out-of-sample evaluation. An ML model in Python can suggest which features matter and how to combine them, which you then rewrite as a simple expression:

```brain
rank(ts_delta(close, 20) / close) - rank(ts_delta(close, 5) / close)
```

## 6. Pitfalls

- **Random splits** instead of time splits: the model learns the "future" of the same period.
- **Judging by $R^2$ or accuracy** instead of IC and Sharpe.
- **Model selection on the test set**: the test set is used once.
- **Misaligned labels**: the label must be the return **after** the feature date.

## 7. Quick check

```quiz
? In equity return prediction, what is a training sample usually?
- One stock with its full history
+ A (stock, day) pair with that day's features and the next-period return as the label
- One day with the market return
> The date × stock panel is unrolled into (i, t) samples.

? Why must train and test be split by time?
+ To mimic using the past to predict the future and avoid leakage
- scikit-learn requires it
- To make the test set larger
> Random shuffling puts neighbouring days in both sets, so the model "sees" the future.

? Does an out-of-sample $R^2$ of 0.005 mean the model is useless?
- Yes, R² must exceed 0.5
+ Not necessarily; for returns, a small but stable IC across many stocks can still give a good Sharpe
- Yes, because R² is near 0
> Returns are mostly noise; the value lies in ranking slightly better, many times over.
```

## 8. Further reading

- [An Introduction to Statistical Learning](https://www.statlearning.com/), chapter 2.
- [Coursera: Supervised Machine Learning](https://www.coursera.org/learn/machine-learning).
- [Machine Learning cơ bản](https://machinelearningcoban.com/): the post classifying ML algorithms (Vietnamese).
