# Evaluation & portfolio glossary

## sharpe-ratio
cat: eval
aliases: sharpe, sharpe ratio, hệ số sharpe, tỷ số sharpe, chỉ số sharpe
related: information-ratio, annualization, t-statistic, f-sharpe
links: Wikipedia|https://en.wikipedia.org/wiki/Sharpe_ratio
tex: \mathrm{SR}=\sqrt{252}\,\frac{\bar{r}}{\sigma_r}
vi.title: Sharpe ratio
en.title: Sharpe ratio
vi.short: Lợi suất trung bình chia độ biến động, quy đổi năm; lợi suất trên mỗi đơn vị rủi ro.
en.short: Average return over volatility, annualized; return per unit of risk.
::: vi
Ghi chú cộng đồng về BRAIN: “Sharpe = Avg. Annualized Returns / Annualized Std. Dev. of Returns”. Bài 101 Formulaic Alphas định nghĩa Sharpe năm là $\sqrt{252}$ nhân PnL ngày trung bình chia volatility ngày của danh mục.

Sharpe 1,25 trong 5 năm tương ứng $t\approx 2{,}8$: có ý nghĩa, nhưng nếu đó là alpha tốt nhất trong 100 lần thử thì cần hiệu chỉnh (Deflated Sharpe).
::: en
Community notes on BRAIN: "Sharpe = Avg. Annualized Returns / Annualized Std. Dev. of Returns". 101 Formulaic Alphas defines the annualized Sharpe as $\sqrt{252}$ times average daily PnL over the book's daily volatility.

A Sharpe of 1.25 over 5 years gives $t\approx 2.8$: significant, but if it is the best of 100 tries it needs correcting (Deflated Sharpe).

## information-ratio
cat: eval
aliases: information ratio, ir, tỷ số thông tin, active return
related: sharpe-ratio, fundamental-law, information-coefficient
tex: \IR=\frac{\E[r_p-r_b]}{\sigma(r_p-r_b)}
vi.title: Information ratio (IR)
en.title: Information ratio (IR)
vi.short: Lợi suất vượt chuẩn so sánh chia độ biến động của phần vượt đó.
en.short: Return above a benchmark divided by the volatility of that excess.
::: vi
Với danh mục long–short trung tính thị trường, chuẩn so sánh bằng 0 nên IR trùng với Sharpe. Bài đọc của CFA Institute gọi information ratio là “the best criterion for evaluating active investors”.
::: en
For a market-neutral long–short book the benchmark is zero, so IR equals Sharpe. The CFA Institute reading calls the information ratio "the best criterion for evaluating active investors".

## information-coefficient
cat: eval
aliases: information coefficient, ic, hệ số thông tin, mean ic, ic trung bình, pearson ic
related: rank-ic, icir, fundamental-law, spearman-correlation, f-ic
links: Wikipedia|https://en.wikipedia.org/wiki/Information_coefficient ; alphalens-reloaded|https://github.com/stefan-jansen/alphalens-reloaded
tex: \IC_t=\Corr_i\big(\alpha_{i,t},\,r_{i,t+1}\big)
vi.title: Information Coefficient (IC)
en.title: Information Coefficient (IC)
vi.short: Tương quan theo lát cắt ngang giữa dự báo hôm nay và lợi suất kỳ tới.
en.short: The cross-sectional correlation between today's forecast and next-period returns.
::: vi
Wikipedia: IC “ranges from -1 to 1”, đo kỹ năng dự báo. IC trung bình 0,02–0,05 theo ngày đã là tốt cho alpha cổ phiếu. Quan trọng không kém là IC **ổn định**: IC trung bình 0,03 với độ lệch chuẩn 0,05 tốt hơn IC 0,05 với độ lệch chuẩn 0,30.
::: en
Wikipedia: the IC "ranges from -1 to 1" and measures forecasting skill. A daily mean IC of 0.02–0.05 is already good for an equity alpha. Stability matters as much: mean 0.03 with standard deviation 0.05 beats mean 0.05 with standard deviation 0.30.

## rank-ic
cat: eval
aliases: rank ic, rankic, spearman ic
related: information-coefficient, spearman-correlation
vi.title: Rank IC
en.title: Rank IC
vi.short: IC tính bằng tương quan Spearman thay vì Pearson; bền với ngoại lai.
en.short: IC computed with Spearman instead of Pearson correlation; robust to outliers.
::: vi
Vì lợi suất cổ phiếu đuôi dày, một vài cổ phiếu nhảy 30% có thể chi phối Pearson IC. Rank IC chỉ hỏi “alpha có xếp thứ tự cổ phiếu đúng không”, phù hợp với cách BRAIN dùng `rank()`.
::: en
Because returns are fat-tailed, a few 30% jumps can dominate the Pearson IC. Rank IC only asks "does the alpha order stocks correctly", matching how BRAIN uses `rank()`.

## icir
cat: eval
aliases: ic ir, ic information ratio, ic stability, độ ổn định ic
related: information-coefficient, information-ratio
tex: \mathrm{ICIR}=\frac{\overline{\IC}}{\sigma(\IC)}
vi.title: ICIR
en.title: ICIR
vi.short: IC trung bình chia độ lệch chuẩn của IC theo ngày; đo độ ổn định của dự báo.
en.short: Mean IC divided by the standard deviation of daily IC; measures forecast stability.
::: vi
ICIR nhân $\sqrt{252}$ gần với Sharpe năm của danh mục theo alpha (khi danh mục tỷ lệ với alpha và bỏ qua chi phí). Nó cũng là thống kê t của IC trung bình chia $\sqrt{n}$.
::: en
ICIR times $\sqrt{252}$ approximates the annual Sharpe of a book proportional to the alpha (ignoring costs). It is also the mean-IC t-statistic divided by $\sqrt{n}$.

## ic-decay
cat: eval
aliases: ic decay, alpha decay, signal decay, suy giảm tín hiệu
related: information-coefficient, turnover
vi.title: Suy giảm IC theo chân trời (IC decay)
en.title: IC decay
vi.short: IC thay đổi thế nào khi dự báo lợi suất 1, 2, 5, 10 ngày sau.
en.short: How the IC changes when predicting returns 1, 2, 5, 10 days ahead.
::: vi
Tín hiệu đảo chiều ngắn hạn có IC cao ở ngày 1 rồi tắt nhanh, cần giao dịch nhiều. Tín hiệu giá trị có IC nhỏ nhưng kéo dài, turnover thấp. Đường IC decay giúp chọn decay và chân trời nắm giữ.
::: en
Short-term reversal has a high day-1 IC that fades fast and needs heavy trading. Value has a small but persistent IC and low turnover. The IC decay curve guides decay and holding horizon.

## turnover
cat: eval
aliases: turnover, vòng quay, vòng quay danh mục, portfolio turnover, tỷ lệ giao dịch
related: transaction-cost, decay, margin, f-turnover
tex: \mathrm{TO}_t=\frac{\sum_i|w_{i,t}-w_{i,t-1}|}{\sum_i|w_{i,t}|}
vi.title: Turnover
en.title: Turnover
vi.short: Tỷ lệ danh mục được mua bán lại mỗi ngày.
en.short: The share of the book traded each day.
::: vi
Ghi chú cộng đồng: “Turnover = Value Traded / Value Held”. Turnover cao nghĩa là phí cao. Theo các nguồn cộng đồng, alpha nộp lên BRAIN cần turnover nằm trong một khoảng (thường nêu 1%–70%); hãy kiểm tra ngưỡng thật trong BRAIN.
::: en
Community notes: "Turnover = Value Traded / Value Held". High turnover means high costs. Community sources say submitted alphas need turnover within a band (often quoted as 1%–70%); check the real thresholds in BRAIN.

## drawdown
cat: eval
aliases: max drawdown, maximum drawdown, sụt giảm, mức sụt giảm tối đa, mdd, drawdowns
related: pnl, sharpe-ratio
tex: \mathrm{DD}_t=\max_{s\le t}\mathrm{PnL}_s-\mathrm{PnL}_t
vi.title: Drawdown (mức sụt giảm)
en.title: Drawdown
vi.short: Mức giảm từ đỉnh PnL cao nhất trước đó xuống giá trị hiện tại.
en.short: The fall from the previous PnL peak to the current value.
::: vi
Ghi chú cộng đồng: “Largest reduction in PnL during a given period, as a percentage”. Hai alpha cùng Sharpe, alpha có drawdown dài và sâu khó giữ hơn trong thực tế.
::: en
Community notes: "Largest reduction in PnL during a given period, as a percentage". Between two alphas with the same Sharpe, the one with long deep drawdowns is harder to live with.

## margin
cat: eval
aliases: margin, profit per dollar traded, lãi trên mỗi đô la giao dịch, cents per share, bps per trade
related: turnover, transaction-cost
vi.title: Margin (lãi trên mỗi đồng giao dịch)
en.title: Margin
vi.short: PnL chia tổng giá trị giao dịch; alpha có margin thấp dễ bị phí ăn mất.
en.short: PnL divided by total dollars traded; low-margin alphas get eaten by costs.
::: vi
Ghi chú cộng đồng: “PnL divided by total dollars traded in a given time period”. Nếu margin là 3 bps mà phí giao dịch thực tế 5 bps, alpha lỗ sau phí dù Sharpe mô phỏng đẹp.
::: en
Community notes: "PnL divided by total dollars traded in a given time period". If margin is 3 bps and real costs are 5 bps, the alpha loses after costs despite a nice simulated Sharpe.

## fitness
cat: eval
aliases: fitness score, độ phù hợp, brain fitness
related: sharpe-ratio, turnover, brain-returns, f-fitness
tex: \mathrm{Fitness}=\mathrm{Sharpe}\cdot\sqrt{\frac{|\mathrm{Returns}|}{\max(\mathrm{Turnover},\,0.125)}}
vi.title: Fitness (BRAIN)
en.title: Fitness (BRAIN)
vi.short: Chỉ số tổng hợp của BRAIN kết hợp Sharpe, lợi suất và turnover.
en.short: BRAIN's combined score of Sharpe, returns and turnover.
::: vi
Công thức trên được nhiều nguồn cộng đồng nêu giống nhau; bài Quantt ghi rõ là “illustrative”. Ý nghĩa: thưởng Sharpe cao, lợi suất đủ lớn, phạt turnover cao, không thưởng thêm khi turnover dưới 12,5%. Ngưỡng nộp thường được nêu là Fitness > 1,0 cho delay-1. Kiểm tra trong BRAIN Learn.
::: en
Several community sources give this same formula; the Quantt review labels it "illustrative". It rewards high Sharpe and sizeable returns, penalizes high turnover, and gives nothing extra below 12.5% turnover. A Fitness > 1.0 bar is commonly quoted for delay-1. Verify in BRAIN Learn.

## brain-returns
cat: eval
aliases: brain returns, annualized returns, lợi suất năm, annual return
related: fitness, sharpe-ratio
vi.title: Returns (chỉ số của BRAIN)
en.title: Returns (BRAIN metric)
vi.short: Lợi suất năm trung bình tính trên một nửa quy mô sổ (booksize).
en.short: Average annualized return measured against half the book size.
::: vi
Ghi chú cộng đồng: “Annualized average gain or loss as a fraction of the invested amount. Invested amount is equal to half the book size”. Một nửa vì danh mục long–short dùng nửa vốn cho phía long và nửa cho phía short.
::: en
Community notes: "Annualized average gain or loss as a fraction of the invested amount. Invested amount is equal to half the book size". Half, because a long–short book puts half on each side.

## fundamental-law
cat: eval
aliases: fundamental law, fundamental law of active management, định luật cơ bản, grinold
related: breadth, information-coefficient, information-ratio, f-fundamental-law
links: CFA Institute reading|https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/analysis-active-portfolio-management ; CFI summary|https://corporatefinanceinstitute.com/resources/capital-markets/fundamental-law-of-active-management/
tex: \IR\approx\IC\cdot\sqrt{\mathrm{BR}}
vi.title: Định luật cơ bản của quản lý chủ động
en.title: Fundamental Law of Active Management
vi.short: Hiệu quả đầu tư ≈ kỹ năng mỗi lần dự báo × căn số lần dự báo độc lập.
en.short: Performance ≈ skill per forecast × the square root of independent forecasts.
::: vi
Grinold (1989) đưa ra, Clarke, de Silva và Thorley (2002) mở rộng với hệ số chuyển giao. Thông điệp cho BRAIN: IC nhỏ vẫn có giá trị nếu áp dụng trên rất nhiều cổ phiếu và ngày, miễn các lần đặt cược đủ độc lập. Xem lab IC ở bài 8.2.
::: en
Introduced by Grinold (1989), extended by Clarke, de Silva and Thorley (2002) with the transfer coefficient. The lesson for BRAIN: a small IC is valuable when applied across many stocks and days, as long as the bets are independent enough. See the IC lab in lesson 8.2.

## breadth
cat: eval
aliases: breadth, độ rộng, số lần đặt cược, number of bets, independent bets
related: fundamental-law, law-of-large-numbers
vi.title: Breadth (độ rộng)
en.title: Breadth
vi.short: Số dự báo độc lập mỗi năm.
en.short: The number of independent forecasts per year.
::: vi
3000 cổ phiếu × 252 ngày không có nghĩa breadth là 756.000: cổ phiếu cùng ngành tương quan, tín hiệu hôm nay giống hôm qua. Bài đọc CFA nêu khó khăn khi định nghĩa breadth là “the number of independent decisions”.
::: en
3000 stocks × 252 days does not mean a breadth of 756,000: industry peers are correlated and today's signal resembles yesterday's. The CFA reading notes the difficulty of defining breadth as "the number of independent decisions".

## quantile-analysis
cat: eval
aliases: quantile analysis, quintile, decile, phân tích theo nhóm phân vị, quintile returns, nhóm ngũ phân vị
related: percentile, information-coefficient
vi.title: Phân tích theo nhóm phân vị
en.title: Quantile analysis
vi.short: Chia cổ phiếu thành 5 hoặc 10 nhóm theo alpha rồi so lợi suất tương lai từng nhóm.
en.short: Split stocks into 5 or 10 groups by alpha and compare each group's future return.
::: vi
Alpha tốt có lợi suất tăng **đơn điệu** từ nhóm 1 đến nhóm 5. Nếu chỉ nhóm cực đoan có lợi suất khác biệt, alpha phụ thuộc vào vài cổ phiếu ngoại lai. Alphalens vẽ sẵn biểu đồ này.
::: en
A good alpha shows **monotonic** returns from quantile 1 to 5. If only the extreme bucket differs, the alpha relies on a few outliers. Alphalens draws this chart for you.

## backtest
cat: eval
aliases: backtest, backtesting, kiểm định lịch sử, backtests
related: out-of-sample, pbo, look-ahead-bias
vi.title: Backtest
en.title: Backtest
vi.short: Mô phỏng chiến lược trên dữ liệu lịch sử như thể giao dịch thật.
en.short: Simulating a strategy on historical data as if trading it.
::: vi
Backtest chỉ đáng tin khi: không nhìn trước tương lai, vũ trụ đúng theo thời điểm, có phí giao dịch, và số lần thử được ghi lại. Mô phỏng trên BRAIN là một backtest được chuẩn hoá.
::: en
A backtest is only credible with no look-ahead, a point-in-time universe, trading costs, and a record of how many variants were tried. A BRAIN simulation is a standardized backtest.

## out-of-sample
cat: eval
aliases: out of sample, oos, ngoài mẫu, dữ liệu ngoài mẫu, holdout period
related: train-test-split, backtest, generalization
vi.title: Ngoài mẫu (out-of-sample)
en.title: Out-of-sample
vi.short: Dữ liệu không dùng khi xây dựng alpha, dành để kiểm tra trung thực.
en.short: Data not used while building the alpha, kept for an honest test.
::: vi
Thể lệ IQC ghi alpha được tính điểm nếu “qualify for out-of-sample testing”. Một alpha tốt trong mẫu nhưng tệ ngoài mẫu gần như chắc chắn là overfit.
::: en
The IQC rules say alphas are scored if they "qualify for out-of-sample testing". An alpha that is great in sample but poor out of sample is almost surely overfit.

## deflated-sharpe-ratio
cat: eval
aliases: deflated sharpe, deflated sharpe ratio, dsr, probabilistic sharpe ratio, psr
related: multiple-testing, sharpe-ratio, pbo
links: Bailey & López de Prado (PDF)|https://www.davidhbailey.com/dhbpapers/deflated-sharpe.pdf
vi.title: Deflated Sharpe Ratio (DSR)
en.title: Deflated Sharpe Ratio (DSR)
vi.short: Sharpe được hiệu chỉnh cho số lần thử (thiên lệch chọn lọc) và phân phối không chuẩn.
en.short: Sharpe adjusted for the number of trials (selection bias) and non-normal returns.
::: vi
Bailey và López de Prado (2014): DSR “corrects for two leading sources of performance inflation: Selection bias under multiple testing and non-Normally distributed returns”. Càng thử nhiều biến thể, Sharpe cần đạt càng cao mới được coi là có thật.
::: en
Bailey and López de Prado (2014): the DSR "corrects for two leading sources of performance inflation: Selection bias under multiple testing and non-Normally distributed returns". The more variants you try, the higher the Sharpe must be to count as real.

## pbo
cat: eval
aliases: probability of backtest overfitting, backtest overfitting, cscv
related: overfitting, deflated-sharpe-ratio, multiple-testing
links: Bailey, Borwein, López de Prado, Zhu (PDF)|https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf
vi.title: Xác suất overfit backtest (PBO)
en.title: Probability of Backtest Overfitting (PBO)
vi.short: Ước lượng xác suất cấu hình tốt nhất trong mẫu lại kém hơn trung vị ngoài mẫu.
en.short: Estimates how likely the best in-sample configuration underperforms the median out of sample.
::: vi
Phương pháp CSCV chia dữ liệu thành nhiều khối, lặp lại việc chọn cấu hình tốt nhất trên một nửa và kiểm tra trên nửa kia. PBO cao nghĩa là quy trình chọn alpha của bạn chủ yếu chọn ra may rủi.
::: en
The CSCV method splits data into blocks, repeatedly picks the best configuration on one half and tests it on the other. A high PBO means your selection process mostly selects luck.

## purged-cv
cat: eval
aliases: purged cross-validation, purged k-fold, purging, combinatorial purged cross-validation, cpcv
related: cross-validation, embargo, data-leakage
vi.title: Purged cross-validation
en.title: Purged cross-validation
vi.short: Kiểm định chéo loại bỏ các mẫu huấn luyện có nhãn chồng lấn thời gian với tập kiểm tra.
en.short: Cross-validation that drops training samples whose labels overlap the test period.
::: vi
Nếu nhãn là lợi suất 5 ngày, mẫu ngày $t$ dùng thông tin đến $t+5$. Mẫu huấn luyện sát trước tập kiểm tra vì thế “biết” một phần tập kiểm tra. Purging xoá chúng; embargo xoá thêm một khoảng sau tập kiểm tra. Do López de Prado phổ biến.
::: en
If labels are 5-day returns, a day-$t$ sample uses information up to $t+5$. Training samples just before the test fold therefore "know" part of it. Purging removes them; an embargo removes a gap after the test fold too. Popularized by López de Prado.

## embargo
cat: eval
aliases: embargo period, khoảng cấm
related: purged-cv, cross-validation
vi.title: Embargo
en.title: Embargo
vi.short: Khoảng thời gian bỏ trống giữa tập kiểm tra và dữ liệu huấn luyện phía sau nó.
en.short: A gap left between the test fold and the training data after it.
::: vi
Chống rò rỉ do tự tương quan: dữ liệu ngay sau tập kiểm tra vẫn còn “dư âm” của nó. `TimeSeriesSplit(gap=...)` trong scikit-learn tạo khoảng trống tương tự.
::: en
Guards against leakage through autocorrelation: data right after the test fold still carries its echo. scikit-learn's `TimeSeriesSplit(gap=...)` creates a similar gap.

## walk-forward
cat: eval
aliases: walk forward, walk-forward validation, rolling validation, kiểm định cuốn chiếu, expanding window
related: cross-validation, out-of-sample
vi.title: Walk-forward
en.title: Walk-forward validation
vi.short: Huấn luyện trên quá khứ, kiểm tra trên giai đoạn kế tiếp, rồi cuốn dần về phía trước.
en.short: Train on the past, test on the next period, then roll forward.
::: vi
Gần với cách alpha được dùng thật nhất. Cửa sổ huấn luyện có thể mở rộng (expanding) hoặc trượt cố định (rolling). Nhược điểm: mỗi giai đoạn kiểm tra ngắn nên kết quả nhiễu.
::: en
Closest to how alphas are really used. The training window can expand or roll at fixed length. Drawback: each test period is short, so results are noisy.

## alpha-correlation
cat: eval
aliases: alpha correlation, correlation between alphas, tương quan giữa các alpha, pnl correlation
related: self-correlation, portfolio-construction, super-alpha
vi.title: Tương quan giữa các alpha
en.title: Correlation between alphas
vi.short: Tương quan giữa chuỗi PnL ngày của hai alpha.
en.short: The correlation of two alphas' daily PnL series.
::: vi
101 Formulaic Alphas báo cáo tương quan cặp trung bình của 101 alpha là 15,9%. Alpha tương quan thấp là thứ có giá trị nhất khi xây danh mục, vì chúng đa dạng hoá cho nhau.
::: en
101 Formulaic Alphas reports an average pairwise correlation of 15.9% across its 101 alphas. Weakly correlated alphas are the most valuable for portfolios because they diversify each other.

## portfolio-construction
cat: eval
aliases: portfolio construction, xây dựng danh mục, alpha combination, kết hợp alpha, combining alphas
related: mean-variance, risk-model, alpha-correlation, f-portfolio-variance
vi.title: Xây dựng danh mục
en.title: Portfolio construction
vi.short: Biến một hoặc nhiều alpha thành vị thế thực tế dưới ràng buộc rủi ro và chi phí.
en.short: Turning one or more alphas into real positions under risk and cost constraints.
::: vi
Các bước: chuẩn hoá alpha, kết hợp (trung bình, hồi quy, tối ưu), trung hoà rủi ro, giới hạn trọng số và turnover. Với $N$ alpha độc lập cùng Sharpe $S$, Sharpe của trung bình cộng xấp xỉ $S\sqrt{N}$.
::: en
Steps: normalize alphas, combine them (average, regression, optimization), neutralize risks, cap weights and turnover. With $N$ independent alphas each of Sharpe $S$, the equal-weight average has Sharpe of about $S\sqrt{N}$.

## mean-variance
cat: eval
aliases: mean variance, markowitz, tối ưu trung bình phương sai, mean-variance optimization, efficient frontier
related: portfolio-construction, covariance-matrix
tex: \max_w\ w^\top\mu-\frac{\gamma}{2}w^\top\Sigma w
vi.title: Tối ưu trung bình–phương sai (Markowitz)
en.title: Mean–variance optimization (Markowitz)
vi.short: Chọn trọng số tối đa lợi suất kỳ vọng trừ một hệ số nhân rủi ro.
en.short: Choose weights maximizing expected return minus a multiple of risk.
::: vi
Nghiệm không ràng buộc $w^*=\frac{1}{\gamma}\Sigma^{-1}\mu$. Rất nhạy với sai số ước lượng của $\mu$ và $\Sigma$, nên thực tế thêm co (shrinkage), ràng buộc và giới hạn trọng số.
::: en
Unconstrained solution $w^*=\frac{1}{\gamma}\Sigma^{-1}\mu$. Very sensitive to estimation error in $\mu$ and $\Sigma$, so practitioners add shrinkage, constraints and weight caps.

## risk-model
cat: eval
aliases: risk model, mô hình rủi ro, barra, factor risk model
related: factor-model, covariance-matrix, neutralization
vi.title: Mô hình rủi ro
en.title: Risk model
vi.short: Mô hình ước lượng ma trận hiệp phương sai qua nhân tố, dùng để đo và kiểm soát rủi ro.
en.short: A factor-based estimate of the covariance matrix, used to measure and control risk.
::: vi
$\Sigma=B F B^\top+D$: $B$ là phơi nhiễm nhân tố, $F$ hiệp phương sai nhân tố, $D$ rủi ro riêng. Trung hoà theo ngành trên BRAIN là một dạng kiểm soát rủi ro đơn giản theo mô hình này.
::: en
$\Sigma=B F B^\top+D$: $B$ holds factor exposures, $F$ the factor covariance, $D$ specific risk. Industry neutralization on BRAIN is a simple form of risk control under this model.

## pca
cat: eval
aliases: principal component analysis, phân tích thành phần chính, principal components, thành phần chính, statistical factors
related: eigenvalue, covariance-matrix, factor-model
tex: \Sigma=V\Lambda V^\top
vi.title: PCA (phân tích thành phần chính)
en.title: PCA (principal component analysis)
vi.short: Tìm các hướng giải thích nhiều phương sai nhất trong dữ liệu; vector riêng của ma trận hiệp phương sai.
en.short: Finds the directions explaining the most variance; the eigenvectors of the covariance matrix.
::: vi
Trên lợi suất cổ phiếu, thành phần thứ nhất thường là thị trường, các thành phần tiếp theo gần với ngành và phong cách. Lợi suất sau khi loại bỏ vài thành phần đầu là phần dư dùng cho chiến lược stat-arb.
::: en
On stock returns the first component is usually the market and the next ones resemble industries and styles. Returns after removing the top components are residuals used in stat-arb.

## residual-return
cat: eval
aliases: residual return, residual returns, lợi suất phần dư, specific return, idiosyncratic return, lợi suất riêng, residual, residuals, phần dư
related: factor-model, pca, linear-regression
vi.title: Lợi suất phần dư
en.title: Residual return
vi.short: Phần lợi suất còn lại sau khi trừ ảnh hưởng của các nhân tố chung.
en.short: The return left after removing the effect of common factors.
::: vi
Dự báo phần dư khó hơn nhưng có giá trị hơn: nó không chỉ là đặt cược vào thị trường hay ngành. Trung hoà alpha theo nhóm là một cách để alpha tập trung vào phần này.
::: en
Forecasting residuals is harder but more valuable: it is not just a bet on the market or an industry. Group-neutralizing an alpha focuses it on this part.
