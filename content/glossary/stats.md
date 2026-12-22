# Statistics glossary

## mean
cat: stats
aliases: average, sample mean, trung bình, giá trị trung bình, trung bình mẫu, ts_mean
related: median, variance, expectation, f-mean
links: Khan Academy|https://www.khanacademy.org/math/statistics-probability
tex: \bar{x}=\frac{1}{n}\sum_{i=1}^{n}x_i
vi.title: Trung bình (mean)
en.title: Mean
vi.short: Tổng các giá trị chia cho số giá trị; “trọng tâm” của dữ liệu.
en.short: The sum of the values divided by how many there are; the data's centre of mass.
::: vi
Trung bình mẫu $\bar{x}$ là ước lượng của kỳ vọng $\mu$ (trung bình tổng thể). Nó **nhạy với ngoại lai**: một ngày lợi suất +40% kéo trung bình cả tháng lên rõ rệt.

#### Trong nghiên cứu alpha
- `ts_mean(x, d)` là trung bình trượt $d$ ngày của từng cổ phiếu (theo thời gian).
- Trung bình **theo lát cắt ngang** (mọi cổ phiếu trong cùng một ngày) là thứ bị trừ đi khi trung hoà thị trường.
::: en
The sample mean $\bar{x}$ estimates the expectation $\mu$ (the population mean). It is **sensitive to outliers**: one +40% day lifts a monthly average noticeably.

#### In alpha research
- `ts_mean(x, d)` is the $d$-day moving average of each stock (over time).
- The **cross-sectional** mean (all stocks on one day) is what market neutralization subtracts.

## median
cat: stats
aliases: trung vị, ts_median
related: mean, outlier, percentile
vi.title: Trung vị (median)
en.title: Median
vi.short: Giá trị đứng giữa khi sắp xếp dữ liệu; không bị ngoại lai kéo lệch.
en.short: The middle value of sorted data; outliers do not drag it.
::: vi
Sắp xếp dữ liệu, lấy phần tử ở giữa (hoặc trung bình hai phần tử giữa nếu $n$ chẵn). Với dữ liệu lệch như vốn hoá thị trường, trung vị mô tả “cổ phiếu điển hình” tốt hơn trung bình.
::: en
Sort the data and take the middle element (or the average of the two middle ones when $n$ is even). For skewed data such as market caps, the median describes the "typical stock" better than the mean.

## percentile
cat: stats
aliases: phân vị, quantile, quantiles, bách phân vị, percentile rank
related: median, rank-operator, quantile-analysis
vi.title: Phân vị (percentile / quantile)
en.title: Percentile (quantile)
vi.short: Giá trị mà p% dữ liệu nằm dưới nó; phân vị 50% là trung vị.
en.short: The value below which p% of the data falls; the 50th percentile is the median.
::: vi
Hạng phần trăm (percentile rank) của một quan sát là tỷ lệ quan sát nhỏ hơn nó. Toán tử `rank()` trên BRAIN trả về đúng loại giá trị này trong khoảng $[0, 1]$ giữa các cổ phiếu cùng ngày.
::: en
The percentile rank of an observation is the share of observations below it. BRAIN's `rank()` returns exactly this kind of value in $[0, 1]$ across the stocks on a day.

## variance
cat: stats
aliases: phương sai, var
related: standard-deviation, covariance, mean, f-variance
tex: s^2=\frac{1}{n-1}\sum_{i=1}^{n}(x_i-\bar{x})^2
vi.title: Phương sai (variance)
en.title: Variance
vi.short: Trung bình bình phương độ lệch khỏi trung bình; đo độ phân tán.
en.short: The average squared deviation from the mean; a measure of spread.
::: vi
Bình phương làm mọi độ lệch thành dương và phạt nặng độ lệch lớn. Đơn vị của phương sai là “đơn vị bình phương” (ví dụ %²), nên ta thường lấy căn để ra độ lệch chuẩn.

Chia cho $n-1$ (hiệu chỉnh Bessel) thay vì $n$ để ước lượng không chệch phương sai tổng thể: một bậc tự do đã bị dùng để ước lượng $\bar{x}$.

#### Tính chất cần nhớ
$\Var(aX+b)=a^2\Var(X)$ và $\Var(X+Y)=\Var(X)+\Var(Y)+2\Cov(X,Y)$. Công thức thứ hai là lý do đa dạng hoá danh mục giảm rủi ro.
::: en
Squaring makes every deviation positive and punishes large ones. Variance is in squared units (e.g. %²), so we usually take the square root to get the standard deviation.

Dividing by $n-1$ (Bessel's correction) instead of $n$ gives an unbiased estimate of the population variance: one degree of freedom was spent estimating $\bar{x}$.

#### Properties to remember
$\Var(aX+b)=a^2\Var(X)$ and $\Var(X+Y)=\Var(X)+\Var(Y)+2\Cov(X,Y)$. The second is why diversification lowers portfolio risk.

## standard-deviation
cat: stats
aliases: độ lệch chuẩn, std, stdev, std dev, sd, ts_std_dev, stddev
related: variance, volatility, z-score
tex: s=\sqrt{\frac{1}{n-1}\sum_{i=1}^{n}(x_i-\bar{x})^2}
vi.title: Độ lệch chuẩn (standard deviation)
en.title: Standard deviation
vi.short: Căn bậc hai của phương sai; cùng đơn vị với dữ liệu.
en.short: The square root of the variance; in the same units as the data.
::: vi
Với lợi suất, độ lệch chuẩn được gọi là **volatility** (độ biến động). Nếu lợi suất ngày có độ lệch chuẩn 2%, thì một ngày “bình thường” dao động khoảng ±2%.

`ts_std_dev(returns, 20)` trên BRAIN là volatility 20 ngày của từng cổ phiếu, thành phần rất hay gặp trong alpha (ví dụ chia tín hiệu cho volatility để chuẩn hoá rủi ro).
::: en
For returns, the standard deviation is called **volatility**. If daily returns have a standard deviation of 2%, an "ordinary" day moves about ±2%.

`ts_std_dev(returns, 20)` on BRAIN is each stock's 20-day volatility, a very common building block (for example, dividing a signal by volatility to risk-scale it).

## covariance
cat: stats
aliases: hiệp phương sai, cov, ts_covariance
related: variance, pearson-correlation, covariance-matrix, f-covariance
tex: \Cov(X,Y)=\frac{1}{n-1}\sum_{i=1}^{n}(x_i-\bar{x})(y_i-\bar{y})
vi.title: Hiệp phương sai (covariance)
en.title: Covariance
vi.short: Đo hai biến có cùng lệch khỏi trung bình theo một hướng hay không.
en.short: Measures whether two variables deviate from their means in the same direction.
::: vi
Mỗi số hạng $(x_i-\bar{x})(y_i-\bar{y})$ dương khi cả hai cùng trên (hoặc cùng dưới) trung bình, âm khi ngược nhau. Trung bình các số hạng đó là hiệp phương sai.

Nhược điểm: độ lớn phụ thuộc đơn vị. Đổi khối lượng từ “cổ phiếu” sang “nghìn cổ phiếu” thì hiệp phương sai chia 1000, dù quan hệ không đổi. Chia cho $\sigma_X\sigma_Y$ để được tương quan, không còn đơn vị.
::: en
Each term $(x_i-\bar{x})(y_i-\bar{y})$ is positive when both are above (or both below) their means and negative when they disagree. Their average is the covariance.

Drawback: its size depends on units. Measure volume in thousands of shares and the covariance shrinks 1000×, although the relationship is unchanged. Divide by $\sigma_X\sigma_Y$ to get the unit-free correlation.

## covariance-matrix
cat: stats
aliases: ma trận hiệp phương sai, covariance matrix, sigma matrix
related: covariance, variance, eigenvalue, pca, risk-model
tex: \Sigma_{jk}=\Cov(X_j,X_k)
vi.title: Ma trận hiệp phương sai
en.title: Covariance matrix
vi.short: Bảng hiệp phương sai của mọi cặp biến; đường chéo là phương sai.
en.short: A table of covariances between every pair of variables; the diagonal holds variances.
::: vi
Với $N$ cổ phiếu, $\Sigma$ là ma trận $N\times N$, đối xứng và nửa xác định dương. Rủi ro danh mục với trọng số $w$ là $w^\top\Sigma w$. Đây là trung tâm của tối ưu danh mục và của PCA.

Ước lượng $\Sigma$ cho 3000 cổ phiếu từ vài trăm ngày dữ liệu rất nhiễu (nhiều tham số hơn dữ liệu), nên thực tế dùng mô hình nhân tố hoặc co (shrinkage).
::: en
For $N$ stocks, $\Sigma$ is an $N\times N$ symmetric positive semi-definite matrix. The risk of a portfolio with weights $w$ is $w^\top\Sigma w$. It is central to portfolio optimization and to PCA.

Estimating $\Sigma$ for 3000 stocks from a few hundred days is very noisy (more parameters than data), so practitioners use factor models or shrinkage.

## pearson-correlation
cat: stats
aliases: pearson, pearson r, correlation, correlations, tương quan, hệ số tương quan, tương quan pearson, hệ số pearson, linear correlation, ts_corr, correlation coefficient
related: covariance, spearman-correlation, correlation-vs-causation, information-coefficient, f-pearson
links: Wikipedia|https://en.wikipedia.org/wiki/Pearson_correlation_coefficient ; Wikipedia VI|https://vi.wikipedia.org/wiki/H%E1%BB%87_s%E1%BB%91_t%C6%B0%C6%A1ng_quan
tex: r_{XY}=\frac{\Cov(X,Y)}{\sigma_X\sigma_Y}
vi.title: Hệ số tương quan Pearson
en.title: Pearson correlation coefficient
vi.short: Đo độ mạnh và hướng của quan hệ tuyến tính, luôn nằm trong [−1, 1].
en.short: Measures the strength and direction of a linear relationship, always in [−1, 1].
::: vi
$r=1$: các điểm nằm trên một đường thẳng dốc lên. $r=-1$: đường thẳng dốc xuống. $r\approx 0$: không có quan hệ **tuyến tính** (vẫn có thể có quan hệ cong).

#### Ba điều cần nhớ
1. Nhạy với ngoại lai: một điểm cực đoan có thể tạo ra hoặc xoá tương quan.
2. Chỉ đo tuyến tính: $y=x^2$ trên $[-1,1]$ có $r\approx 0$ dù $y$ hoàn toàn phụ thuộc $x$.
3. Không chứng minh nhân quả.

Trong tài chính, tương quan theo ngày giữa tín hiệu và lợi suất tương lai thường rất nhỏ (0,01–0,05) nhưng vẫn có giá trị khi áp dụng trên hàng nghìn cổ phiếu.
::: en
$r=1$: points lie on an upward line. $r=-1$: a downward line. $r\approx 0$: no **linear** relationship (a curved one may still exist).

#### Three things to remember
1. Sensitive to outliers: one extreme point can create or erase a correlation.
2. Linear only: $y=x^2$ on $[-1,1]$ has $r\approx 0$ although $y$ depends entirely on $x$.
3. It does not prove causation.

In finance, daily correlations between a signal and future returns are tiny (0.01–0.05) yet still valuable when applied across thousands of stocks.

## spearman-correlation
cat: stats
aliases: spearman, spearman rho, rank correlation, tương quan hạng, tương quan spearman, hệ số spearman
related: pearson-correlation, rank-operator, information-coefficient, rank-ic, f-spearman
links: Wikipedia|https://en.wikipedia.org/wiki/Spearman%27s_rank_correlation_coefficient
tex: \rho_S=\Corr\big(\rank(X),\rank(Y)\big)
vi.title: Tương quan hạng Spearman
en.title: Spearman rank correlation
vi.short: Tương quan Pearson tính trên thứ hạng thay vì giá trị; đo quan hệ đơn điệu.
en.short: Pearson correlation computed on ranks instead of values; measures monotonic relationships.
::: vi
Thay mỗi giá trị bằng thứ hạng của nó (1, 2, …, n) rồi tính Pearson. Vì chỉ dùng thứ tự, Spearman:
- bền với ngoại lai (giá trị lớn gấp 100 lần cũng chỉ là “hạng cao nhất”),
- bắt được quan hệ cong nhưng đơn điệu (ví dụ $y=e^x$ cho $\rho_S=1$).

**Rank IC** trên BRAIN và trong Alphalens chính là Spearman giữa alpha và lợi suất tương lai theo lát cắt ngang.
::: en
Replace each value with its rank (1, 2, …, n) and compute Pearson. Because it uses only order, Spearman is:
- robust to outliers (a value 100× larger is still just "the top rank"),
- able to capture curved but monotonic links (e.g. $y=e^x$ gives $\rho_S=1$).

**Rank IC** in BRAIN-style research and in Alphalens is the cross-sectional Spearman correlation between an alpha and future returns.

## kendall-tau
cat: stats
aliases: kendall, kendall tau, tương quan kendall
related: spearman-correlation, pearson-correlation
vi.title: Tương quan Kendall τ
en.title: Kendall's tau
vi.short: Tỷ lệ cặp quan sát “cùng thứ tự” trừ tỷ lệ cặp “ngược thứ tự”.
en.short: The share of concordant pairs minus the share of discordant pairs.
::: vi
Xét mọi cặp $(i,j)$: nếu $x$ và $y$ cùng tăng (hoặc cùng giảm) là cặp thuận, ngược lại là cặp nghịch. Kendall bền vững như Spearman nhưng tính chậm hơn ($O(n^2)$ nếu làm thô). `DataFrame.corr(method="kendall")` trong pandas tính được.
::: en
Look at every pair $(i,j)$: if $x$ and $y$ move the same way it is concordant, otherwise discordant. Kendall is as robust as Spearman but slower ($O(n^2)$ naively). pandas computes it with `DataFrame.corr(method="kendall")`.

## correlation-vs-causation
cat: stats
aliases: causation, nhân quả, quan hệ nhân quả, spurious correlation, tương quan giả
related: pearson-correlation, data-snooping, multiple-testing
vi.title: Tương quan không phải nhân quả
en.title: Correlation is not causation
vi.short: Hai biến cùng biến động có thể do biến thứ ba, do trùng hợp, hoặc do chiều ngược lại.
en.short: Two variables can move together because of a third variable, by chance, or with the arrow reversed.
::: vi
Ví dụ: khối lượng giao dịch và lợi suất tuyệt đối cùng tăng khi có tin tức. Tin tức là nguyên nhân chung, không phải khối lượng gây ra lợi suất.

Với nghiên cứu alpha, câu hỏi thực tế là: quan hệ có **ổn định ngoài mẫu** và có **lý giải kinh tế** không? Một alpha có lý do kinh tế rõ ràng ít có khả năng là tương quan giả do thử quá nhiều biểu thức.
::: en
Example: trading volume and absolute returns both spike on news days. The news is the common cause; volume does not cause returns.

In alpha research the practical questions are: is the relationship **stable out of sample**, and is there an **economic reason** for it? An alpha with a clear economic story is less likely to be a spurious correlation found by trying too many expressions.

## outlier
cat: stats
aliases: outliers, ngoại lai, giá trị ngoại lai, điểm ngoại lai, extreme value
related: winsorization, median, spearman-correlation, z-score
vi.title: Ngoại lai (outlier)
en.title: Outlier
vi.short: Quan sát khác xa phần lớn dữ liệu; có thể là sự kiện thật hoặc lỗi dữ liệu.
en.short: An observation far from the bulk of the data; either a real event or a data error.
::: vi
Dữ liệu tài chính có rất nhiều ngoại lai: tin thâu tóm, chia tách cổ phiếu chưa điều chỉnh, lỗi nhập liệu. Ba cách xử lý chính: **rank** (biến thành thứ hạng), **winsorize/truncate** (cắt ở phân vị), hoặc dùng thống kê bền (trung vị, Spearman).
::: en
Financial data is full of outliers: takeover news, unadjusted splits, data-entry errors. Three main remedies: **rank** the data, **winsorize/truncate** at percentiles, or use robust statistics (median, Spearman).

## z-score
cat: stats
aliases: zscore, z score, standard score, điểm z, chuẩn hoá z, standardization, standardize, chuẩn hoá, ts_zscore
related: mean, standard-deviation, rank-operator, f-zscore
tex: z_i=\frac{x_i-\bar{x}}{s}
vi.title: Điểm z (z-score)
en.title: Z-score
vi.short: Số độ lệch chuẩn mà một giá trị cách trung bình.
en.short: How many standard deviations a value sits from the mean.
::: vi
Sau khi chuẩn hoá z, dữ liệu có trung bình 0 và độ lệch chuẩn 1, nên các biến có đơn vị khác nhau so sánh được với nhau.

- `zscore(x)` trên BRAIN: chuẩn hoá theo lát cắt ngang (giữa các cổ phiếu cùng ngày).
- `ts_zscore(x, d)`: chuẩn hoá theo thời gian, “hôm nay $x$ cao bất thường so với $d$ ngày qua của chính nó không?”

Khác với rank, z-score giữ nguyên khoảng cách nên vẫn nhạy với ngoại lai.
::: en
After z-scoring, data has mean 0 and standard deviation 1, so variables in different units become comparable.

- `zscore(x)` on BRAIN: standardize across stocks on the same day.
- `ts_zscore(x, d)`: standardize over time, "is $x$ unusually high today versus its own last $d$ days?"

Unlike rank, a z-score keeps distances, so it is still sensitive to outliers.

## random-variable
cat: stats
aliases: biến ngẫu nhiên, random variables
related: expectation, variance, normal-distribution
vi.title: Biến ngẫu nhiên
en.title: Random variable
vi.short: Một đại lượng có giá trị phụ thuộc vào kết quả ngẫu nhiên, mô tả bằng phân phối xác suất.
en.short: A quantity whose value depends on a random outcome, described by a probability distribution.
::: vi
Lợi suất ngày mai của một cổ phiếu là biến ngẫu nhiên: ta không biết giá trị, nhưng có thể nói về kỳ vọng, phương sai và phân phối của nó. Alpha là một dự báo về kỳ vọng có điều kiện của biến ngẫu nhiên này.
::: en
Tomorrow's return of a stock is a random variable: its value is unknown, but we can talk about its expectation, variance and distribution. An alpha is a forecast of this variable's conditional expectation.

## expectation
cat: stats
aliases: expected value, kỳ vọng, giá trị kỳ vọng, conditional expectation, kỳ vọng có điều kiện
related: mean, random-variable, variance
tex: \E[X]=\sum_x x\,P(X=x)
vi.title: Kỳ vọng (expected value)
en.title: Expectation
vi.short: Giá trị trung bình dài hạn của một biến ngẫu nhiên.
en.short: The long-run average value of a random variable.
::: vi
Kỳ vọng là trung bình có trọng số theo xác suất. Trung bình mẫu hội tụ về kỳ vọng khi số quan sát tăng (luật số lớn).

Kỳ vọng có điều kiện $\E[r_{t+1}\mid \text{thông tin tại } t]$ là đúng thứ một alpha cố gắng xếp hạng: cổ phiếu nào có lợi suất kỳ vọng ngày mai cao hơn.
::: en
Expectation is the probability-weighted average. The sample mean converges to it as data grows (law of large numbers).

The conditional expectation $\E[r_{t+1}\mid \text{information at } t]$ is exactly what an alpha tries to rank: which stocks have higher expected returns tomorrow.

## normal-distribution
cat: stats
aliases: gaussian, gaussian distribution, phân phối chuẩn, phân phối gauss, bell curve, normal distribution
related: fat-tails, central-limit-theorem, z-score
tex: f(x)=\frac{1}{\sigma\sqrt{2\pi}}e^{-\frac{(x-\mu)^2}{2\sigma^2}}
vi.title: Phân phối chuẩn
en.title: Normal distribution
vi.short: Phân phối hình chuông xác định bởi trung bình μ và độ lệch chuẩn σ.
en.short: The bell-shaped distribution set by its mean μ and standard deviation σ.
::: vi
Khoảng 68% giá trị nằm trong $\mu\pm\sigma$, 95% trong $\mu\pm1{,}96\sigma$, 99,7% trong $\mu\pm3\sigma$. Lợi suất thực tế có **đuôi dày** hơn phân phối chuẩn: những ngày giảm 5σ xảy ra thường hơn nhiều so với lý thuyết.
::: en
About 68% of values lie within $\mu\pm\sigma$, 95% within $\mu\pm1.96\sigma$, 99.7% within $\mu\pm3\sigma$. Real returns have **fatter tails**: 5σ down days happen far more often than the normal model predicts.

## fat-tails
cat: stats
aliases: fat tails, heavy tails, đuôi dày, kurtosis, độ nhọn, excess kurtosis
related: normal-distribution, skewness, volatility
vi.title: Đuôi dày (fat tails) và độ nhọn
en.title: Fat tails and kurtosis
vi.short: Sự kiện cực đoan xảy ra thường hơn phân phối chuẩn dự đoán.
en.short: Extreme events happen more often than the normal distribution predicts.
::: vi
Độ nhọn (kurtosis) của phân phối chuẩn là 3; lợi suất cổ phiếu ngày thường có độ nhọn lớn hơn nhiều. Hệ quả: độ lệch chuẩn đánh giá thấp rủi ro đuôi, Sharpe ratio có thể đẹp nhưng che giấu rủi ro sụt giảm lớn. Deflated Sharpe Ratio có hiệu chỉnh cho độ nhọn và độ lệch.
::: en
A normal distribution has kurtosis 3; daily stock returns usually have much more. Consequences: standard deviation understates tail risk, and a nice Sharpe ratio can hide large drawdowns. The Deflated Sharpe Ratio corrects for kurtosis and skewness.

## skewness
cat: stats
aliases: skew, độ lệch, độ bất đối xứng, ts_skewness
related: fat-tails, normal-distribution
vi.title: Độ lệch (skewness)
en.title: Skewness
vi.short: Đo độ bất đối xứng của phân phối: đuôi dài bên trái (âm) hay bên phải (dương).
en.short: Measures asymmetry: a long left tail (negative) or a long right tail (positive).
::: vi
Chiến lược bán quyền chọn hay chiến lược đảo chiều thường có skew âm: lãi nhỏ đều đặn, thỉnh thoảng lỗ lớn. Khi so sánh hai alpha cùng Sharpe, alpha có skew âm nặng rủi ro hơn.
::: en
Option-selling and many reversal strategies have negative skew: small steady gains, occasional large losses. Between two alphas with the same Sharpe, the one with heavy negative skew is riskier.

## law-of-large-numbers
cat: stats
aliases: luật số lớn, law of large numbers, lln
related: expectation, central-limit-theorem, breadth
vi.title: Luật số lớn
en.title: Law of large numbers
vi.short: Trung bình của nhiều quan sát độc lập hội tụ về kỳ vọng.
en.short: The average of many independent observations converges to the expectation.
::: vi
Đây là lý do một lợi thế nhỏ (IC 0,02) vẫn có giá trị: áp dụng trên hàng nghìn cổ phiếu và hàng trăm ngày, phần may rủi triệt tiêu, phần lợi thế cộng dồn. Điều kiện quan trọng là các “lần đặt cược” phải đủ độc lập.
::: en
This is why a small edge (IC 0.02) is still valuable: across thousands of stocks and hundreds of days, luck averages out and the edge accumulates. The key condition is that the "bets" are independent enough.

## central-limit-theorem
cat: stats
aliases: định lý giới hạn trung tâm, central limit theorem, clt
related: normal-distribution, standard-error, law-of-large-numbers
tex: \frac{\bar{X}_n-\mu}{\sigma/\sqrt{n}}\xrightarrow{d}\mathcal{N}(0,1)
vi.title: Định lý giới hạn trung tâm
en.title: Central limit theorem
vi.short: Trung bình của nhiều biến độc lập có phân phối xấp xỉ chuẩn, dù dữ liệu gốc không chuẩn.
en.short: The mean of many independent variables is approximately normal, even if the data is not.
::: vi
Nhờ định lý này ta tính được sai số chuẩn $\sigma/\sqrt{n}$ và khoảng tin cậy cho trung bình lợi suất, IC trung bình hay Sharpe. Lưu ý: lợi suất tài chính có tự tương quan và đuôi dày nên hội tụ chậm hơn.
::: en
This theorem gives us the standard error $\sigma/\sqrt{n}$ and confidence intervals for mean returns, mean IC or Sharpe. Caveat: financial returns are autocorrelated and fat-tailed, so convergence is slower.

## estimator
cat: stats
aliases: ước lượng, bộ ước lượng, estimate, estimation, unbiased, không chệch
related: standard-error, mean, variance
vi.title: Ước lượng (estimator)
en.title: Estimator
vi.short: Quy tắc tính một đại lượng chưa biết của tổng thể từ dữ liệu mẫu.
en.short: A rule that computes an unknown population quantity from sample data.
::: vi
$\bar{x}$ ước lượng $\mu$, $s^2$ ước lượng $\sigma^2$, $\hat\beta$ của OLS ước lượng $\beta$. Ký hiệu mũ $\hat{\ }$ nghĩa là “ước lượng từ dữ liệu”. Một ước lượng tốt vừa ít chệch vừa ít phương sai; hai mục tiêu này thường đánh đổi nhau.
::: en
$\bar{x}$ estimates $\mu$, $s^2$ estimates $\sigma^2$, the OLS $\hat\beta$ estimates $\beta$. A hat $\hat{\ }$ means "estimated from data". A good estimator has low bias and low variance; the two usually trade off.

## sample-population
cat: stats
aliases: in-sample, trong mẫu, tổng thể, sample vs population
related: estimator, out-of-sample
vi.title: Mẫu và tổng thể
en.title: Sample vs population
vi.short: Tổng thể là toàn bộ quá trình sinh dữ liệu; mẫu là phần ta quan sát được.
en.short: The population is the whole data-generating process; the sample is what we observe.
::: vi
Lịch sử giá là một mẫu từ một quá trình mà ta không biết và có thể thay đổi theo thời gian. Mọi con số tính trên backtest (Sharpe, IC) chỉ là ước lượng, có sai số.
::: en
Price history is one sample from an unknown process that may change over time. Every backtest number (Sharpe, IC) is an estimate with error.

## standard-error
cat: stats
aliases: sai số chuẩn, standard error, se
related: standard-deviation, central-limit-theorem, t-statistic, confidence-interval, f-standard-error
tex: \mathrm{SE}(\bar{x})=\frac{s}{\sqrt{n}}
vi.title: Sai số chuẩn
en.title: Standard error
vi.short: Độ lệch chuẩn của một ước lượng; cho biết con số tính từ mẫu dao động bao nhiêu.
en.short: The standard deviation of an estimate; how much a sample statistic would wobble.
::: vi
Ví dụ: IC trung bình 0,02 với độ lệch chuẩn IC ngày 0,10 trên 250 ngày có sai số chuẩn $0{,}10/\sqrt{250}\approx0{,}0063$, tức IC trung bình cách 0 khoảng 3,2 sai số chuẩn.
::: en
Example: a mean IC of 0.02 with daily IC standard deviation 0.10 over 250 days has standard error $0.10/\sqrt{250}\approx0.0063$, so the mean IC sits about 3.2 standard errors from zero.

## confidence-interval
cat: stats
aliases: khoảng tin cậy, confidence interval, ci
related: standard-error, hypothesis-test
tex: \bar{x}\pm1.96\,\frac{s}{\sqrt{n}}
vi.title: Khoảng tin cậy
en.title: Confidence interval
vi.short: Khoảng giá trị được xây sao cho, nếu lặp lại nhiều lần, nó chứa giá trị thật với xác suất đã chọn.
en.short: A range built so that, over repeated samples, it contains the true value with the chosen probability.
::: vi
Khoảng tin cậy 95% cho trung bình là $\bar{x}\pm1{,}96\,\mathrm{SE}$. Nếu khoảng tin cậy của Sharpe một alpha là $[-0{,}2;\ 2{,}6]$ thì ta chưa biết được alpha có thật sự tốt hay không.
::: en
A 95% interval for a mean is $\bar{x}\pm1.96\,\mathrm{SE}$. If an alpha's Sharpe interval is $[-0.2,\ 2.6]$, we cannot yet tell whether it is any good.

## hypothesis-test
cat: stats
aliases: kiểm định giả thuyết, hypothesis testing, null hypothesis, giả thuyết không, h0, kiểm định
related: p-value, t-statistic, multiple-testing
vi.title: Kiểm định giả thuyết
en.title: Hypothesis test
vi.short: Quy trình kiểm tra xem dữ liệu có đủ bằng chứng bác bỏ giả thuyết “không có hiệu ứng” hay không.
en.short: A procedure to check whether data gives enough evidence to reject a "no effect" hypothesis.
::: vi
Giả thuyết không $H_0$: “IC trung bình bằng 0”. Tính thống kê kiểm định (ví dụ $t$), so với phân phối dưới $H_0$, ra p-value. Bác bỏ $H_0$ không có nghĩa alpha chắc chắn tốt, chỉ là dữ liệu khó giải thích bằng may rủi.
::: en
Null hypothesis $H_0$: "the mean IC is 0". Compute a test statistic (e.g. $t$), compare it with its distribution under $H_0$, get a p-value. Rejecting $H_0$ does not prove the alpha is good; it says luck alone explains the data poorly.

## p-value
cat: stats
aliases: p value, giá trị p, p-values
related: hypothesis-test, multiple-testing, t-statistic
vi.title: Giá trị p (p-value)
en.title: p-value
vi.short: Xác suất thấy kết quả cực đoan như vậy hoặc hơn nếu giả thuyết không là đúng.
en.short: The probability of a result at least this extreme if the null hypothesis were true.
::: vi
p-value **không phải** xác suất giả thuyết đúng. Khi thử 1000 alpha ngẫu nhiên, khoảng 50 alpha sẽ có p < 0,05 chỉ do may rủi, vì vậy cần hiệu chỉnh kiểm định bội.
::: en
A p-value is **not** the probability that the hypothesis is true. Test 1000 random alphas and about 50 will have p < 0.05 by luck alone, hence the need for multiple-testing corrections.

## t-statistic
cat: stats
aliases: t-stat, t stat, thống kê t, t statistic, t-test
related: standard-error, hypothesis-test, sharpe-ratio, f-t-stat
tex: t=\frac{\bar{x}-\mu_0}{s/\sqrt{n}}
vi.title: Thống kê t
en.title: t-statistic
vi.short: Ước lượng chia cho sai số chuẩn của nó: cách 0 bao nhiêu “đơn vị nhiễu”.
en.short: An estimate divided by its standard error: how many "noise units" it is from zero.
::: vi
Với lợi suất ngày độc lập, $t\approx \mathrm{SR}_{\text{năm}}\sqrt{\text{số năm}}$. Sharpe 1,0 trong 2 năm cho $t\approx1{,}4$: chưa đủ thuyết phục. Harvey và cộng sự đề xuất ngưỡng $t>3$ cho phát hiện nhân tố mới vì nhiều nhà nghiên cứu cùng thử.
::: en
With independent daily returns, $t\approx \mathrm{SR}_{\text{annual}}\sqrt{\text{years}}$. A Sharpe of 1.0 over 2 years gives $t\approx1.4$: not convincing. Harvey and co-authors argue for $t>3$ for new factor claims because so many researchers search.

## multiple-testing
cat: stats
aliases: kiểm định bội, multiple testing, multiple comparisons, selection bias, thiên lệch chọn lọc, p-hacking
related: p-value, data-snooping, deflated-sharpe-ratio, pbo
vi.title: Kiểm định bội (multiple testing)
en.title: Multiple testing
vi.short: Thử càng nhiều giả thuyết, càng dễ “tìm thấy” kết quả đẹp chỉ do may rủi.
en.short: The more hypotheses you test, the easier it is to "find" a good result by luck.
::: vi
Đây là rủi ro số một khi tạo alpha hàng loạt trên BRAIN. Nếu thử 200 biến thể và chọn cái có Sharpe cao nhất, Sharpe đó bị thổi phồng. Cách phòng: có giả thuyết trước khi thử, đếm số lần thử, giữ dữ liệu ngoài mẫu, và dùng các chỉ số như Deflated Sharpe Ratio.
::: en
This is the top risk when generating alphas at scale on BRAIN. Try 200 variants and keep the best Sharpe, and that Sharpe is inflated. Defences: form a hypothesis before testing, count your trials, keep out-of-sample data, and use measures like the Deflated Sharpe Ratio.
