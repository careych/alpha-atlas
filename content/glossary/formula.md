# Formula explanations (right-click a formula marked ƒ)

## f-mean
cat: formula
related: mean
vi.title: Công thức trung bình mẫu
en.title: Sample mean formula
vi.short: Cộng tất cả quan sát rồi chia cho số quan sát.
en.short: Add up all observations, then divide by how many there are.
::: vi
- $x_i$: quan sát thứ $i$ (ví dụ lợi suất ngày thứ $i$).
- $\sum_{i=1}^{n}$: cộng từ $i=1$ đến $i=n$.
- $\frac{1}{n}$: chia cho số quan sát $n$.
- $\bar{x}$: kết quả, đọc là “x gạch”, trung bình mẫu.
::: en
- $x_i$: the $i$-th observation (e.g. the return on day $i$).
- $\sum_{i=1}^{n}$: add from $i=1$ to $i=n$.
- $\frac{1}{n}$: divide by the number of observations $n$.
- $\bar{x}$: the result, read "x bar", the sample mean.

## f-variance
cat: formula
related: variance, standard-deviation
vi.title: Công thức phương sai mẫu
en.title: Sample variance formula
vi.short: Trung bình (chia n−1) của bình phương độ lệch khỏi trung bình.
en.short: The average (over n−1) of squared deviations from the mean.
::: vi
- $x_i-\bar{x}$: độ lệch của quan sát $i$ khỏi trung bình; dương nếu trên trung bình.
- $(\cdot)^2$: bình phương, để độ lệch âm và dương không triệt tiêu nhau, và phạt nặng độ lệch lớn.
- $\frac{1}{n-1}$: chia $n-1$ (hiệu chỉnh Bessel) vì đã dùng một bậc tự do để tính $\bar{x}$.
- $s^2$: phương sai mẫu; $s=\sqrt{s^2}$ là độ lệch chuẩn.
::: en
- $x_i-\bar{x}$: how far observation $i$ is from the mean; positive above the mean.
- $(\cdot)^2$: squaring so negative and positive deviations do not cancel, and big ones weigh more.
- $\frac{1}{n-1}$: divide by $n-1$ (Bessel's correction) because one degree of freedom went into $\bar{x}$.
- $s^2$: the sample variance; $s=\sqrt{s^2}$ is the standard deviation.

## f-covariance
cat: formula
related: covariance, pearson-correlation
vi.title: Công thức hiệp phương sai mẫu
en.title: Sample covariance formula
vi.short: Trung bình tích các độ lệch của X và Y.
en.short: The average product of the deviations of X and Y.
::: vi
- $(x_i-\bar{x})(y_i-\bar{y})$: dương khi $x_i$ và $y_i$ cùng phía so với trung bình của chúng, âm khi ngược phía.
- Cộng lại và chia $n-1$: nếu đa số tích dương, hiệp phương sai dương (hai biến cùng chiều).
- Lưu ý $\Cov(X,X)=\Var(X)$.
::: en
- $(x_i-\bar{x})(y_i-\bar{y})$: positive when $x_i$ and $y_i$ sit on the same side of their means, negative otherwise.
- Sum and divide by $n-1$: if most products are positive, the covariance is positive (they move together).
- Note $\Cov(X,X)=\Var(X)$.

## f-pearson
cat: formula
related: pearson-correlation, covariance, standard-deviation
vi.title: Công thức hệ số tương quan Pearson
en.title: Pearson correlation formula
vi.short: Hiệp phương sai chia cho tích hai độ lệch chuẩn, để bỏ đơn vị.
en.short: Covariance divided by the product of the two standard deviations, removing units.
::: vi
- $r_{XY}$: hệ số tương quan giữa $X$ và $Y$, trong $[-1,1]$.
- $\Cov(X,Y)$: hiệp phương sai, đo hai biến có cùng lệch khỏi trung bình một hướng không. Có đơn vị (ví dụ cổ phiếu × %).
- $\sigma_X$, $\sigma_Y$: độ lệch chuẩn của từng biến. Chia cho tích này làm mất đơn vị.
- Cách nhìn hình học: nếu chuẩn hoá z cả hai biến, $r$ là trung bình tích $z_x z_y$; nó cũng là cosin của góc giữa hai vector đã trừ trung bình.
::: en
- $r_{XY}$: the correlation between $X$ and $Y$, in $[-1,1]$.
- $\Cov(X,Y)$: covariance, whether the two deviate from their means together. It has units (e.g. shares × %).
- $\sigma_X$, $\sigma_Y$: each variable's standard deviation. Dividing by their product removes units.
- Geometric view: after z-scoring both, $r$ is the average of $z_x z_y$; it is also the cosine of the angle between the two de-meaned vectors.

## f-spearman
cat: formula
related: spearman-correlation, rank-operator
vi.title: Công thức tương quan Spearman
en.title: Spearman correlation formula
vi.short: Pearson áp dụng lên thứ hạng của X và Y.
en.short: Pearson applied to the ranks of X and Y.
::: vi
- $\rank(X)$: thay mỗi giá trị bằng thứ hạng của nó (giá trị nhỏ nhất hạng 1). Giá trị bằng nhau nhận hạng trung bình.
- $\Corr(\cdot,\cdot)$: tương quan Pearson thông thường.
- Khi không có giá trị trùng: $\rho_S=1-\frac{6\sum d_i^2}{n(n^2-1)}$ với $d_i$ là chênh lệch hạng của quan sát $i$.
::: en
- $\rank(X)$: replace each value by its rank (smallest gets 1). Ties get the average rank.
- $\Corr(\cdot,\cdot)$: ordinary Pearson correlation.
- Without ties: $\rho_S=1-\frac{6\sum d_i^2}{n(n^2-1)}$ where $d_i$ is the rank difference for observation $i$.

## f-zscore
cat: formula
related: z-score
vi.title: Công thức điểm z
en.title: Z-score formula
vi.short: Trừ trung bình rồi chia độ lệch chuẩn.
en.short: Subtract the mean, then divide by the standard deviation.
::: vi
- $x_i-\bar{x}$: dịch dữ liệu để trung bình về 0.
- $\div s$: co giãn để độ lệch chuẩn bằng 1.
- $z_i=2$: giá trị cao hơn trung bình 2 độ lệch chuẩn.
- Theo lát cắt ngang (BRAIN `zscore`): $\bar{x}$ và $s$ tính trên mọi cổ phiếu cùng ngày.
::: en
- $x_i-\bar{x}$: shift the data so the mean is 0.
- $\div s$: rescale so the standard deviation is 1.
- $z_i=2$: two standard deviations above the mean.
- Cross-sectionally (BRAIN `zscore`): $\bar{x}$ and $s$ are computed over all stocks on the same day.

## f-standard-error
cat: formula
related: standard-error, central-limit-theorem
vi.title: Công thức sai số chuẩn của trung bình
en.title: Standard error of the mean
vi.short: Độ lệch chuẩn chia căn số quan sát.
en.short: Standard deviation divided by the square root of the sample size.
::: vi
- $s$: độ lệch chuẩn của từng quan sát.
- $\sqrt{n}$: nhiều dữ liệu hơn thì trung bình ổn định hơn, nhưng chỉ theo căn bậc hai: muốn sai số giảm một nửa cần gấp 4 lần dữ liệu.
::: en
- $s$: the standard deviation of single observations.
- $\sqrt{n}$: more data stabilizes the mean, but only by a square root: halving the error needs 4× the data.

## f-t-stat
cat: formula
related: t-statistic, standard-error
vi.title: Công thức thống kê t
en.title: t-statistic formula
vi.short: (Ước lượng − giá trị theo H0) chia sai số chuẩn.
en.short: (Estimate − value under H0) divided by the standard error.
::: vi
- $\bar{x}$: ước lượng từ mẫu (ví dụ IC trung bình).
- $\mu_0$: giá trị theo giả thuyết không, thường là 0.
- $s/\sqrt{n}$: sai số chuẩn.
- $|t|>2$ tương ứng xấp xỉ p < 0,05 với mẫu lớn.
::: en
- $\bar{x}$: the sample estimate (e.g. the mean IC).
- $\mu_0$: the value under the null, usually 0.
- $s/\sqrt{n}$: the standard error.
- $|t|>2$ roughly matches p < 0.05 in large samples.

## f-dot-product
cat: formula
related: dot-product, vector
vi.title: Công thức tích vô hướng
en.title: Dot product formula
vi.short: Nhân từng cặp thành phần rồi cộng lại.
en.short: Multiply matching components and add them up.
::: vi
- $a_i b_i$: tích hai thành phần cùng vị trí.
- $\sum$: cộng hết $n$ tích.
- Hình học: $a\cdot b=\lVert a\rVert\lVert b\rVert\cos\theta$. PnL một ngày của alpha chính là tích vô hướng giữa vector trọng số và vector lợi suất.
::: en
- $a_i b_i$: product of components in the same position.
- $\sum$: add all $n$ products.
- Geometry: $a\cdot b=\lVert a\rVert\lVert b\rVert\cos\theta$. An alpha's daily PnL is the dot product of its weight vector and the return vector.

## f-cosine
cat: formula
related: cosine-similarity, pearson-correlation
vi.title: Công thức độ tương đồng cosin
en.title: Cosine similarity formula
vi.short: Tích vô hướng chia tích độ dài hai vector.
en.short: Dot product divided by the product of the vector lengths.
::: vi
- Tử số $a\cdot b$: hai vector cùng hướng thì lớn.
- Mẫu số $\lVert a\rVert\lVert b\rVert$: chuẩn hoá theo độ dài, chỉ còn lại góc.
- Nếu trừ trung bình khỏi $a$ và $b$ trước, cosin chính là tương quan Pearson.
::: en
- Numerator $a\cdot b$: large when the vectors point the same way.
- Denominator $\lVert a\rVert\lVert b\rVert$: normalizes away length, leaving only the angle.
- De-mean $a$ and $b$ first and the cosine equals Pearson correlation.

## f-gradient-descent
cat: formula
related: gradient-descent, gradient, learning-rate
vi.title: Công thức cập nhật gradient descent
en.title: Gradient descent update
vi.short: Tham số mới = tham số cũ − tốc độ học × gradient.
en.short: New parameters = old parameters − learning rate × gradient.
::: vi
- $\theta_t$: tham số ở bước $t$.
- $\nabla_\theta L(\theta_t)$: gradient của hàm mất mát, chỉ hướng làm $L$ tăng nhanh nhất.
- Dấu trừ: đi ngược gradient để giảm $L$.
- $\eta$: tốc độ học. Quá lớn thì nhảy qua đáy và phân kỳ; quá nhỏ thì hội tụ rất chậm.
::: en
- $\theta_t$: parameters at step $t$.
- $\nabla_\theta L(\theta_t)$: the gradient of the loss, the direction in which $L$ grows fastest.
- The minus sign: move against the gradient to reduce $L$.
- $\eta$: learning rate. Too large overshoots and diverges; too small crawls.

## f-mse
cat: formula
related: mse, loss-function
vi.title: Công thức sai số bình phương trung bình
en.title: Mean squared error formula
vi.short: Trung bình bình phương chênh lệch giữa dự báo và giá trị thật.
en.short: The average squared gap between predictions and true values.
::: vi
- $y_i$: giá trị thật; $\hat{y}_i$: dự báo của mô hình.
- $(y_i-\hat{y}_i)^2$: phạt nặng sai số lớn.
- Tối thiểu MSE cho dự báo là kỳ vọng có điều kiện của $y$.
::: en
- $y_i$: true value; $\hat{y}_i$: the model's prediction.
- $(y_i-\hat{y}_i)^2$: large errors weigh heavily.
- Minimizing MSE makes the prediction the conditional expectation of $y$.

## f-ols
cat: formula
related: ols, linear-regression
vi.title: Nghiệm bình phương tối thiểu (OLS)
en.title: OLS solution
vi.short: Hệ số tối ưu của hồi quy tuyến tính theo dạng ma trận.
en.short: The optimal linear-regression coefficients in matrix form.
::: vi
- $X$: ma trận dữ liệu $n\times p$ (mỗi hàng là một quan sát, mỗi cột một đặc trưng).
- $y$: vector mục tiêu $n$ chiều.
- $X^\top X$: ma trận $p\times p$ đo các đặc trưng tương quan với nhau thế nào.
- $(X^\top X)^{-1}X^\top y$: “chia” tương quan giữa đặc trưng và mục tiêu cho tương quan giữa các đặc trưng. Khi đặc trưng gần cộng tuyến, nghịch đảo không ổn định, hệ số dao động mạnh.
::: en
- $X$: the $n\times p$ data matrix (rows are observations, columns features).
- $y$: the $n$-vector of targets.
- $X^\top X$: the $p\times p$ matrix of how features co-vary.
- $(X^\top X)^{-1}X^\top y$: "divides" feature–target co-movement by feature–feature co-movement. With near-collinear features the inverse is unstable and coefficients swing wildly.

## f-ridge
cat: formula
related: ridge, regularization
vi.title: Hàm mục tiêu Ridge
en.title: Ridge objective
vi.short: Sai số bình phương cộng phạt λ × tổng bình phương hệ số.
en.short: Squared error plus λ times the sum of squared coefficients.
::: vi
- $\lVert y-X\beta\rVert^2$: sai số trên dữ liệu huấn luyện.
- $\lambda\lVert\beta\rVert_2^2$: phạt hệ số lớn; $\lambda$ càng lớn hệ số càng co về 0.
- Nghiệm: $\hat\beta=(X^\top X+\lambda I)^{-1}X^\top y$. Thêm $\lambda I$ làm ma trận khả nghịch và ổn định.
::: en
- $\lVert y-X\beta\rVert^2$: error on training data.
- $\lambda\lVert\beta\rVert_2^2$: penalty on large coefficients; bigger $\lambda$ shrinks them toward 0.
- Solution: $\hat\beta=(X^\top X+\lambda I)^{-1}X^\top y$. Adding $\lambda I$ makes the matrix invertible and stable.

## f-lasso
cat: formula
related: lasso, regularization
vi.title: Hàm mục tiêu Lasso
en.title: Lasso objective
vi.short: Sai số bình phương cộng phạt λ × tổng trị tuyệt đối hệ số.
en.short: Squared error plus λ times the sum of absolute coefficients.
::: vi
- $\lambda\lVert\beta\rVert_1=\lambda\sum_j|\beta_j|$: phạt L1 đẩy nhiều hệ số về **đúng 0**, tức tự chọn đặc trưng.
- Không có nghiệm dạng đóng; giải bằng coordinate descent.
::: en
- $\lambda\lVert\beta\rVert_1=\lambda\sum_j|\beta_j|$: the L1 penalty drives many coefficients to **exactly 0**, selecting features.
- No closed form; solved by coordinate descent.

## f-logistic
cat: formula
related: logistic-regression, sigmoid
vi.title: Hàm sigmoid của hồi quy logistic
en.title: Logistic (sigmoid) function
vi.short: Biến tổ hợp tuyến tính bất kỳ thành xác suất trong (0, 1).
en.short: Maps any linear score into a probability in (0, 1).
::: vi
- $z=\beta^\top x$: điểm tuyến tính.
- $\sigma(z)=\frac{1}{1+e^{-z}}$: $z$ lớn thì gần 1, $z$ âm lớn thì gần 0, $z=0$ cho 0,5.
- Diễn giải: $\beta_j$ là mức tăng log-odds khi $x_j$ tăng 1 đơn vị.
::: en
- $z=\beta^\top x$: the linear score.
- $\sigma(z)=\frac{1}{1+e^{-z}}$: near 1 for large $z$, near 0 for very negative $z$, 0.5 at $z=0$.
- Reading: $\beta_j$ is the change in log-odds when $x_j$ rises by 1.

## f-cross-entropy
cat: formula
related: cross-entropy, logistic-regression
vi.title: Hàm mất mát cross-entropy (log loss)
en.title: Cross-entropy (log loss)
vi.short: Phạt nặng khi mô hình tự tin nhưng sai.
en.short: Heavily penalizes confident wrong predictions.
::: vi
- $y_i\in\{0,1\}$: nhãn thật; $p_i$: xác suất mô hình dự báo cho lớp 1.
- Khi $y_i=1$ chỉ còn $-\log p_i$: nếu $p_i\to 0$ thì mất mát $\to\infty$.
- Tối thiểu log loss tương đương ước lượng hợp lý cực đại (maximum likelihood).
::: en
- $y_i\in\{0,1\}$: the true label; $p_i$: predicted probability of class 1.
- When $y_i=1$ only $-\log p_i$ remains: as $p_i\to 0$, loss $\to\infty$.
- Minimizing log loss is maximum likelihood estimation.

## f-bias-variance
cat: formula
related: bias-variance
vi.title: Phân rã bias–variance
en.title: Bias–variance decomposition
vi.short: Sai số kỳ vọng = bias² + variance + nhiễu không giảm được.
en.short: Expected error = bias² + variance + irreducible noise.
::: vi
- $\mathrm{Bias}^2$: mô hình trung bình lệch khỏi sự thật bao nhiêu (mô hình quá đơn giản).
- $\mathrm{Var}$: dự báo thay đổi bao nhiêu khi đổi tập huấn luyện (mô hình quá phức tạp).
- $\sigma^2$: nhiễu trong dữ liệu. Với lợi suất cổ phiếu, phần này chiếm gần hết, nên mô hình phức tạp rất dễ học nhiễu.
::: en
- $\mathrm{Bias}^2$: how far the average model is from the truth (too simple).
- $\mathrm{Var}$: how much predictions change with a different training set (too complex).
- $\sigma^2$: noise in the data. For stock returns this term dominates, so complex models easily learn noise.

## f-log-return
cat: formula
related: log-return, simple-return
vi.title: Công thức lợi suất log
en.title: Log return formula
vi.short: Logarit tự nhiên của tỷ số giá hôm nay trên giá hôm qua.
en.short: The natural log of today's price over yesterday's.
::: vi
- $P_t$: giá đóng cửa (đã điều chỉnh) ngày $t$.
- $\ln(P_t/P_{t-1})=\ln P_t-\ln P_{t-1}$: lợi suất log cộng dồn được qua thời gian.
- Với biến động nhỏ, $\ln(1+R)\approx R$.
::: en
- $P_t$: the (adjusted) close on day $t$.
- $\ln(P_t/P_{t-1})=\ln P_t-\ln P_{t-1}$: log returns add up over time.
- For small moves, $\ln(1+R)\approx R$.

## f-annualization
cat: formula
related: annualization, sharpe-ratio
vi.title: Quy đổi theo năm
en.title: Annualization
vi.short: Trung bình nhân số ngày giao dịch; độ lệch chuẩn nhân căn số ngày.
en.short: Means scale with trading days; standard deviations with their square root.
::: vi
- $252$: số ngày giao dịch xấp xỉ trong một năm ở Mỹ.
- $\mu_{\text{năm}}=252\,\mu_{\text{ngày}}$, $\sigma_{\text{năm}}=\sqrt{252}\,\sigma_{\text{ngày}}$ (giả định lợi suất ngày độc lập).
- Vì vậy $\mathrm{SR}_{\text{năm}}=\sqrt{252}\,\mathrm{SR}_{\text{ngày}}\approx15{,}9\,\mathrm{SR}_{\text{ngày}}$.
::: en
- $252$: roughly the number of US trading days per year.
- $\mu_{\text{yr}}=252\,\mu_{\text{day}}$, $\sigma_{\text{yr}}=\sqrt{252}\,\sigma_{\text{day}}$ (assuming independent daily returns).
- Hence $\mathrm{SR}_{\text{yr}}=\sqrt{252}\,\mathrm{SR}_{\text{day}}\approx15.9\,\mathrm{SR}_{\text{day}}$.

## f-ar1
cat: formula
related: autoregressive-model, mean-reversion, half-life
vi.title: Mô hình AR(1)
en.title: AR(1) model
vi.short: Giá trị hôm nay = φ × giá trị hôm qua + nhiễu.
en.short: Today's value = φ × yesterday's value + noise.
::: vi
- $\phi$: hệ số tự hồi quy. $|\phi|<1$: chuỗi dừng, bị kéo về trung bình. $\phi=1$: bước ngẫu nhiên.
- $\varepsilon_t$: cú sốc mới mỗi ngày, độc lập.
- Chu kỳ bán rã của độ lệch: $\ln(0{,}5)/\ln\phi$ ngày.
::: en
- $\phi$: the autoregressive coefficient. $|\phi|<1$: stationary, pulled back to its mean. $\phi=1$: a random walk.
- $\varepsilon_t$: a fresh independent shock each day.
- Half-life of a deviation: $\ln(0.5)/\ln\phi$ days.

## f-ewma
cat: formula
related: ewma, volatility
vi.title: Trung bình trượt có trọng số mũ
en.title: Exponentially weighted moving average
vi.short: Giá trị mới = λ × giá trị cũ + (1 − λ) × quan sát mới.
en.short: New value = λ × old value + (1 − λ) × new observation.
::: vi
- $\lambda$ gần 1: nhớ lâu, mượt; nhỏ: phản ứng nhanh. RiskMetrics dùng $\lambda=0{,}94$ cho volatility ngày.
- Áp dụng cho $r_t^2$ ta được ước lượng phương sai theo thời gian.
::: en
- $\lambda$ near 1: long memory, smooth; small: reacts fast. RiskMetrics used $\lambda=0.94$ for daily volatility.
- Applied to $r_t^2$ it gives a time-varying variance estimate.

## f-capm
cat: formula
related: capm, beta
vi.title: Phương trình CAPM
en.title: CAPM equation
vi.short: Lợi suất vượt trội kỳ vọng = β × lợi suất vượt trội của thị trường.
en.short: Expected excess return = β × the market's excess return.
::: vi
- $r_f$: lãi suất phi rủi ro.
- $\beta_i=\Cov(r_i,r_m)/\Var(r_m)$: độ nhạy của cổ phiếu $i$ với thị trường.
- Phần lợi suất không giải thích được bởi $\beta$ là alpha (theo nghĩa hồi quy).
::: en
- $r_f$: the risk-free rate.
- $\beta_i=\Cov(r_i,r_m)/\Var(r_m)$: stock $i$'s sensitivity to the market.
- Return not explained by $\beta$ is alpha (in the regression sense).

## f-sharpe
cat: formula
related: sharpe-ratio, annualization
vi.title: Công thức Sharpe ratio (quy đổi năm)
en.title: Annualized Sharpe ratio
vi.short: Lợi suất trung bình ngày chia độ lệch chuẩn ngày, nhân căn 252.
en.short: Mean daily return over daily standard deviation, times the square root of 252.
::: vi
- $\bar{r}$: PnL hoặc lợi suất trung bình mỗi ngày.
- $\sigma_r$: độ lệch chuẩn của lợi suất ngày.
- $\sqrt{252}$: quy đổi từ ngày sang năm.
- Với alpha long–short trung tính thị trường, thường bỏ qua lãi suất phi rủi ro.
::: en
- $\bar{r}$: average daily PnL or return.
- $\sigma_r$: standard deviation of daily returns.
- $\sqrt{252}$: from daily to annual.
- For market-neutral long–short alphas the risk-free rate is usually ignored.

## f-fitness
cat: formula
related: fitness, sharpe-ratio, turnover
vi.title: Công thức Fitness (BRAIN, theo nguồn cộng đồng)
en.title: Fitness formula (BRAIN, per community sources)
vi.short: Sharpe nhân căn của (|Returns| chia max(Turnover, 0,125)).
en.short: Sharpe times the square root of (|Returns| over max(Turnover, 0.125)).
::: vi
- $\mathrm{Sharpe}$: lợi suất điều chỉnh rủi ro.
- $|\mathrm{Returns}|$: lợi suất năm; alpha có Sharpe cao nhưng lợi suất quá nhỏ bị kéo xuống.
- $\max(\mathrm{Turnover},0{,}125)$: turnover càng cao càng bị phạt, nhưng dưới 12,5% thì không thưởng thêm.
- Nguồn: ghi chú cộng đồng và bài đánh giá Quantt (ghi là “minh hoạ”). Kiểm tra lại trong BRAIN Learn.
::: en
- $\mathrm{Sharpe}$: risk-adjusted return.
- $|\mathrm{Returns}|$: annual return; a high-Sharpe alpha with tiny returns gets pulled down.
- $\max(\mathrm{Turnover},0.125)$: higher turnover is penalized, but going below 12.5% earns nothing extra.
- Source: community notes and the Quantt review (labelled "illustrative"). Verify in BRAIN Learn.

## f-ic
cat: formula
related: information-coefficient, rank-ic, spearman-correlation
vi.title: Công thức Information Coefficient theo ngày
en.title: Daily Information Coefficient
vi.short: Tương quan giữa giá trị alpha hôm nay và lợi suất kỳ tới, tính trên mọi cổ phiếu.
en.short: The correlation between today's alpha values and next-period returns, across all stocks.
::: vi
- $\alpha_{i,t}$: giá trị alpha của cổ phiếu $i$ tại ngày $t$.
- $r_{i,t+1}$: lợi suất của cổ phiếu đó ở kỳ tiếp theo.
- $\Corr_i$: tương quan **theo lát cắt ngang** (qua các cổ phiếu $i$, cố định ngày $t$).
- Dùng Spearman thì gọi là Rank IC. Lấy trung bình $\IC_t$ qua các ngày được IC trung bình.
::: en
- $\alpha_{i,t}$: the alpha value of stock $i$ on day $t$.
- $r_{i,t+1}$: that stock's next-period return.
- $\Corr_i$: a **cross-sectional** correlation (over stocks $i$, day $t$ fixed).
- With Spearman it is the Rank IC. Average $\IC_t$ over days to get the mean IC.

## f-fundamental-law
cat: formula
related: fundamental-law, information-ratio, breadth, information-coefficient
vi.title: Định luật cơ bản của quản lý chủ động
en.title: Fundamental Law of Active Management
vi.short: Information ratio ≈ IC × căn của breadth (số lần đặt cược độc lập mỗi năm).
en.short: Information ratio ≈ IC × the square root of breadth (independent bets per year).
::: vi
- $\IR$: information ratio, Sharpe của lợi suất chủ động.
- $\IC$: kỹ năng dự báo mỗi lần đặt cược.
- $\mathrm{BR}$: breadth, số dự báo **độc lập** mỗi năm.
- Dạng mở rộng có hệ số chuyển giao $\mathrm{TC}$: $\IR=\mathrm{TC}\cdot\IC\cdot\sqrt{\mathrm{BR}}$, phản ánh ràng buộc khi xây danh mục.
- Grinold (1989), phát triển thêm bởi Clarke, de Silva và Thorley (2002). Giới hạn: các cổ phiếu tương quan nên breadth thật nhỏ hơn nhiều so với số cổ phiếu × số ngày.
::: en
- $\IR$: information ratio, the Sharpe of active returns.
- $\IC$: forecasting skill per bet.
- $\mathrm{BR}$: breadth, the number of **independent** forecasts per year.
- The extended form adds the transfer coefficient: $\IR=\mathrm{TC}\cdot\IC\cdot\sqrt{\mathrm{BR}}$, capturing portfolio constraints.
- Grinold (1989), extended by Clarke, de Silva and Thorley (2002). Limitation: stocks are correlated, so true breadth is far smaller than stocks × days.

## f-turnover
cat: formula
related: turnover
vi.title: Công thức turnover
en.title: Turnover formula
vi.short: Giá trị giao dịch chia giá trị nắm giữ, trung bình theo ngày.
en.short: Value traded divided by value held, averaged per day.
::: vi
- $w_{i,t}$: trọng số của cổ phiếu $i$ ngày $t$.
- $\sum_i|w_{i,t}-w_{i,t-1}|$: tổng giá trị phải mua bán để chuyển từ danh mục hôm qua sang hôm nay.
- Chia cho tổng giá trị nắm giữ $\sum_i|w_{i,t}|$. Turnover 50% nghĩa là mỗi ngày đổi một nửa danh mục.
::: en
- $w_{i,t}$: weight of stock $i$ on day $t$.
- $\sum_i|w_{i,t}-w_{i,t-1}|$: total value traded to move from yesterday's book to today's.
- Divided by total value held $\sum_i|w_{i,t}|$. 50% turnover means half the book changes every day.

## f-decay-linear
cat: formula
related: ts-decay-linear, decay
vi.title: Công thức decay tuyến tính
en.title: Linear decay formula
vi.short: Trung bình có trọng số d, d−1, …, 1 của d ngày gần nhất.
en.short: A weighted average of the last d days with weights d, d−1, …, 1.
::: vi
- $x_{t-k}$: giá trị cách đây $k$ ngày.
- Trọng số $d-k$: hôm nay nặng nhất ($d$), ngày xa nhất nhẹ nhất (1).
- Mẫu số $\sum_{k=0}^{d-1}(d-k)=d(d+1)/2$ làm tổng trọng số bằng 1.
- Theo 101 Formulaic Alphas: “weighted moving average over the past d days with linearly decaying weights d, d – 1, …, 1 (rescaled to sum up to 1)”.
::: en
- $x_{t-k}$: the value $k$ days ago.
- Weight $d-k$: today counts most ($d$), the oldest day least (1).
- The denominator $\sum_{k=0}^{d-1}(d-k)=d(d+1)/2$ makes the weights sum to 1.
- From 101 Formulaic Alphas: "weighted moving average over the past d days with linearly decaying weights d, d – 1, …, 1 (rescaled to sum up to 1)".

## f-pnl
cat: formula
related: pnl, dollar-neutral, dot-product
vi.title: PnL một ngày của alpha
en.title: Daily alpha PnL
vi.short: Tổng trọng số hôm nay nhân lợi suất ngày mai, trên mọi cổ phiếu.
en.short: The sum over stocks of today's weight times tomorrow's return.
::: vi
- $w_{i,t}$: trọng số (đô la) đặt vào cổ phiếu $i$ cuối ngày $t$; dương là mua (long), âm là bán khống (short).
- $r_{i,t+1}$: lợi suất của cổ phiếu $i$ ngày $t+1$.
- Đây là tích vô hướng $w_t\cdot r_{t+1}$. Alpha tốt là alpha mà vector trọng số “cùng hướng” với vector lợi suất ngày mai.
::: en
- $w_{i,t}$: the dollar weight on stock $i$ at the end of day $t$; positive is long, negative is short.
- $r_{i,t+1}$: stock $i$'s return on day $t+1$.
- This is the dot product $w_t\cdot r_{t+1}$. A good alpha's weight vector points "the same way" as tomorrow's return vector.

## f-portfolio-variance
cat: formula
related: covariance-matrix, portfolio-construction
vi.title: Phương sai danh mục
en.title: Portfolio variance
vi.short: Rủi ro danh mục là dạng toàn phương của trọng số với ma trận hiệp phương sai.
en.short: Portfolio risk is the quadratic form of the weights with the covariance matrix.
::: vi
- $w$: vector trọng số; $\Sigma$: ma trận hiệp phương sai.
- $w^\top\Sigma w=\sum_i\sum_j w_iw_j\Sigma_{ij}$: gồm phương sai từng tài sản và mọi cặp hiệp phương sai.
- Hai alpha tương quan thấp gộp lại có rủi ro thấp hơn tổng rủi ro riêng lẻ, nên Sharpe gộp cao hơn.
::: en
- $w$: weight vector; $\Sigma$: covariance matrix.
- $w^\top\Sigma w=\sum_i\sum_j w_iw_j\Sigma_{ij}$: each asset's variance plus every pairwise covariance.
- Two weakly correlated alphas combined have less risk than the sum of their risks, so the combined Sharpe is higher.
