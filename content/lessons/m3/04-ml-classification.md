---
id: ml-classification
module: m3
order: 4
minutes: 30
terms: logistic-regression, sigmoid, cross-entropy, classification-metrics
vi.title: Phân loại: hồi quy logistic và chỉ số đánh giá
en.title: Classification: logistic regression and its metrics
vi.summary: Dự báo “cổ phiếu có vượt trung vị ngày mai không?” bằng hồi quy logistic, đọc log loss, AUC, và vì sao với alpha ta vẫn quay về IC và Sharpe.
en.summary: Predict "will this stock beat tomorrow's median?" with logistic regression, read log loss and AUC, and see why alphas still come back to IC and Sharpe.
---
::: vi
## 1. Bản chất

Phân loại dự báo một **nhãn rời rạc**. Cách đặt bài toán phổ biến với cổ phiếu: $y_{i,t}=1$ nếu lợi suất ngày $t+1$ của cổ phiếu $i$ cao hơn trung vị của mọi cổ phiếu ngày đó, ngược lại $0$. Nhãn này tự động trung tính thị trường: mỗi ngày đúng một nửa cổ phiếu có nhãn 1.

Hồi quy logistic cho ra **xác suất** $p_{i,t}$. Xếp hạng cổ phiếu theo $p$ chính là một alpha.

## 2. Cách hoạt động

1. Tính điểm tuyến tính $z=\beta^\top x$.
2. Đưa qua hàm sigmoid để được xác suất trong $(0,1)$.
3. Huấn luyện bằng cách tối thiểu log loss (cross-entropy).
4. Đánh giá: log loss, AUC (khả năng xếp cặp dương–âm đúng thứ tự), và quan trọng nhất là IC của $p$ với lợi suất thật.

Vì sigmoid đơn điệu, thứ hạng theo $p$ trùng thứ hạng theo $z$. Với alpha, ta chỉ cần thứ hạng.

## 3. Toán

$$[[f-logistic]] p=\sigma(\beta^\top x)=\frac{1}{1+e^{-\beta^\top x}}$$

$$[[f-cross-entropy]] L=-\frac{1}{n}\sum_{i=1}^{n}\Big[y_i\log p_i+(1-y_i)\log(1-p_i)\Big]$$

Log-odds tuyến tính: $\log\frac{p}{1-p}=\beta^\top x$. AUC bằng xác suất một mẫu dương ngẫu nhiên có điểm cao hơn một mẫu âm ngẫu nhiên.

Lưu ý: phân loại vứt đi **độ lớn** lợi suất. Cổ phiếu tăng 0,1% và cổ phiếu tăng 15% cùng nhãn 1, nhưng PnL thì khác hẳn.

## 4. Python

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score, log_loss

rng = np.random.default_rng(16)
T, N = 600, 300
feat = rng.normal(size=(T, N, 2))
ret = 0.02 * feat[..., 0] - 0.015 * feat[..., 1] + rng.normal(size=(T, N))
label = (ret > np.median(ret, axis=1, keepdims=True)).astype(int)      # beat the daily median?

split = 450
Xtr, ytr = feat[:split].reshape(-1, 2), label[:split].ravel()
Xte, yte = feat[split:].reshape(-1, 2), label[split:].ravel()
clf = LogisticRegression().fit(Xtr, ytr)
p = clf.predict_proba(Xte)[:, 1]

print("coef:", np.round(clf.coef_, 3), "| accuracy:", round(((p > 0.5) == yte).mean(), 4))
print("AUC:", round(roc_auc_score(yte, p), 4), "| log loss:", round(log_loss(yte, p), 4), "| baseline:", round(np.log(2), 4))
P = pd.DataFrame(p.reshape(T - split, N))
R = pd.DataFrame(ret[split:])
print("mean daily rank IC:", round(P.rank(axis=1).corrwith(R.rank(axis=1), axis=1).mean(), 4))
```

Accuracy chỉ khoảng 51%, AUC khoảng 0,51, log loss chỉ thấp hơn mức đoán bừa ($\ln 2\approx0{,}693$) một chút. Nhưng IC dương và ổn định: đủ cho một alpha.

## 5. Kết nối với BRAIN

- Ý tưởng “nhãn tương đối với trung vị ngày” giống tinh thần trung hoà thị trường trên BRAIN.
- Mô hình xác suất có thể giúp bạn phát hiện **tương tác** (ví dụ momentum chỉ tốt khi volatility thấp), sau đó viết lại bằng toán tử điều kiện:

```brain
ts_std_dev(returns, 20) < ts_mean(ts_std_dev(returns, 20), 120) ? rank(ts_delta(close, 20) / close) : 0.5
```

> [!warn]
> Toán tử điều kiện dạng `x ? y : z` có trong 101 Formulaic Alphas; cú pháp và toán tử điều kiện chính xác trên BRAIN (ví dụ `if_else`, `trade_when`) hãy kiểm tra trong BRAIN Learn.

## 6. Bẫy thường gặp

- **Accuracy với lớp lệch**: nếu nhãn là “tăng hay giảm” trong thị trường tăng, đoán “tăng” mãi cũng được 55%.
- **Ngưỡng 0,5**: với alpha không cần ngưỡng, chỉ cần thứ hạng.
- **Vứt độ lớn lợi suất**: kiểm tra lại bằng PnL, không chỉ AUC.

## 7. Kiểm tra nhanh

```quiz
? Vì sao nhãn “vượt trung vị của ngày” hữu ích hơn nhãn “tăng hay giảm”?
+ Nó trung tính thị trường: mỗi ngày đúng một nửa cổ phiếu là 1, bất kể thị trường lên hay xuống
- Nó làm accuracy cao hơn
- Nó giữ được độ lớn lợi suất
> Nhãn tương đối loại bỏ hướng chung của thị trường, giống alpha long–short.

? Log loss của mô hình đoán xác suất 0,5 cho mọi mẫu là bao nhiêu?
- 0
+ ln 2 ≈ 0,693
- 1
> −log(0,5) = ln 2 cho mọi mẫu.

? Hai mô hình có AUC 0,51 và 0,52. Kết luận nào hợp lý nhất?
- Cả hai vô dụng
+ Cần xem IC theo ngày và PnL; trong tài chính khác biệt nhỏ như vậy vẫn có thể đáng kể
- Mô hình AUC 0,52 chắc chắn tốt hơn
> Tín hiệu tài chính yếu; đánh giá phải dựa trên độ ổn định của IC và Sharpe danh mục.
```

## 8. Đọc thêm

- [An Introduction to Statistical Learning](https://www.statlearning.com/), chương 4.
- [StatQuest](https://statquest.org/): loạt video Logistic Regression và ROC/AUC.
- [Machine Learning cơ bản](https://machinelearningcoban.com/): bài Logistic Regression.
::: en
## 1. Core idea

Classification predicts a **discrete label**. A common equity framing: $y_{i,t}=1$ if stock $i$'s day-$t+1$ return beats the median of all stocks that day, else $0$. This label is automatically market-neutral: every day exactly half the stocks are 1.

Logistic regression outputs a **probability** $p_{i,t}$. Ranking stocks by $p$ is an alpha.

## 2. How it works

1. Compute a linear score $z=\beta^\top x$.
2. Pass it through the sigmoid to get a probability in $(0,1)$.
3. Train by minimizing log loss (cross-entropy).
4. Evaluate: log loss, AUC (the chance of ordering a positive–negative pair correctly), and above all the IC of $p$ with realized returns.

Because the sigmoid is monotonic, ranks by $p$ equal ranks by $z$. An alpha only needs ranks.

## 3. Mathematics

$$[[f-logistic]] p=\sigma(\beta^\top x)=\frac{1}{1+e^{-\beta^\top x}}$$

$$[[f-cross-entropy]] L=-\frac{1}{n}\sum_{i=1}^{n}\Big[y_i\log p_i+(1-y_i)\log(1-p_i)\Big]$$

Log-odds are linear: $\log\frac{p}{1-p}=\beta^\top x$. AUC equals the probability that a random positive scores higher than a random negative.

Note: classification throws away return **magnitude**. A stock up 0.1% and one up 15% share label 1, but their PnL differs enormously.

## 4. Python

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score, log_loss

rng = np.random.default_rng(16)
T, N = 600, 300
feat = rng.normal(size=(T, N, 2))
ret = 0.02 * feat[..., 0] - 0.015 * feat[..., 1] + rng.normal(size=(T, N))
label = (ret > np.median(ret, axis=1, keepdims=True)).astype(int)      # beat the daily median?

split = 450
Xtr, ytr = feat[:split].reshape(-1, 2), label[:split].ravel()
Xte, yte = feat[split:].reshape(-1, 2), label[split:].ravel()
clf = LogisticRegression().fit(Xtr, ytr)
p = clf.predict_proba(Xte)[:, 1]

print("coef:", np.round(clf.coef_, 3), "| accuracy:", round(((p > 0.5) == yte).mean(), 4))
print("AUC:", round(roc_auc_score(yte, p), 4), "| log loss:", round(log_loss(yte, p), 4), "| baseline:", round(np.log(2), 4))
P = pd.DataFrame(p.reshape(T - split, N))
R = pd.DataFrame(ret[split:])
print("mean daily rank IC:", round(P.rank(axis=1).corrwith(R.rank(axis=1), axis=1).mean(), 4))
```

Accuracy is only about 51%, AUC about 0.51, and log loss barely below guessing ($\ln 2\approx0.693$). Yet the IC is positive and steady: enough for an alpha.

## 5. BRAIN connection

- "Label relative to the daily median" mirrors market neutralization on BRAIN.
- A probabilistic model can reveal **interactions** (e.g. momentum only works when volatility is low), which you can then rewrite with a conditional:

```brain
ts_std_dev(returns, 20) < ts_mean(ts_std_dev(returns, 20), 120) ? rank(ts_delta(close, 20) / close) : 0.5
```

> [!warn]
> The `x ? y : z` conditional appears in 101 Formulaic Alphas; check the exact conditional syntax and operators on BRAIN (e.g. `if_else`, `trade_when`) in BRAIN Learn.

## 6. Pitfalls

- **Accuracy with imbalanced classes**: with an "up or down" label in a rising market, always guessing "up" scores 55%.
- **The 0.5 threshold**: alphas need no threshold, only ranks.
- **Discarding magnitude**: confirm with PnL, not just AUC.

## 7. Quick check

```quiz
? Why is "beat the daily median" a better label than "up or down"?
+ It is market-neutral: half the stocks are 1 every day, whatever the market does
- It raises accuracy
- It keeps return magnitude
> A relative label removes the market's common direction, like a long–short alpha.

? What is the log loss of a model predicting 0.5 for every sample?
- 0
+ ln 2 ≈ 0.693
- 1
> −log(0.5) = ln 2 for each sample.

? Two models have AUC 0.51 and 0.52. What is the most sensible conclusion?
- Both are useless
+ Look at daily IC and PnL; in finance such small differences can still matter
- The 0.52 model is certainly better
> Financial signals are weak; judge by IC stability and portfolio Sharpe.
```

## 8. Further reading

- [An Introduction to Statistical Learning](https://www.statlearning.com/), chapter 4.
- [StatQuest](https://statquest.org/): the Logistic Regression and ROC/AUC videos.
- [Machine Learning cơ bản](https://machinelearningcoban.com/): the Logistic Regression post (Vietnamese).
