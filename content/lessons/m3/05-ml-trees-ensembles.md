---
id: ml-trees-ensembles
module: m3
order: 5
minutes: 35
terms: decision-tree, random-forest, gradient-boosting, feature-importance, learning-rate
vi.title: Cây quyết định, random forest và gradient boosting
en.title: Decision trees, random forests and gradient boosting
vi.summary: Mô hình cây bắt được phi tuyến và tương tác mà hồi quy tuyến tính bỏ lỡ; bagging giảm phương sai, boosting giảm bias; cách dùng chúng an toàn với dữ liệu tài chính.
en.summary: Tree models capture non-linearity and interactions linear regression misses; bagging cuts variance, boosting cuts bias; how to use them safely on financial data.
---
::: vi
## 1. Bản chất

Cây quyết định chia dữ liệu bằng chuỗi câu hỏi “đặc trưng ≤ ngưỡng?”. Mỗi lá cho một dự báo (trung bình nhãn trong lá). Cây tự phát hiện **tương tác**: “momentum dự báo tốt **khi** volatility thấp”, điều mà hồi quy tuyến tính chỉ bắt được nếu bạn tự tạo đặc trưng tích.

Một cây sâu rất dễ overfit. Hai cách gộp nhiều cây:
- **Random forest (bagging)**: nhiều cây sâu học trên mẫu bootstrap và tập đặc trưng ngẫu nhiên, rồi lấy trung bình. Giảm phương sai.
- **Gradient boosting**: nhiều cây nông thêm lần lượt, mỗi cây sửa phần sai của tổng các cây trước. Giảm bias, cần kiểm soát kỹ để không overfit.

## 2. Cách hoạt động

Gradient boosting với MSE, mỗi vòng $m$:
1. Tính phần dư $r_i=y_i-F_{m-1}(x_i)$ (chính là gradient âm của MSE).
2. Khớp một cây nông $h_m$ vào phần dư.
3. Cập nhật $F_m=F_{m-1}+\eta\,h_m$ với tốc độ học $\eta$ nhỏ.

Tham số quan trọng: số cây, độ sâu, số mẫu tối thiểu ở lá, tốc độ học, tỷ lệ lấy mẫu. LightGBM và XGBoost là các bản cài đặt nhanh; Qlib dùng LightGBM làm mô hình chuẩn trên bộ đặc trưng Alpha158.

## 3. Toán

Cây hồi quy chọn chỗ chia làm giảm nhiều nhất tổng bình phương sai số:

$$\min_{j,s}\Big[\sum_{x_i\in L(j,s)}(y_i-\bar y_L)^2+\sum_{x_i\in R(j,s)}(y_i-\bar y_R)^2\Big]$$

Mô hình boosting cuối cùng:

$$F_M(x)=F_0+\eta\sum_{m=1}^{M}h_m(x)$$

Trung bình $B$ cây có tương quan cặp $\rho$, mỗi cây phương sai $\sigma^2$: phương sai trung bình là $\rho\sigma^2+\frac{1-\rho}{B}\sigma^2$. Random forest chọn đặc trưng ngẫu nhiên để giảm $\rho$.

## 4. Python

```python
import numpy as np
from sklearn.ensemble import RandomForestRegressor, HistGradientBoostingRegressor
from sklearn.linear_model import LinearRegression
from sklearn.inspection import permutation_importance

rng = np.random.default_rng(17)
n = 40000
mom, vol, noise = rng.normal(size=(3, n))
y = 0.08 * mom * np.where(vol < 0, 1.0, -1.0) + rng.normal(size=n)   # momentum pays when vol is low, reverses when high
X = np.column_stack([mom, vol, noise])
Xtr, Xte, ytr, yte = X[:30000], X[30000:], y[:30000], y[30000:]

models = {
    "linear": LinearRegression(),
    "forest": RandomForestRegressor(n_estimators=100, min_samples_leaf=200, n_jobs=-1, random_state=0),
    "boosting": HistGradientBoostingRegressor(max_depth=3, learning_rate=0.05, max_iter=200, min_samples_leaf=200),
}
for name, m in models.items():
    m.fit(Xtr, ytr)
    print(f"{name:9s} test corr = {np.corrcoef(m.predict(Xte), yte)[0, 1]:.4f}")

imp = permutation_importance(models["boosting"], Xte, yte, n_repeats=5, random_state=0)
print("permutation importance (mom, vol, noise):", np.round(imp.importances_mean, 5))
```

Ở đây momentum có lợi khi volatility thấp và **đảo dấu** khi volatility cao, nên tính trung bình nó không tương quan với lợi suất: hồi quy tuyến tính cho tương quan dự báo gần 0. Random forest và boosting tìm ra tương tác và cho tương quan dương.

## 5. Kết nối với BRAIN

Dùng cây để **khám phá**, dùng BRAIN để **diễn đạt**. Nếu boosting cho thấy momentum chỉ hoạt động khi volatility thấp, hãy viết giả thuyết đó thành biểu thức đơn giản, ví dụ nhân tín hiệu momentum với hạng nghịch của volatility (rồi mô phỏng để kiểm chứng trên dữ liệu thật):

```brain
rank(ts_delta(close, 20) / close) * (1 - rank(ts_std_dev(returns, 20)))
```

Biểu thức đơn giản dễ kiểm tra độ bền hơn một mô hình 500 cây.

## 6. Bẫy thường gặp

- **Lá quá nhỏ**: cây học thuộc nhiễu. Với lợi suất, đặt `min_samples_leaf` lớn (hàng trăm).
- **Bootstrap ngẫu nhiên trên dữ liệu thời gian**: các ngày gần nhau lọt vào cả hai phía.
- **Độ quan trọng tính trên tập huấn luyện**: thiên vị đặc trưng nhiều giá trị; dùng permutation importance trên tập kiểm tra.
- **Không chuẩn hoá nhãn theo ngày**: mô hình học dự báo hướng thị trường chung thay vì chênh lệch giữa cổ phiếu.

## 7. Kiểm tra nhanh

```quiz
? Random forest chủ yếu giảm thành phần nào của sai số?
- Bias
+ Variance
- Nhiễu không giảm được
> Trung bình nhiều cây ít tương quan làm giảm phương sai.

? Trong gradient boosting với MSE, mỗi cây mới được khớp vào gì?
+ Phần dư của mô hình hiện tại
- Nhãn gốc
- Đặc trưng quan trọng nhất
> Phần dư chính là gradient âm của MSE theo dự báo.

? Vì sao nên đặt min_samples_leaf lớn khi dự báo lợi suất?
- Để chạy nhanh hơn
+ Vì nhiễu lớn; lá nhỏ học thuộc nhiễu, lá lớn buộc mô hình học quy luật chung
- Vì scikit-learn bắt buộc
> Mỗi lá là một trung bình; trung bình trên ít mẫu rất nhiễu.
```

## 8. Đọc thêm

- [An Introduction to Statistical Learning](https://www.statlearning.com/), chương 8.
- [Qlib documentation](https://qlib.readthedocs.io/en/latest/): mô hình LightGBM trên Alpha158.
- [machine-learning-for-trading](https://github.com/stefan-jansen/machine-learning-for-trading): notebook về boosting cho dự báo lợi suất.
::: en
## 1. Core idea

A decision tree splits data with a chain of "feature ≤ threshold?" questions. Each leaf predicts the average label inside it. Trees discover **interactions** on their own: "momentum predicts well **when** volatility is low", which linear regression only captures if you hand-build a product feature.

A deep tree overfits easily. Two ways to combine many trees:
- **Random forest (bagging)**: many deep trees on bootstrap samples with random feature subsets, averaged. Cuts variance.
- **Gradient boosting**: many shallow trees added one by one, each fixing the errors of the sum so far. Cuts bias, needs careful control to avoid overfitting.

## 2. How it works

Gradient boosting with MSE, at round $m$:
1. Compute residuals $r_i=y_i-F_{m-1}(x_i)$ (the negative gradient of MSE).
2. Fit a shallow tree $h_m$ to the residuals.
3. Update $F_m=F_{m-1}+\eta\,h_m$ with a small learning rate $\eta$.

Key knobs: number of trees, depth, minimum samples per leaf, learning rate, subsampling. LightGBM and XGBoost are fast implementations; Qlib uses LightGBM as its standard model on the Alpha158 features.

## 3. Mathematics

A regression tree picks the split that most reduces squared error:

$$\min_{j,s}\Big[\sum_{x_i\in L(j,s)}(y_i-\bar y_L)^2+\sum_{x_i\in R(j,s)}(y_i-\bar y_R)^2\Big]$$

The final boosted model:

$$F_M(x)=F_0+\eta\sum_{m=1}^{M}h_m(x)$$

Averaging $B$ trees with pairwise correlation $\rho$ and variance $\sigma^2$ gives variance $\rho\sigma^2+\frac{1-\rho}{B}\sigma^2$. Random forests pick random features to lower $\rho$.

## 4. Python

```python
import numpy as np
from sklearn.ensemble import RandomForestRegressor, HistGradientBoostingRegressor
from sklearn.linear_model import LinearRegression
from sklearn.inspection import permutation_importance

rng = np.random.default_rng(17)
n = 40000
mom, vol, noise = rng.normal(size=(3, n))
y = 0.08 * mom * np.where(vol < 0, 1.0, -1.0) + rng.normal(size=n)   # momentum pays when vol is low, reverses when high
X = np.column_stack([mom, vol, noise])
Xtr, Xte, ytr, yte = X[:30000], X[30000:], y[:30000], y[30000:]

models = {
    "linear": LinearRegression(),
    "forest": RandomForestRegressor(n_estimators=100, min_samples_leaf=200, n_jobs=-1, random_state=0),
    "boosting": HistGradientBoostingRegressor(max_depth=3, learning_rate=0.05, max_iter=200, min_samples_leaf=200),
}
for name, m in models.items():
    m.fit(Xtr, ytr)
    print(f"{name:9s} test corr = {np.corrcoef(m.predict(Xte), yte)[0, 1]:.4f}")

imp = permutation_importance(models["boosting"], Xte, yte, n_repeats=5, random_state=0)
print("permutation importance (mom, vol, noise):", np.round(imp.importances_mean, 5))
```

Here momentum pays when volatility is low and **flips sign** when it is high, so on average it is uncorrelated with returns: linear regression gets a prediction correlation near 0. The forest and boosting find the interaction and score positive.

## 5. BRAIN connection

Use trees to **explore**, BRAIN to **express**. If boosting shows momentum only works when volatility is low, write that hypothesis as a simple expression, for example momentum times the inverse rank of volatility (then simulate it to check on real data):

```brain
rank(ts_delta(close, 20) / close) * (1 - rank(ts_std_dev(returns, 20)))
```

A simple expression is far easier to stress-test than a 500-tree model.

## 6. Pitfalls

- **Tiny leaves**: the tree memorizes noise. For returns, set `min_samples_leaf` large (hundreds).
- **Random bootstrapping of time series**: neighbouring days land on both sides.
- **Training-set importance**: biased toward high-cardinality features; use permutation importance on the test set.
- **Labels not normalized per day**: the model learns the market's direction instead of differences between stocks.

## 7. Quick check

```quiz
? Which error component does a random forest mainly reduce?
- Bias
+ Variance
- Irreducible noise
> Averaging many weakly correlated trees lowers variance.

? In gradient boosting with MSE, what is each new tree fitted to?
+ The current model's residuals
- The original labels
- The most important feature
> Residuals are the negative gradient of MSE with respect to the predictions.

? Why set a large min_samples_leaf when predicting returns?
- To run faster
+ Noise is large; small leaves memorize it, large leaves force general patterns
- scikit-learn requires it
> Each leaf is an average; averages over few samples are very noisy.
```

## 8. Further reading

- [An Introduction to Statistical Learning](https://www.statlearning.com/), chapter 8.
- [Qlib documentation](https://qlib.readthedocs.io/en/latest/): LightGBM on Alpha158.
- [machine-learning-for-trading](https://github.com/stefan-jansen/machine-learning-for-trading): notebooks on boosting for return prediction.
