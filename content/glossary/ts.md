# Time series glossary

## simple-return
cat: ts
aliases: simple return, returns, return, lợi suất, lợi suất đơn, tỷ suất sinh lời, arithmetic return, daily return, lợi suất ngày
related: log-return, annualization, forward-return
tex: R_t=\frac{P_t}{P_{t-1}}-1
vi.title: Lợi suất đơn (simple return)
en.title: Simple return
vi.short: Phần trăm thay đổi giá: giá hôm nay chia giá hôm qua trừ 1.
en.short: The percentage price change: today's price over yesterday's, minus 1.
::: vi
Lợi suất đơn **cộng được theo cổ phiếu** (lợi suất danh mục = tổng trọng số × lợi suất từng cổ phiếu) nhưng **không cộng được theo thời gian** (+10% rồi −10% không về 0 mà còn −1%). Trường `returns` trên BRAIN là lợi suất ngày từ đóng cửa đến đóng cửa.
::: en
Simple returns **add across stocks** (portfolio return = sum of weight × return) but **do not add over time** (+10% then −10% leaves −1%, not 0). BRAIN's `returns` field is the daily close-to-close return.

## log-return
cat: ts
aliases: log return, log returns, lợi suất log, continuously compounded return, ln return
related: simple-return, f-log-return
tex: r_t=\ln\frac{P_t}{P_{t-1}}
vi.title: Lợi suất log
en.title: Log return
vi.short: Logarit tỷ số giá; cộng được theo thời gian.
en.short: The log of the price ratio; adds up over time.
::: vi
Lợi suất log $n$ ngày bằng tổng $n$ lợi suất log ngày, rất tiện cho tính toán chuỗi thời gian. $r=\ln(1+R)\approx R$ khi biến động nhỏ.
::: en
An $n$-day log return is the sum of the daily log returns, which is convenient for time-series work. $r=\ln(1+R)\approx R$ for small moves.

## annualization
cat: ts
aliases: annualize, annualized, annualised, quy đổi năm, quy đổi theo năm, sqrt 252, 252
related: sharpe-ratio, volatility, f-annualization
tex: \sigma_{\text{yr}}=\sqrt{252}\,\sigma_{\text{day}}
vi.title: Quy đổi theo năm (annualization)
en.title: Annualization
vi.short: Đổi số liệu ngày sang năm: trung bình × 252, độ lệch chuẩn × √252.
en.short: Converting daily numbers to annual: mean × 252, standard deviation × √252.
::: vi
Quy tắc căn bậc hai đúng khi lợi suất ngày độc lập. Nếu lợi suất có tự tương quan dương (thường gặp ở chiến lược chậm), volatility năm thật lớn hơn ước lượng và Sharpe năm bị thổi phồng.
::: en
The square-root rule holds when daily returns are independent. With positive autocorrelation (common in slow strategies), true annual volatility is larger and the annual Sharpe is overstated.

## stationarity
cat: ts
aliases: stationary, tính dừng, chuỗi dừng, non-stationary, không dừng, weak stationarity
related: random-walk, adf-test, autocorrelation
links: Wikipedia|https://en.wikipedia.org/wiki/Stationary_process
vi.title: Tính dừng (stationarity)
en.title: Stationarity
vi.short: Thống kê của chuỗi (trung bình, phương sai, tự tương quan) không đổi theo thời gian.
en.short: A series whose mean, variance and autocorrelation do not change over time.
::: vi
Giá cổ phiếu **không dừng** (trôi tự do), lợi suất **gần dừng**. Mô hình học trên chuỗi không dừng dễ cho kết luận giả. Vì vậy alpha thường dùng lợi suất, chênh lệch, tỷ lệ hoặc hạng, thay vì mức giá thô.
::: en
Stock prices are **non-stationary** (they wander), returns are **roughly stationary**. Models fit on non-stationary series give spurious results. That is why alphas use returns, differences, ratios or ranks rather than raw price levels.

## random-walk
cat: ts
aliases: random walk, bước ngẫu nhiên, martingale, unit root, nghiệm đơn vị
related: stationarity, adf-test, autoregressive-model
tex: P_t=P_{t-1}+\varepsilon_t
vi.title: Bước ngẫu nhiên (random walk)
en.title: Random walk
vi.short: Mỗi bước bằng bước trước cộng một cú sốc ngẫu nhiên; không có mức trung bình để quay về.
en.short: Each value is the previous one plus a random shock; there is no level to revert to.
::: vi
Đây là AR(1) với $\phi=1$, có “nghiệm đơn vị”. Phương sai tăng theo thời gian. Giả thuyết thị trường hiệu quả dạng yếu nói giá gần với bước ngẫu nhiên, nên lợi thế dự báo nếu có cũng rất nhỏ.
::: en
It is an AR(1) with $\phi=1$, a "unit root". Its variance grows with time. The weak-form efficient market hypothesis says prices are close to a random walk, so any forecasting edge is small.

## adf-test
cat: ts
aliases: adf, augmented dickey-fuller, dickey fuller, kiểm định adf, adfuller, unit root test
related: stationarity, random-walk
links: statsmodels adfuller|https://www.statsmodels.org/stable/generated/statsmodels.tsa.stattools.adfuller.html
vi.title: Kiểm định ADF
en.title: Augmented Dickey–Fuller test
vi.short: Kiểm định giả thuyết “chuỗi có nghiệm đơn vị (không dừng)”.
en.short: Tests the null hypothesis that a series has a unit root (is non-stationary).
::: vi
p-value nhỏ (ví dụ < 0,05) thì bác bỏ nghiệm đơn vị, coi chuỗi là dừng. Trong statsmodels: `adfuller(x)` trả về thống kê và p-value. Dùng để kiểm tra chênh lệch giá của cặp cổ phiếu trong pairs trading có dừng không.
::: en
A small p-value (e.g. < 0.05) rejects the unit root, so the series is treated as stationary. In statsmodels, `adfuller(x)` returns the statistic and p-value. Used to check whether a pair's spread is stationary in pairs trading.

## autocorrelation
cat: ts
aliases: autocorrelation, tự tương quan, acf, serial correlation, tương quan chuỗi, pacf
related: autoregressive-model, stationarity, momentum, mean-reversion
tex: \rho_k=\Corr(x_t,x_{t-k})
vi.title: Tự tương quan (autocorrelation)
en.title: Autocorrelation
vi.short: Tương quan giữa chuỗi và chính nó trễ k kỳ.
en.short: The correlation of a series with itself lagged k periods.
::: vi
Tự tương quan âm ở độ trễ 1 của lợi suất cổ phiếu: đảo chiều ngắn hạn. Tự tương quan dương ở 3–12 tháng: momentum. Tự tương quan cao của **tín hiệu alpha** theo thời gian nghĩa là turnover thấp.
::: en
Negative lag-1 autocorrelation of stock returns: short-term reversal. Positive at 3–12 months: momentum. High autocorrelation of an **alpha signal** over time means low turnover.

## autoregressive-model
cat: ts
aliases: ar model, ar(1), ar1, autoregressive, tự hồi quy, mô hình tự hồi quy, arma, arima
related: autocorrelation, random-walk, mean-reversion, f-ar1
tex: x_t=\phi\,x_{t-1}+\varepsilon_t
vi.title: Mô hình tự hồi quy AR
en.title: Autoregressive (AR) model
vi.short: Giá trị hiện tại là tổ hợp tuyến tính của các giá trị quá khứ cộng nhiễu.
en.short: The current value is a linear combination of past values plus noise.
::: vi
AR(1) với $0<\phi<1$ là mô hình đơn giản nhất của **mean reversion**. ARMA thêm phần trung bình trượt của nhiễu; ARIMA thêm lấy sai phân để xử lý chuỗi không dừng.
::: en
An AR(1) with $0<\phi<1$ is the simplest model of **mean reversion**. ARMA adds a moving average of noise; ARIMA adds differencing for non-stationary series.

## mean-reversion
cat: ts
aliases: mean reversion, đảo chiều, hồi quy về trung bình, reversal, reversion, contrarian, short-term reversal, đảo chiều ngắn hạn
related: momentum, autoregressive-model, half-life
vi.title: Đảo chiều về trung bình (mean reversion)
en.title: Mean reversion
vi.short: Xu hướng giá hoặc chênh lệch quay lại mức trung bình sau khi lệch xa.
en.short: The tendency of a price or spread to return toward its average after moving away.
::: vi
Theo 101 Formulaic Alphas: alpha đảo chiều “có dấu ngược với lợi suất mà nó dựa vào”. Ví dụ đơn giản trên BRAIN: `-ts_delta(close, 5)`, mua cổ phiếu vừa giảm mạnh 5 ngày, bán cổ phiếu vừa tăng mạnh.
::: en
Per 101 Formulaic Alphas, a mean-reversion alpha "has a sign opposite to the return on which it is based". A simple BRAIN example: `-ts_delta(close, 5)`, buying recent 5-day losers and selling recent winners.

## momentum
cat: ts
aliases: động lượng, trend following, theo xu hướng, time-series momentum, cross-sectional momentum
related: mean-reversion, autocorrelation
links: Wikipedia|https://en.wikipedia.org/wiki/Momentum_(finance)
vi.title: Momentum (động lượng)
en.title: Momentum
vi.short: Cổ phiếu tăng mạnh gần đây tiếp tục tăng, giảm mạnh tiếp tục giảm, trong một khoảng thời gian.
en.short: Recent winners keep winning and losers keep losing, for a while.
::: vi
Jegadeesh và Titman (1993) ghi nhận momentum 3–12 tháng ở cổ phiếu Mỹ. Ngắn hạn (vài ngày đến 1 tháng) thường là đảo chiều. Momentum có rủi ro “sập momentum” khi thị trường đảo chiều mạnh.
::: en
Jegadeesh and Titman (1993) documented 3–12-month momentum in US stocks. Over days to a month, reversal usually dominates. Momentum carries crash risk when markets rebound sharply.

## half-life
cat: ts
aliases: half life, chu kỳ bán rã, thời gian bán rã
related: mean-reversion, autoregressive-model, f-ar1
tex: h=\frac{\ln 0.5}{\ln\phi}
vi.title: Chu kỳ bán rã (half-life)
en.title: Half-life
vi.short: Số kỳ cần để một độ lệch giảm còn một nửa.
en.short: The number of periods for a deviation to shrink by half.
::: vi
Với AR(1), $\phi=0{,}9$ cho chu kỳ bán rã khoảng 6,6 ngày. Chọn cửa sổ của alpha đảo chiều gần với chu kỳ bán rã là một cách có cơ sở để tránh dò tham số bừa.
::: en
For an AR(1), $\phi=0.9$ gives a half-life of about 6.6 days. Matching a reversal alpha's window to the half-life is a principled alternative to blind parameter search.

## lag
cat: ts
aliases: lags, độ trễ, lagged, trễ, delay value
related: shift, ts-delay, autocorrelation
vi.title: Độ trễ (lag)
en.title: Lag
vi.short: Giá trị của biến ở k kỳ trước.
en.short: The value of a variable k periods earlier.
::: vi
`ts_delay(x, 5)` trên BRAIN và `x.shift(5)` trong pandas đều lấy giá trị 5 ngày trước. Mọi đặc trưng phải được tạo từ giá trị trễ hoặc hiện tại, không bao giờ từ tương lai.
::: en
BRAIN's `ts_delay(x, 5)` and pandas' `x.shift(5)` both take the value 5 days ago. Every feature must come from current or lagged values, never future ones.

## volatility
cat: ts
aliases: độ biến động, realized volatility, historical volatility, volatility
related: standard-deviation, ewma, volatility-clustering, garch
vi.title: Volatility (độ biến động)
en.title: Volatility
vi.short: Độ lệch chuẩn của lợi suất, thường quy đổi theo năm.
en.short: The standard deviation of returns, usually annualized.
::: vi
Volatility ngày 2% tương đương khoảng 32% năm ($2\%\times\sqrt{252}$). Volatility thay đổi theo thời gian và theo cổ phiếu, vì vậy nhiều alpha chia tín hiệu cho volatility để mỗi cổ phiếu đóng góp rủi ro ngang nhau.
::: en
A 2% daily volatility is about 32% a year ($2\%\times\sqrt{252}$). Volatility varies over time and across stocks, so many alphas divide by volatility to equalize each stock's risk contribution.

## ewma
cat: ts
aliases: exponential moving average, ema, exponentially weighted, trung bình trượt mũ, ewm, ts_decay_exp_window
related: volatility, rolling-window, f-ewma
tex: s_t=\lambda s_{t-1}+(1-\lambda)x_t
vi.title: Trung bình trượt có trọng số mũ (EWMA)
en.title: Exponentially weighted moving average (EWMA)
vi.short: Trung bình mà quan sát mới nặng hơn, trọng số giảm theo cấp số nhân.
en.short: An average where recent observations weigh more, with exponentially decaying weights.
::: vi
`df.ewm(halflife=10).mean()` trong pandas. So với cửa sổ trượt đều, EWMA phản ứng nhanh với thay đổi và không có hiệu ứng “rơi khỏi cửa sổ” đột ngột.
::: en
In pandas: `df.ewm(halflife=10).mean()`. Compared with an equal-weight window, EWMA reacts faster and has no sudden "dropping out of the window" effect.

## volatility-clustering
cat: ts
aliases: volatility clustering, cụm biến động, heteroskedasticity, phương sai thay đổi
related: volatility, garch
vi.title: Cụm biến động (volatility clustering)
en.title: Volatility clustering
vi.short: Ngày biến động mạnh thường theo sau ngày biến động mạnh.
en.short: Large moves tend to be followed by large moves.
::: vi
Lợi suất gần như không tự tương quan, nhưng **bình phương** lợi suất tự tương quan rõ rệt. Vì vậy volatility dự báo được khá tốt, trong khi hướng giá thì khó.
::: en
Returns are nearly uncorrelated, but **squared** returns are clearly autocorrelated. That is why volatility is fairly forecastable while direction is hard.

## garch
cat: ts
aliases: garch(1,1), arch, mô hình garch
related: volatility-clustering, volatility, ewma
tex: \sigma_t^2=\omega+\alpha\,r_{t-1}^2+\beta\,\sigma_{t-1}^2
vi.title: Mô hình GARCH
en.title: GARCH model
vi.short: Mô hình phương sai có điều kiện: phương sai hôm nay phụ thuộc cú sốc và phương sai hôm qua.
en.short: A conditional-variance model: today's variance depends on yesterday's shock and variance.
::: vi
GARCH(1,1) với $\alpha+\beta<1$ cho volatility quay về mức dài hạn. EWMA là trường hợp đặc biệt khi $\omega=0$ và $\alpha+\beta=1$.
::: en
A GARCH(1,1) with $\alpha+\beta<1$ makes volatility revert to a long-run level. EWMA is the special case $\omega=0$, $\alpha+\beta=1$.

## look-ahead-bias
cat: ts
aliases: look-ahead bias, lookahead bias, thiên lệch nhìn trước, nhìn trước tương lai, future leak, look ahead
related: data-leakage, point-in-time, shift, delay
vi.title: Thiên lệch nhìn trước (look-ahead bias)
en.title: Look-ahead bias
vi.short: Dùng thông tin chưa có tại thời điểm ra quyết định.
en.short: Using information that was not available at decision time.
::: vi
Ví dụ: dùng giá đóng cửa hôm nay để giao dịch ở giá mở cửa hôm nay; dùng báo cáo quý theo ngày kết thúc quý thay vì ngày công bố. BRAIN xử lý một phần qua tham số Delay, nhưng khi tự backtest bằng Python bạn phải tự cẩn thận với `shift`.
::: en
Examples: using today's close to trade at today's open; using quarterly reports by period-end date instead of release date. BRAIN handles part of this through the Delay setting, but in your own Python backtests you must be careful with `shift`.

## survivorship-bias
cat: ts
aliases: survivorship bias, thiên lệch sống sót, survivor bias
related: point-in-time, universe
vi.title: Thiên lệch sống sót (survivorship bias)
en.title: Survivorship bias
vi.short: Chỉ dùng cổ phiếu còn tồn tại hôm nay, bỏ qua công ty đã phá sản hoặc huỷ niêm yết.
en.short: Using only stocks that exist today, ignoring firms that went bankrupt or delisted.
::: vi
Backtest trên “danh sách S&P 500 hiện tại” cho 10 năm trước loại bỏ toàn bộ công ty thất bại, làm chiến lược mua cổ phiếu yếu trông rất tốt. Vũ trụ cổ phiếu phải được xác định tại từng thời điểm.
::: en
Backtesting the "current S&P 500 list" over the past 10 years removes every failed company, making strategies that buy weak stocks look great. The universe must be defined as of each date.

## point-in-time
cat: ts
aliases: point in time, pit, dữ liệu tại thời điểm, as-of, as of date
related: look-ahead-bias, reporting-lag, survivorship-bias
vi.title: Dữ liệu point-in-time
en.title: Point-in-time data
vi.short: Dữ liệu ghi lại đúng giá trị đã biết tại mỗi ngày trong quá khứ, kể cả trước khi bị sửa.
en.short: Data recording exactly what was known on each past date, including before revisions.
::: vi
Báo cáo tài chính thường bị điều chỉnh sau khi công bố. Dùng số đã điều chỉnh cho quá khứ là một dạng nhìn trước. Dữ liệu point-in-time giữ nguyên số liệu như lúc nó được công bố.
::: en
Financial statements are often restated after release. Using restated numbers for the past is a form of look-ahead. Point-in-time data keeps figures as they were first published.

## data-snooping
cat: ts
aliases: data snooping, data mining bias, đào dữ liệu, data dredging, thử quá nhiều
related: multiple-testing, overfitting, deflated-sharpe-ratio
vi.title: Data snooping
en.title: Data snooping
vi.short: Thử đi thử lại trên cùng một dữ liệu cho tới khi tìm thấy kết quả đẹp do may rủi.
en.short: Re-testing the same data until a good result appears by luck.
::: vi
Mỗi lần chỉnh alpha sau khi xem kết quả mô phỏng, bạn đang “nhìn” dữ liệu. Ghi lại số lần thử và giữ một giai đoạn ngoài mẫu mà bạn không tối ưu trên đó.
::: en
Each time you tweak an alpha after seeing its simulation, you have looked at the data. Log how many variants you tried and keep an out-of-sample period you never optimize on.
