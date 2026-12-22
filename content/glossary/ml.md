# Machine learning glossary

## supervised-learning
cat: ml
aliases: supervised learning, học có giám sát, machine learning, học máy, ml
related: feature, label, loss-function, generalization
vi.title: Học có giám sát
en.title: Supervised learning
vi.short: Học một hàm từ đặc trưng X sang nhãn y dựa trên các ví dụ đã biết đáp án.
en.short: Learning a function from features X to labels y using examples with known answers.
::: vi
Trong nghiên cứu alpha: $X$ là đặc trưng của cổ phiếu tại ngày $t$ (momentum, volatility, định giá…), $y$ là lợi suất (hoặc hạng lợi suất) ngày $t+1$. Mô hình học $f$ sao cho $f(X)$ xếp hạng cổ phiếu đúng nhất có thể. Dự báo của mô hình chính là một alpha.
::: en
In alpha research: $X$ holds stock features on day $t$ (momentum, volatility, valuation…), $y$ is the day-$t+1$ return (or its rank). The model learns $f$ so that $f(X)$ ranks stocks as well as possible. The model's prediction is itself an alpha.

## feature
cat: ml
aliases: features, đặc trưng, biến đầu vào, predictor, predictors, input variable
related: supervised-learning, label, feature-engineering
vi.title: Đặc trưng (feature)
en.title: Feature
vi.short: Một biến đầu vào của mô hình, ví dụ lợi suất 5 ngày qua.
en.short: One input variable of a model, e.g. the past 5-day return.
::: vi
Mỗi biểu thức BRAIN như `ts_delta(close, 5)` có thể xem là một đặc trưng. Chất lượng đặc trưng quan trọng hơn độ phức tạp của mô hình.
::: en
Every BRAIN expression such as `ts_delta(close, 5)` can be viewed as a feature. Feature quality matters more than model complexity.

## label
cat: ml
aliases: labels, target variable, nhãn, biến mục tiêu, response variable
related: feature, forward-return, supervised-learning
vi.title: Nhãn / biến mục tiêu (label)
en.title: Label (target)
vi.short: Đại lượng mô hình phải dự báo, ví dụ lợi suất ngày mai.
en.short: The quantity the model must predict, e.g. tomorrow's return.
::: vi
Chọn nhãn là một quyết định nghiên cứu: lợi suất thô, lợi suất trừ thị trường, hạng lợi suất theo lát cắt ngang, hay lợi suất 5 ngày. Nhãn luôn nằm ở **tương lai** so với đặc trưng.
::: en
Choosing the label is a research decision: raw return, market-excess return, cross-sectional rank of return, or 5-day return. The label always lies in the **future** relative to the features.

## loss-function
cat: ml
aliases: loss, loss function, hàm mất mát, cost function, hàm chi phí, objective, hàm mục tiêu
related: mse, cross-entropy, gradient-descent
vi.title: Hàm mất mát (loss function)
en.title: Loss function
vi.short: Con số đo mô hình sai bao nhiêu; huấn luyện là làm nó nhỏ nhất.
en.short: A number measuring how wrong a model is; training minimizes it.
::: vi
Hồi quy thường dùng MSE, phân loại dùng cross-entropy. Với alpha, thứ ta thật sự quan tâm là IC hay Sharpe, nên nhiều người huấn luyện trên nhãn đã xếp hạng hoặc dùng mục tiêu xếp hạng (ranking loss).
::: en
Regression usually uses MSE, classification cross-entropy. For alphas we really care about IC or Sharpe, so many train on ranked labels or with a ranking objective.

## mse
cat: ml
aliases: mean squared error, sai số bình phương trung bình, rmse, squared error
related: loss-function, linear-regression, f-mse
tex: \mathrm{MSE}=\frac{1}{n}\sum_{i=1}^{n}(y_i-\hat{y}_i)^2
vi.title: Sai số bình phương trung bình (MSE)
en.title: Mean squared error (MSE)
vi.short: Trung bình bình phương sai lệch giữa dự báo và giá trị thật.
en.short: The average squared gap between predictions and actual values.
::: vi
MSE bị ngoại lai chi phối vì bình phương. Với lợi suất cổ phiếu đuôi dày, nên winsorize nhãn hoặc dùng hạng trước khi huấn luyện.
::: en
MSE is dominated by outliers because of the square. With fat-tailed returns, winsorize or rank the label before training.

## train-test-split
cat: ml
aliases: train set, test set, validation set, tập huấn luyện, tập kiểm tra, tập kiểm định, train/validation/test, holdout
related: cross-validation, out-of-sample, data-leakage
vi.title: Chia tập huấn luyện / kiểm định / kiểm tra
en.title: Train / validation / test split
vi.short: Học trên tập huấn luyện, chọn mô hình trên tập kiểm định, báo cáo kết quả trên tập kiểm tra chưa từng chạm vào.
en.short: Fit on train, choose on validation, report on an untouched test set.
::: vi
Với dữ liệu thời gian, chia **theo thời gian** (ví dụ 2012–2018 huấn luyện, 2019–2020 kiểm định, 2021–2023 kiểm tra), không xáo trộn ngẫu nhiên. Mỗi lần nhìn tập kiểm tra rồi sửa mô hình, tập đó mất dần giá trị.
::: en
With time series, split **by time** (e.g. 2012–2018 train, 2019–2020 validation, 2021–2023 test), never shuffled. Every time you peek at the test set and adjust, it loses value.

## generalization
cat: ml
aliases: generalize, tổng quát hoá, khả năng tổng quát, generalisation
related: overfitting, out-of-sample, bias-variance
vi.title: Tổng quát hoá
en.title: Generalization
vi.short: Khả năng mô hình hoạt động tốt trên dữ liệu chưa thấy.
en.short: How well a model performs on data it has not seen.
::: vi
Với alpha, câu hỏi tổng quát hoá là: alpha còn hoạt động trong giai đoạn sau, ở thị trường khác, trên nhóm cổ phiếu khác (sub-universe) không?
::: en
For alphas, generalization asks: does it still work in later periods, in other regions, on other subsets of stocks (sub-universes)?

## overfitting
cat: ml
aliases: overfit, quá khớp, học thuộc, over-fitting, curve fitting
related: bias-variance, regularization, generalization, pbo
vi.title: Overfitting (quá khớp)
en.title: Overfitting
vi.short: Mô hình học cả nhiễu của dữ liệu huấn luyện nên dự báo kém trên dữ liệu mới.
en.short: A model learns the noise in its training data and predicts new data poorly.
::: vi
Dấu hiệu trong nghiên cứu alpha: Sharpe trong mẫu rất cao nhưng ngoài mẫu sụp; alpha nhạy với thay đổi nhỏ của tham số (cửa sổ 10 tốt, 9 và 11 tệ); cần nhiều điều kiện “if” mới đẹp.
::: en
Signs in alpha research: very high in-sample Sharpe that collapses out of sample; sensitivity to tiny parameter changes (window 10 is great, 9 and 11 are bad); many special-case conditions needed to look good.

## underfitting
cat: ml
aliases: underfit, chưa khớp, under-fitting
related: bias-variance, overfitting
vi.title: Underfitting (chưa khớp)
en.title: Underfitting
vi.short: Mô hình quá đơn giản, không bắt được cả quy luật có thật.
en.short: A model too simple to capture even the real pattern.
::: vi
Sai số cao trên cả tập huấn luyện lẫn kiểm tra. Ít gặp trong tài chính hơn overfitting vì tín hiệu yếu và nhiễu lớn.
::: en
High error on both train and test. Rarer than overfitting in finance, where signals are weak and noise large.

## bias-variance
cat: ml
aliases: bias variance, bias-variance tradeoff, đánh đổi bias variance, độ chệch, bias, phương sai mô hình
related: overfitting, underfitting, regularization, f-bias-variance
links: Wikipedia|https://en.wikipedia.org/wiki/Bias%E2%80%93variance_tradeoff
tex: \E[(y-\hat f)^2]=\mathrm{Bias}^2+\mathrm{Var}+\sigma^2
vi.title: Đánh đổi bias–variance
en.title: Bias–variance trade-off
vi.short: Mô hình đơn giản chệch nhiều; mô hình phức tạp dao động nhiều; cần điểm cân bằng.
en.short: Simple models are biased; complex models vary a lot; you need the balance.
::: vi
Khi tín hiệu yếu như lợi suất cổ phiếu, phần nhiễu $\sigma^2$ rất lớn, nên ưu tiên mô hình ít phương sai: tuyến tính có điều chuẩn, ít tham số, đặc trưng có lý do kinh tế.
::: en
When the signal is weak, as with stock returns, the noise term $\sigma^2$ is huge, so prefer low-variance models: regularized linear models, few parameters, economically motivated features.

## linear-regression
cat: ml
aliases: linear regression, hồi quy tuyến tính, regression, hồi quy, ts_regression, multiple regression
related: ols, r-squared, regularization, beta
vi.title: Hồi quy tuyến tính
en.title: Linear regression
vi.short: Mô hình y = β₀ + β₁x₁ + … + ε, ước lượng β bằng bình phương tối thiểu.
en.short: The model y = β₀ + β₁x₁ + … + ε, with β estimated by least squares.
::: vi
Hồi quy theo **lát cắt ngang** mỗi ngày (lợi suất của mọi cổ phiếu hồi quy lên đặc trưng của chúng) là nền tảng của mô hình nhân tố và của phương pháp Fama–MacBeth. Phần dư của hồi quy là phần lợi suất không giải thích được, tức “alpha” theo nghĩa thống kê.
::: en
A daily **cross-sectional** regression (all stocks' returns on their features) underlies factor models and the Fama–MacBeth method. The residual is the return left unexplained, the statistical "alpha".

## ols
cat: ml
aliases: ordinary least squares, bình phương tối thiểu, least squares, bình phương tối thiểu thông thường, normal equation
related: linear-regression, f-ols, matrix
tex: \hat\beta=(X^\top X)^{-1}X^\top y
vi.title: Bình phương tối thiểu (OLS)
en.title: Ordinary least squares (OLS)
vi.short: Chọn hệ số làm tổng bình phương phần dư nhỏ nhất.
en.short: Choose coefficients that minimize the sum of squared residuals.
::: vi
Nghiệm dạng đóng $\hat\beta=(X^\top X)^{-1}X^\top y$. Với một biến: $\hat\beta=\Cov(x,y)/\Var(x)$, liên hệ trực tiếp với tương quan: $\hat\beta=r\,\sigma_y/\sigma_x$.
::: en
Closed form $\hat\beta=(X^\top X)^{-1}X^\top y$. With one variable: $\hat\beta=\Cov(x,y)/\Var(x)$, tied directly to correlation: $\hat\beta=r\,\sigma_y/\sigma_x$.

## r-squared
cat: ml
aliases: r2, r squared, r², hệ số xác định, coefficient of determination
related: linear-regression, pearson-correlation
tex: R^2=1-\frac{\sum(y_i-\hat y_i)^2}{\sum(y_i-\bar y)^2}
vi.title: R² (hệ số xác định)
en.title: R-squared
vi.short: Tỷ lệ phương sai của y được mô hình giải thích.
en.short: The share of the variance of y explained by the model.
::: vi
Với một biến, $R^2=r^2$. Trong dự báo lợi suất ngày, $R^2$ ngoài mẫu 0,001–0,01 đã là rất tốt; đừng so với các bài toán ML thông thường có $R^2$ 0,9.
::: en
With one variable, $R^2=r^2$. For daily return prediction an out-of-sample $R^2$ of 0.001–0.01 is already very good; do not compare with ordinary ML problems at 0.9.

## regularization
cat: ml
aliases: regularisation, điều chuẩn, chính quy hoá, penalty, shrinkage, co hệ số
related: ridge, lasso, overfitting, bias-variance
vi.title: Điều chuẩn (regularization)
en.title: Regularization
vi.short: Thêm phạt vào hàm mất mát để hệ số nhỏ lại, giảm overfitting.
en.short: Adds a penalty to the loss so coefficients stay small, reducing overfitting.
::: vi
Ridge (L2) co mọi hệ số; Lasso (L1) đưa nhiều hệ số về 0. Cường độ $\lambda$ được chọn bằng kiểm định chéo theo thời gian. Ý tưởng tương tự trong BRAIN: alpha đơn giản, ít tham số thường bền hơn.
::: en
Ridge (L2) shrinks all coefficients; Lasso (L1) zeroes many. The strength $\lambda$ is chosen by time-series cross-validation. Same spirit on BRAIN: simple alphas with few parameters tend to last.

## ridge
cat: ml
aliases: ridge regression, hồi quy ridge, l2 regularization, tikhonov
related: regularization, lasso, f-ridge
tex: \min_\beta\ \lVert y-X\beta\rVert^2+\lambda\lVert\beta\rVert_2^2
vi.title: Hồi quy Ridge (L2)
en.title: Ridge regression (L2)
vi.short: Hồi quy tuyến tính với phạt tổng bình phương hệ số.
en.short: Linear regression with a penalty on the sum of squared coefficients.
::: vi
Đặc biệt hữu ích khi các đặc trưng tương quan mạnh với nhau (nhiều biến thể momentum): Ridge chia đều trọng số thay vì để OLS đặt +50 cho một biến và −49 cho biến gần giống.
::: en
Especially useful when features are highly correlated (many momentum variants): Ridge spreads weight instead of letting OLS put +50 on one and −49 on its twin.

## lasso
cat: ml
aliases: lasso regression, l1 regularization, hồi quy lasso
related: regularization, ridge, f-lasso
tex: \min_\beta\ \lVert y-X\beta\rVert^2+\lambda\lVert\beta\rVert_1
vi.title: Hồi quy Lasso (L1)
en.title: Lasso regression (L1)
vi.short: Hồi quy với phạt tổng trị tuyệt đối hệ số; tự chọn đặc trưng.
en.short: Regression with an absolute-value penalty; selects features automatically.
::: vi
Khi có hàng trăm đặc trưng ứng viên, Lasso giữ lại một nhóm nhỏ. Nhược điểm: giữa hai đặc trưng gần giống nhau nó chọn một cách khá ngẫu nhiên; Elastic Net (L1 + L2) khắc phục.
::: en
With hundreds of candidate features, Lasso keeps a small set. Drawback: between near-twins it picks one somewhat arbitrarily; Elastic Net (L1 + L2) fixes that.

## logistic-regression
cat: ml
aliases: logistic regression, hồi quy logistic, logit
related: sigmoid, cross-entropy, classification-metrics
vi.title: Hồi quy logistic
en.title: Logistic regression
vi.short: Mô hình phân loại: tổ hợp tuyến tính đi qua hàm sigmoid ra xác suất.
en.short: A classifier: a linear score passed through a sigmoid gives a probability.
::: vi
Ví dụ dự báo “ngày mai cổ phiếu vượt trung vị thị trường không?”. Với alpha, xác suất dự báo có thể dùng trực tiếp làm tín hiệu xếp hạng.
::: en
Example: predict "will this stock beat the market median tomorrow?". For alphas, the predicted probability can serve directly as a ranking signal.

## sigmoid
cat: ml
aliases: sigmoid function, logistic function, hàm sigmoid, hàm logistic
related: logistic-regression, f-logistic
tex: \sigma(z)=\frac{1}{1+e^{-z}}
vi.title: Hàm sigmoid
en.title: Sigmoid function
vi.short: Hàm hình chữ S nén mọi số thực vào khoảng (0, 1).
en.short: An S-shaped function squashing any real number into (0, 1).
::: vi
Nó đơn điệu, nên áp sigmoid lên một tín hiệu không đổi thứ hạng cổ phiếu, chỉ đổi khoảng cách. Tương tự, `rank()` chỉ quan tâm thứ tự.
::: en
It is monotonic, so applying a sigmoid to a signal keeps the stock ordering and changes only distances. Likewise `rank()` cares only about order.

## cross-entropy
cat: ml
aliases: log loss, logloss, binary cross-entropy, cross entropy, entropy chéo
related: logistic-regression, loss-function, f-cross-entropy
tex: L=-\frac{1}{n}\sum_i\big[y_i\log p_i+(1-y_i)\log(1-p_i)\big]
vi.title: Cross-entropy (log loss)
en.title: Cross-entropy (log loss)
vi.short: Hàm mất mát cho phân loại; phạt nặng dự báo tự tin mà sai.
en.short: The classification loss; punishes confident wrong predictions hard.
::: vi
Cross-entropy đo khoảng cách giữa phân phối nhãn thật và phân phối dự báo. Mô hình dự báo 0,99 cho một sự kiện không xảy ra bị phạt $-\log(0{,}01)\approx4{,}6$.
::: en
Cross-entropy measures the gap between the true and predicted distributions. Predicting 0.99 for an event that does not happen costs $-\log(0.01)\approx4.6$.

## classification-metrics
cat: ml
aliases: accuracy, precision, recall, auc, roc auc, roc, độ chính xác, confusion matrix, ma trận nhầm lẫn
related: logistic-regression, information-coefficient
vi.title: Chỉ số đánh giá phân loại
en.title: Classification metrics
vi.short: Accuracy, precision, recall, AUC: đo mô hình phân loại đúng đến đâu.
en.short: Accuracy, precision, recall, AUC: how well a classifier separates classes.
::: vi
AUC 0,5 là đoán bừa, 1 là hoàn hảo. Trong dự báo hướng lợi suất, accuracy 51–52% có thể đã có giá trị, nhưng PnL còn phụ thuộc **độ lớn** lợi suất khi đúng và sai, vì vậy với alpha ta ưu tiên IC và Sharpe.
::: en
AUC 0.5 is guessing, 1 is perfect. When predicting return direction, 51–52% accuracy may already be valuable, but PnL also depends on the **size** of returns when right and wrong, which is why alphas are judged by IC and Sharpe.

## decision-tree
cat: ml
aliases: decision tree, cây quyết định, cart, tree
related: random-forest, gradient-boosting
vi.title: Cây quyết định
en.title: Decision tree
vi.short: Mô hình chia dữ liệu bằng chuỗi câu hỏi “đặc trưng ≤ ngưỡng?”, mỗi lá cho một dự báo.
en.short: A model that splits data with "feature ≤ threshold?" questions; each leaf gives a prediction.
::: vi
Cây tự bắt tương tác và phi tuyến (ví dụ: “momentum chỉ có tác dụng khi volatility thấp”) mà không cần tự tạo đặc trưng. Một cây sâu rất dễ overfit, nên thực tế dùng rừng hoặc boosting.
::: en
Trees capture interactions and non-linearity (e.g. "momentum works only when volatility is low") without hand-made features. A deep single tree overfits easily, so forests or boosting are used.

## random-forest
cat: ml
aliases: random forest, rừng ngẫu nhiên, bagging
related: decision-tree, gradient-boosting, feature-importance
vi.title: Rừng ngẫu nhiên (random forest)
en.title: Random forest
vi.short: Trung bình nhiều cây, mỗi cây học trên mẫu bootstrap và tập đặc trưng ngẫu nhiên.
en.short: Averages many trees, each fit on a bootstrap sample with random feature subsets.
::: vi
Trung bình nhiều cây ít tương quan với nhau làm giảm phương sai. Lưu ý: bootstrap ngẫu nhiên trên dữ liệu thời gian có thể làm rò rỉ thông tin giữa các ngày gần nhau.
::: en
Averaging many weakly correlated trees cuts variance. Caveat: random bootstrapping on time-series data can leak information between nearby days.

## gradient-boosting
cat: ml
aliases: gradient boosting, boosting, xgboost, lightgbm, catboost, gbdt, gbm
related: decision-tree, random-forest, learning-rate
vi.title: Gradient boosting
en.title: Gradient boosting
vi.short: Thêm lần lượt từng cây nhỏ, mỗi cây sửa phần sai của các cây trước.
en.short: Adds small trees one at a time, each correcting the errors of the previous ones.
::: vi
LightGBM và XGBoost là lựa chọn mạnh cho dữ liệu dạng bảng, kể cả dự báo lợi suất theo lát cắt ngang (Qlib có sẵn mô hình LightGBM trên bộ đặc trưng Alpha158). Tham số quan trọng: learning rate, số cây, độ sâu, số mẫu tối thiểu ở lá.
::: en
LightGBM and XGBoost are strong choices for tabular data, including cross-sectional return prediction (Qlib ships a LightGBM model on its Alpha158 features). Key knobs: learning rate, number of trees, depth, minimum samples per leaf.

## feature-importance
cat: ml
aliases: feature importance, độ quan trọng đặc trưng, shap, permutation importance
related: random-forest, gradient-boosting
vi.title: Độ quan trọng của đặc trưng
en.title: Feature importance
vi.short: Đo mỗi đặc trưng đóng góp bao nhiêu vào dự báo của mô hình.
en.short: Measures how much each feature contributes to a model's predictions.
::: vi
Permutation importance: xáo trộn một đặc trưng trên tập kiểm tra và xem IC giảm bao nhiêu. Đáng tin hơn độ quan trọng tính trên tập huấn luyện, vốn thiên vị đặc trưng có nhiều giá trị khác nhau.
::: en
Permutation importance: shuffle one feature on the test set and see how much the IC drops. More trustworthy than training-set importance, which favours high-cardinality features.

## cross-validation
cat: ml
aliases: cross validation, kiểm định chéo, k-fold, kfold, cv, timeseriessplit, time series split
related: train-test-split, purged-cv, walk-forward, data-leakage
links: scikit-learn|https://scikit-learn.org/stable/modules/cross_validation.html
vi.title: Kiểm định chéo (cross-validation)
en.title: Cross-validation
vi.short: Chia dữ liệu thành nhiều phần, lần lượt giữ một phần để kiểm tra, rồi lấy trung bình.
en.short: Split data into folds, hold each out in turn for testing, and average.
::: vi
k-fold xáo trộn ngẫu nhiên **sai** với dữ liệu tài chính vì tương lai lọt vào tập huấn luyện. Dùng `TimeSeriesSplit` (có tham số `gap`) hoặc purged k-fold có embargo.
::: en
Shuffled k-fold is **wrong** for financial data because the future leaks into training. Use `TimeSeriesSplit` (with its `gap` parameter) or purged k-fold with an embargo.

## data-leakage
cat: ml
aliases: leakage, rò rỉ dữ liệu, rò rỉ thông tin, information leakage, target leakage
related: look-ahead-bias, cross-validation, purged-cv
vi.title: Rò rỉ dữ liệu (data leakage)
en.title: Data leakage
vi.short: Thông tin không có được tại thời điểm dự báo lọt vào quá trình huấn luyện.
en.short: Information unavailable at prediction time sneaks into training.
::: vi
Ví dụ: chuẩn hoá z cả bộ dữ liệu bằng trung bình và độ lệch chuẩn tính trên toàn giai đoạn (gồm cả tương lai); dùng nhãn lợi suất 5 ngày nhưng chỉ cách tập kiểm tra 1 ngày. Kết quả backtest đẹp giả tạo.
::: en
Examples: z-scoring the whole dataset with a mean and standard deviation from the full period (future included); using 5-day return labels with only a 1-day gap before the test fold. The backtest looks falsely good.

## hyperparameter
cat: ml
aliases: hyperparameters, siêu tham số, hyperparameter tuning, grid search, tinh chỉnh tham số
related: cross-validation, overfitting
vi.title: Siêu tham số (hyperparameter)
en.title: Hyperparameter
vi.short: Tham số không học từ dữ liệu mà người dùng chọn: λ, độ sâu cây, cửa sổ rolling.
en.short: A setting chosen by you rather than learned: λ, tree depth, rolling window.
::: vi
Cửa sổ 20 ngày trong `ts_mean(x, 20)` hay mức decay trên BRAIN cũng là siêu tham số. Dò quá nhiều giá trị là một dạng kiểm định bội.
::: en
The 20-day window in `ts_mean(x, 20)` or BRAIN's decay setting are hyperparameters too. Searching too many values is a form of multiple testing.

## feature-engineering
cat: ml
aliases: feature engineering, kỹ thuật đặc trưng, tạo đặc trưng, xây dựng đặc trưng
related: feature, z-score, rank-operator
vi.title: Kỹ thuật đặc trưng (feature engineering)
en.title: Feature engineering
vi.short: Biến dữ liệu thô thành đặc trưng có ý nghĩa và so sánh được giữa các cổ phiếu.
en.short: Turning raw data into meaningful features that are comparable across stocks.
::: vi
Ba nguyên tắc cho dữ liệu cổ phiếu: (1) dùng tỷ lệ hoặc thay đổi thay vì mức thô (lợi suất thay cho giá), (2) chuẩn hoá theo lát cắt ngang mỗi ngày (rank, z-score) để loại hiệu ứng thị trường chung, (3) chỉ dùng thông tin có tại thời điểm $t$. Mỗi biểu thức BRAIN là một bài tập feature engineering.
::: en
Three rules for equity data: (1) use ratios or changes instead of raw levels (returns instead of prices), (2) normalize across stocks every day (rank, z-score) to remove the common market effect, (3) use only information available at time $t$. Every BRAIN expression is a feature-engineering exercise.
