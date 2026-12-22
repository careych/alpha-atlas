---
id: aml-cross-sectional-models
module: m7
order: 2
minutes: 40
terms: gradient-boosting, ridge, feature-importance, information-coefficient, walk-forward, label
vi.title: Mô hình ML theo lát cắt ngang: từ nhiều đặc trưng đến một alpha
en.title: Cross-sectional ML models: from many features to one alpha
vi.summary: Huấn luyện mô hình trên bảng (ngày, cổ phiếu) để dự báo hạng lợi suất, đánh giá bằng IC theo ngày với walk-forward, và so sánh mô hình tuyến tính với boosting.
en.summary: Train models on (date, stock) panels to predict return ranks, evaluate with daily IC under walk-forward, and compare linear models with boosting.
---
::: vi
## 1. Bản chất

Có nhiều đặc trưng (momentum, đảo chiều, biến động, định giá…), mỗi cái là một alpha yếu. Mô hình ML học cách **kết hợp** chúng thành một dự báo mạnh hơn, có thể bắt được phi tuyến và tương tác. Dự báo của mô hình, xếp hạng mỗi ngày, là alpha tổng hợp.

Đây là cách tiếp cận của Qlib (mô hình LightGBM trên Alpha158) và của nhiều nghiên cứu học thuật về “machine learning in asset pricing”.

## 2. Cách hoạt động

1. Bảng dài: mỗi hàng (ngày, cổ phiếu), cột là đặc trưng đã chuẩn hoá theo ngày, nhãn là hạng lợi suất tương lai.
2. **Walk-forward**: huấn luyện trên cửa sổ quá khứ (ví dụ 2 năm), dự báo năm kế tiếp, cuốn dần.
3. Đánh giá bằng **IC theo ngày**, ICIR, và Sharpe của danh mục long–short từ dự báo.
4. So với mô hình cơ sở: trung bình đơn giản các đặc trưng (equal-weight). Nếu ML không thắng được cơ sở này một cách ổn định, đừng dùng ML.

## 3. Toán

Mục tiêu chung: tối thiểu sai số dự báo hạng lợi suất

$$\min_f\ \sum_{t\in\text{train}}\sum_i\Big(y_{i,t}-f(x_{i,t})\Big)^2,\qquad y_{i,t}=\rank_i(r_{i,t+1})-\tfrac12$$

Đánh giá:

$$\overline{\IC}=\frac{1}{|\text{test}|}\sum_{t\in\text{test}}\Corr_i\big(f(x_{i,t}),\,r_{i,t+1}\big),\qquad \mathrm{ICIR}=\frac{\overline{\IC}}{\sigma(\IC_t)}$$

## 4. Python

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import Ridge
from sklearn.ensemble import HistGradientBoostingRegressor

rng = np.random.default_rng(36)
T, N, K = 900, 250, 6
X = rng.normal(size=(T, N, K))
true = 0.03 * X[..., 0] - 0.02 * X[..., 1] + 0.03 * X[..., 2] * (X[..., 3] > 0)   # linear parts + one interaction
ret_fwd = true + rng.normal(size=(T, N))
y = pd.DataFrame(ret_fwd).rank(axis=1, pct=True).to_numpy() - 0.5                 # ranked label

def daily_ic(pred, t0, t1):
    P = pd.DataFrame(pred.reshape(t1 - t0, N))
    R = pd.DataFrame(ret_fwd[t0:t1])
    return P.rank(axis=1).corrwith(R.rank(axis=1), axis=1)

results = {"equal-weight": [], "ridge": [], "boosting": []}
for start in range(500, T, 100):                                       # walk-forward, 1 test block per 100 days
    tr = slice(start - 500, start - 5)                                  # 5-day gap
    Xtr, ytr = X[tr].reshape(-1, K), y[tr].ravel()
    Xte = X[start:start + 100].reshape(-1, K)
    results["equal-weight"].append(daily_ic(Xte[:, :3] @ np.array([1, -1, 1]), start, start + 100))
    results["ridge"].append(daily_ic(Ridge(alpha=10).fit(Xtr, ytr).predict(Xte), start, start + 100))
    gbm = HistGradientBoostingRegressor(max_depth=3, learning_rate=0.05, max_iter=150, min_samples_leaf=500)
    results["boosting"].append(daily_ic(gbm.fit(Xtr, ytr).predict(Xte), start, start + 100))

for name, parts in results.items():
    ic = pd.concat(parts)
    print(f"{name:13s} mean IC={ic.mean():.4f}  ICIR={ic.mean() / ic.std():.3f}")
```

Kết quả điển hình: mô hình cơ sở “equal-weight” (được cho biết trước dấu của ba đặc trưng) nhỉnh hơn một chút; Ridge tự học dấu và gần bằng; boosting **không** thắng dù dữ liệu có một tương tác thật, vì tương tác quá yếu so với nhiễu để khai thác được. Đây chính là bài học: ML phức tạp chỉ đáng dùng khi nó thắng mô hình đơn giản một cách ổn định ngoài mẫu.

## 5. Kết nối với BRAIN

BRAIN không chạy mô hình của bạn, nhưng ML giúp ở hai chỗ:
- **Khám phá**: độ quan trọng đặc trưng và tương tác gợi ý biểu thức mới.
- **Kết hợp**: trọng số Ridge giữa vài tín hiệu gợi ý cách cộng chúng trong một biểu thức.

```brain
rank(ts_delta(close, 20) / close) - rank(ts_delta(close, 5) / close) + rank(-ts_std_dev(returns, 60))
```

Nếu mô hình chỉ ra một tương tác mạnh, hãy biểu diễn nó tường minh (như bài 3.5) thay vì cố nhét cả mô hình vào một biểu thức.

## 6. Bẫy thường gặp

- Không có mô hình cơ sở để so sánh.
- Huấn luyện trên nhãn thô: mô hình học hướng thị trường.
- Đánh giá bằng MSE thay vì IC theo ngày.
- Không có gap giữa huấn luyện và kiểm tra khi nhãn là lợi suất nhiều ngày.
- Tinh chỉnh siêu tham số trên chính giai đoạn kiểm tra.

## 7. Kiểm tra nhanh

```quiz
? Vì sao cần mô hình cơ sở (ví dụ trung bình đều các đặc trưng) khi đánh giá ML?
+ Để biết ML có thật sự thêm giá trị so với cách kết hợp đơn giản hay không
- Vì scikit-learn yêu cầu
- Để turnover thấp hơn
> ML phức tạp hơn, dễ overfit hơn; nó chỉ đáng dùng nếu thắng cơ sở ổn định.

? Trong walk-forward ở ví dụ, vì sao có gap 5 ngày?
- Để chạy nhanh hơn
+ Để tránh rò rỉ giữa nhãn cuối tập huấn luyện và đầu tập kiểm tra
- Vì cuối tuần không có dữ liệu
> Gap đảm bảo thông tin của giai đoạn kiểm tra không lọt vào huấn luyện.

? Chỉ số nào phù hợp nhất để so sánh hai mô hình dự báo lợi suất theo lát cắt ngang?
- R² trên tập huấn luyện
+ IC theo ngày và ICIR trên giai đoạn ngoài mẫu
- Số cây của mô hình
> Thứ ta cần là xếp hạng đúng ổn định trên dữ liệu mới.
```

## 8. Đọc thêm

- [Qlib: An AI-oriented Quantitative Investment Platform](https://arxiv.org/abs/2009.11189).
- [Qlib documentation](https://qlib.readthedocs.io/en/latest/): workflow huấn luyện LightGBM trên Alpha158.
- [machine-learning-for-trading](https://github.com/stefan-jansen/machine-learning-for-trading): các chương về boosting và đánh giá alpha.
::: en
## 1. Core idea

You have many features (momentum, reversal, volatility, value…), each a weak alpha. An ML model learns to **combine** them into a stronger forecast, possibly capturing non-linearity and interactions. The model's prediction, ranked each day, is the combined alpha.

This is the approach of Qlib (LightGBM on Alpha158) and of much academic work on machine learning in asset pricing.

## 2. How it works

1. A long table: one row per (date, stock), columns are features normalized per day, the label is the forward-return rank.
2. **Walk-forward**: train on a past window (e.g. 2 years), predict the next period, roll on.
3. Evaluate with **daily IC**, ICIR and the Sharpe of the long–short book built from predictions.
4. Compare with a baseline: a simple equal-weight average of the features. If ML does not beat it consistently, do not use ML.

## 3. Mathematics

The common objective: minimize error in predicting return ranks

$$\min_f\ \sum_{t\in\text{train}}\sum_i\Big(y_{i,t}-f(x_{i,t})\Big)^2,\qquad y_{i,t}=\rank_i(r_{i,t+1})-\tfrac12$$

Evaluation:

$$\overline{\IC}=\frac{1}{|\text{test}|}\sum_{t\in\text{test}}\Corr_i\big(f(x_{i,t}),\,r_{i,t+1}\big),\qquad \mathrm{ICIR}=\frac{\overline{\IC}}{\sigma(\IC_t)}$$

## 4. Python

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import Ridge
from sklearn.ensemble import HistGradientBoostingRegressor

rng = np.random.default_rng(36)
T, N, K = 900, 250, 6
X = rng.normal(size=(T, N, K))
true = 0.03 * X[..., 0] - 0.02 * X[..., 1] + 0.03 * X[..., 2] * (X[..., 3] > 0)   # linear parts + one interaction
ret_fwd = true + rng.normal(size=(T, N))
y = pd.DataFrame(ret_fwd).rank(axis=1, pct=True).to_numpy() - 0.5                 # ranked label

def daily_ic(pred, t0, t1):
    P = pd.DataFrame(pred.reshape(t1 - t0, N))
    R = pd.DataFrame(ret_fwd[t0:t1])
    return P.rank(axis=1).corrwith(R.rank(axis=1), axis=1)

results = {"equal-weight": [], "ridge": [], "boosting": []}
for start in range(500, T, 100):                                       # walk-forward, 1 test block per 100 days
    tr = slice(start - 500, start - 5)                                  # 5-day gap
    Xtr, ytr = X[tr].reshape(-1, K), y[tr].ravel()
    Xte = X[start:start + 100].reshape(-1, K)
    results["equal-weight"].append(daily_ic(Xte[:, :3] @ np.array([1, -1, 1]), start, start + 100))
    results["ridge"].append(daily_ic(Ridge(alpha=10).fit(Xtr, ytr).predict(Xte), start, start + 100))
    gbm = HistGradientBoostingRegressor(max_depth=3, learning_rate=0.05, max_iter=150, min_samples_leaf=500)
    results["boosting"].append(daily_ic(gbm.fit(Xtr, ytr).predict(Xte), start, start + 100))

for name, parts in results.items():
    ic = pd.concat(parts)
    print(f"{name:13s} mean IC={ic.mean():.4f}  ICIR={ic.mean() / ic.std():.3f}")
```

A typical result: the "equal-weight" baseline (told the signs of three features in advance) edges ahead; Ridge learns the signs itself and comes close; boosting does **not** win even though the data contains a real interaction, because that interaction is too weak relative to noise to exploit. That is the lesson: complex ML is only worth it when it beats a simple model consistently out of sample.

## 5. BRAIN connection

BRAIN does not run your model, but ML helps in two places:
- **Discovery**: feature importance and interactions suggest new expressions.
- **Combination**: Ridge weights across a few signals suggest how to add them in one expression.

```brain
rank(ts_delta(close, 20) / close) - rank(ts_delta(close, 5) / close) + rank(-ts_std_dev(returns, 60))
```

If the model reveals a strong interaction, express it explicitly (as in lesson 3.5) instead of cramming the whole model into one expression.

## 6. Pitfalls

- No baseline to compare against.
- Training on raw labels: the model learns market direction.
- Evaluating by MSE instead of daily IC.
- No gap between train and test when labels span several days.
- Tuning hyperparameters on the test period itself.

## 7. Quick check

```quiz
? Why do you need a baseline (e.g. an equal-weight average of features) when evaluating ML?
+ To know whether ML really adds value over a simple combination
- scikit-learn requires it
- To lower turnover
> ML is more complex and overfits more easily; it is only worth using if it beats the baseline consistently.

? In the walk-forward example, why is there a 5-day gap?
- To run faster
+ To avoid leakage between the last training labels and the first test days
- Weekends have no data
> The gap keeps test-period information out of training.

? Which metric best compares two cross-sectional return models?
- Training-set R²
+ Out-of-sample daily IC and ICIR
- The number of trees
> What matters is consistently correct ranking on new data.
```

## 8. Further reading

- [Qlib: An AI-oriented Quantitative Investment Platform](https://arxiv.org/abs/2009.11189).
- [Qlib documentation](https://qlib.readthedocs.io/en/latest/): the LightGBM-on-Alpha158 workflow.
- [machine-learning-for-trading](https://github.com/stefan-jansen/machine-learning-for-trading): chapters on boosting and alpha evaluation.
