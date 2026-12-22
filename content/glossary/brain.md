# WorldQuant BRAIN glossary (platform terms and Fast Expression operators)

## brain-platform
cat: brain
aliases: worldquant brain, brain platform, nền tảng brain, worldquant
related: alpha, simulation, brain-consultant
links: BRAIN Consultant page|https://worldquantbrain.com/consultant
vi.title: WorldQuant BRAIN
en.title: WorldQuant BRAIN
vi.short: Nền tảng mô phỏng của WorldQuant để viết, kiểm tra và nộp alpha.
en.short: WorldQuant's simulation platform for writing, testing and submitting alphas.
::: vi
Trang chính thức mô tả BRAIN là “a simulation platform to build Alphas” và nêu con số “400,000+ data fields from 12 regions” cho consultant (kiểm tra ngày 22/12/2026). Người dùng viết biểu thức (Fast Expression), chọn cấu hình mô phỏng, xem kết quả (Sharpe, Fitness, Turnover…) rồi nộp alpha đạt chuẩn để tích điểm.
::: en
The official page describes BRAIN as "a simulation platform to build Alphas" and cites "400,000+ data fields from 12 regions" for consultants (checked 22 Dec 2026). Users write expressions (Fast Expressions), pick simulation settings, read the results (Sharpe, Fitness, Turnover…) and submit qualifying alphas to earn points.

## alpha
cat: brain
aliases: alphas, alpha signal, tín hiệu alpha, alpha factor, factor signal
related: fast-expression, long-short, information-coefficient, alpha-what
links: 101 Formulaic Alphas|https://arxiv.org/abs/1601.00991
vi.title: Alpha
en.title: Alpha
vi.short: Mô hình toán dự báo biến động giá tương đối, biểu diễn thành trọng số cho từng cổ phiếu mỗi ngày.
en.short: A mathematical model forecasting relative price moves, expressed as a weight per stock per day.
::: vi
WorldQuant định nghĩa: “Alphas as mathematical models that seek to predict the future price movements of various financial instruments”. Thể lệ IQC mô tả alpha là mô hình dùng dữ liệu lịch sử và toán tử định sẵn để “simulate equity positions, assigning weights to securities based on a prediction of the expected returns”.

Trong tài chính học thuật, alpha còn có nghĩa là lợi suất vượt trội không giải thích được bởi nhân tố rủi ro. Hai nghĩa liên quan: một alpha (tín hiệu) tốt tạo ra alpha (lợi suất vượt trội).
::: en
WorldQuant's definition: "Alphas as mathematical models that seek to predict the future price movements of various financial instruments". The IQC rules describe an alpha as a model using historical data and predefined operators to "simulate equity positions, assigning weights to securities based on a prediction of the expected returns".

In academic finance, alpha also means excess return unexplained by risk factors. The two meanings connect: a good alpha (signal) produces alpha (excess return).

## alpha-what
cat: brain
aliases: weights, trọng số, weight vector, vector trọng số, alpha weights
related: alpha, dollar-neutral, truncation
vi.title: Trọng số alpha
en.title: Alpha weights
vi.short: Giá trị biểu thức được biến thành tỷ trọng vốn cho từng cổ phiếu.
en.short: Expression values turned into capital allocations per stock.
::: vi
Biểu thức trả về một số cho mỗi cổ phiếu mỗi ngày. Sau khi trung hoà (trừ trung bình) và chuẩn hoá tổng trị tuyệt đối, số đó thành trọng số: dương là long, âm là short, độ lớn là bao nhiêu vốn. Vì vậy chỉ **thứ tự và khoảng cách tương đối** giữa các cổ phiếu là quan trọng.
::: en
An expression returns one number per stock per day. After neutralization (de-meaning) and scaling the absolute sum, that number becomes a weight: positive is long, negative short, magnitude is capital. Only the **relative order and spacing** across stocks matters.

## fast-expression
cat: brain
aliases: fast expression, fast expressions, biểu thức brain, brain expression, expression language
related: operator, alpha, data-field
vi.title: Fast Expression
en.title: Fast Expression
vi.short: Ngôn ngữ biểu thức của BRAIN để viết alpha từ trường dữ liệu và toán tử.
en.short: BRAIN's expression language for writing alphas from data fields and operators.
::: vi
Ví dụ `rank(-ts_delta(close, 5))`. Biểu thức được tính cho mọi cổ phiếu, mọi ngày. Cú pháp gần giống công thức trong 101 Formulaic Alphas, nhưng tên và tham số toán tử phải lấy đúng theo mục Operators trong BRAIN Learn.
::: en
Example: `rank(-ts_delta(close, 5))`. The expression is evaluated for every stock on every day. Syntax resembles the formulas in 101 Formulaic Alphas, but operator names and arguments must follow the Operators section of BRAIN Learn.

## operator
cat: brain
aliases: operators, toán tử, brain operator, brain operators
related: fast-expression, rank-operator, ts-mean, group-neutralize
vi.title: Toán tử (operator)
en.title: Operator
vi.short: Hàm dựng sẵn biến đổi dữ liệu: số học, lát cắt ngang, chuỗi thời gian, nhóm, điều kiện.
en.short: A built-in function transforming data: arithmetic, cross-sectional, time-series, group, conditional.
::: vi
Ba họ chính: **cross-sectional** (so cổ phiếu với nhau cùng ngày: `rank`, `zscore`, `scale`), **time-series** (so với quá khứ của chính nó: `ts_mean`, `ts_delta`, `ts_rank`…), **group** (so trong nhóm ngành: `group_neutralize`, `group_rank`).
::: en
Three main families: **cross-sectional** (compare stocks on a day: `rank`, `zscore`, `scale`), **time-series** (compare with its own past: `ts_mean`, `ts_delta`, `ts_rank`…), **group** (compare within an industry: `group_neutralize`, `group_rank`).

## data-field
cat: brain
aliases: data field, data fields, trường dữ liệu, data explorer, dataset, datasets, bộ dữ liệu
related: fast-expression, ohlcv, fundamental-data
codes: close, open, high, low, volume, vwap, returns, cap, adv20, adv60, adv5, sharesout
vi.title: Trường dữ liệu (data field)
en.title: Data field
vi.short: Biến dữ liệu dùng trong biểu thức, ví dụ close, volume, cap.
en.short: A data variable used in expressions, e.g. close, volume, cap.
::: vi
Trường giá–khối lượng như `close`, `volume`, `vwap`, `returns`, `cap` dùng được ngay. Các bộ dữ liệu khác (cơ bản, ước tính của chuyên gia phân tích, tin tức…) có tên trường riêng: luôn tra trong Data Explorer của BRAIN, đọc mô tả và tần suất cập nhật trước khi dùng.
::: en
Price–volume fields like `close`, `volume`, `vwap`, `returns`, `cap` work out of the box. Other datasets (fundamentals, analyst estimates, news…) have their own field names: always look them up in BRAIN's Data Explorer and read the description and update frequency first.

## simulation
cat: brain
aliases: simulate, mô phỏng, simulation settings, cấu hình mô phỏng, settings
related: region, universe, delay, decay, neutralization, truncation, pasteurization
vi.title: Mô phỏng (simulation)
en.title: Simulation
vi.short: Chạy biểu thức trên dữ liệu lịch sử với một bộ cấu hình để ra PnL và các chỉ số.
en.short: Running an expression over history with a settings block to get PnL and metrics.
::: vi
Bộ cấu hình gồm Region, Universe, Delay, Decay, Neutralization, Truncation, Pasteurization và cách xử lý NaN. Một nhóm IQC trên GitHub khuyên giữ cố định một bộ cấu hình khi so sánh công thức, ví dụ USA / TOP3000 / delay 1 / subindustry / decay 4 / truncation 0,08. Hãy đối chiếu giá trị mặc định trong BRAIN.
::: en
The settings block covers Region, Universe, Delay, Decay, Neutralization, Truncation, Pasteurization and NaN handling. One IQC team repo on GitHub recommends holding one block fixed while comparing formulas, e.g. USA / TOP3000 / delay 1 / subindustry / decay 4 / truncation 0.08. Check the defaults in BRAIN.

## region
cat: brain
aliases: khu vực thị trường, market region
related: universe, simulation
vi.title: Region (khu vực thị trường)
en.title: Region
vi.short: Thị trường mà alpha chạy, ví dụ USA, CHN.
en.short: The market an alpha runs on, e.g. USA, CHN.
::: vi
Ghi chú cộng đồng liệt kê USA và CHN; trang consultant nhắc tới dữ liệu từ 12 khu vực. Mỗi khu vực có vũ trụ, giờ giao dịch và đặc điểm khác nhau; alpha tốt ở USA có thể không chạy ở CHN.
::: en
Community notes list USA and CHN; the consultant page mentions data from 12 regions. Each region differs in universes, trading hours and behaviour; an alpha that works in USA may fail in CHN.

## delay
cat: brain
aliases: delay 0, delay 1, delay-0, delay-1, d0, d1, độ trễ giao dịch
related: look-ahead-bias, lag, simulation
vi.title: Delay (độ trễ dữ liệu)
en.title: Delay
vi.short: Số ngày giữa dữ liệu mới nhất được dùng và thời điểm giao dịch.
en.short: The number of days between the latest data used and the time of trading.
::: vi
101 Formulaic Alphas: “delay-1” nghĩa là alpha được giao dịch vào ngày sau ngày của dữ liệu mới nhất; “delay-0” nghĩa là thời điểm dữ liệu trùng với thời điểm giao dịch (thường giao dịch sát giờ đóng cửa). Ghi chú cộng đồng: “Delay 0 alphas perform better, so they have harder submission requirements”.
::: en
101 Formulaic Alphas: "delay-1" means the alpha trades on the day after its most recent data; "delay-0" means the data time coincides with the trading time (usually traded near the close). Community notes: "Delay 0 alphas perform better, so they have harder submission requirements".

## decay
cat: brain
aliases: decay setting, linear decay, làm mượt
related: ts-decay-linear, turnover, f-decay-linear
vi.title: Decay
en.title: Decay
vi.short: Làm mượt tín hiệu bằng trung bình có trọng số giảm dần của các ngày gần nhất.
en.short: Smooths the signal with a declining-weight average of recent days.
::: vi
Ghi chú cộng đồng: “Linearly decays data over specified number of days. Helps smooth signal”. Decay cao làm turnover giảm nhưng tín hiệu phản ứng chậm hơn. Xem lab Decay trong bài 8.4.
::: en
Community notes: "Linearly decays data over specified number of days. Helps smooth signal". Higher decay lowers turnover but slows the signal. See the Decay lab in lesson 8.4.

## neutralization
cat: brain
aliases: neutralisation, neutralize, neutralise, trung hoà, trung hòa, neutralized, market neutralization, industry neutralization, subindustry neutralization
related: group-neutralize, dollar-neutral, industry-classification, factor-model
vi.title: Neutralization (trung hoà)
en.title: Neutralization
vi.short: Trừ trung bình tín hiệu trong từng nhóm (thị trường, ngành…) để tổng trọng số mỗi nhóm bằng 0.
en.short: Subtracts the signal's mean within each group (market, industry…) so weights in each group sum to zero.
::: vi
Ghi chú cộng đồng: “Adjust alpha weights to sum to zero within each group of the selected type” với các lựa chọn Market, Sector, Industry, Subindustry. Trung hoà loại bỏ rủi ro chung của nhóm: alpha chỉ còn đặt cược “cổ phiếu này tốt hơn đối thủ cùng ngành”.
::: en
Community notes: "Adjust alpha weights to sum to zero within each group of the selected type", with options Market, Sector, Industry, Subindustry. Neutralization strips the group's common risk: the alpha only bets "this stock beats its industry peers".

## truncation
cat: brain
aliases: max weight, trọng số tối đa, weight cap
related: winsorization, alpha-what, outlier
vi.title: Truncation
en.title: Truncation
vi.short: Giới hạn trọng số tối đa của một cổ phiếu trong danh mục mỗi ngày.
en.short: Caps the maximum weight of any single stock each day.
::: vi
Ghi chú cộng đồng: “Maximum daily weight of each stock. Helps avoid over-weighting one company”. Ví dụ truncation 0,05 nghĩa là không cổ phiếu nào chiếm quá 5% vốn. Một tài liệu cộng đồng cũng nhắc kiểm tra trọng số tối đa dưới 10% khi nộp alpha.
::: en
Community notes: "Maximum daily weight of each stock. Helps avoid over-weighting one company". Truncation 0.05 means no stock exceeds 5% of capital. A community guide also mentions a maximum-weight check below 10% at submission.

## pasteurization
cat: brain
aliases: pasteurize, pasteurisation
related: universe, simulation
vi.title: Pasteurization
en.title: Pasteurization
vi.short: Cấu hình bật/tắt của BRAIN liên quan đến việc giới hạn alpha trong vũ trụ cổ phiếu; cần đọc mô tả chính thức.
en.short: A BRAIN on/off setting related to keeping the alpha within the universe; read the official description.
::: vi
Các nguồn công khai mà khoá này kiểm tra chỉ ghi pasteurization là tuỳ chọn “On/Off” và khuyên để “On”, không giải thích chi tiết. Hãy đọc định nghĩa trong BRAIN Learn trước khi thay đổi.
::: en
The public sources checked for this course only list pasteurization as an "On/Off" option and recommend "On" without explaining it. Read the definition in BRAIN Learn before changing it.

## rank-operator
cat: brain
aliases: rank, xếp hạng, cross-sectional rank, xếp hạng theo lát cắt ngang, rank()
codes: rank
related: spearman-correlation, percentile, z-score, cross-section
vi.title: rank(x)
en.title: rank(x)
vi.short: Xếp hạng x giữa các cổ phiếu trong cùng ngày, trả về giá trị đều trong [0, 1].
en.short: Ranks x across stocks on the same day, returning evenly spaced values in [0, 1].
::: vi
101 Formulaic Alphas: “rank(x) = cross-sectional rank”. Rank bỏ thông tin khoảng cách, chỉ giữ thứ tự, nên bền với ngoại lai và đưa mọi tín hiệu về cùng thang đo. Gói một biểu thức trong `rank()` là bước chuẩn hoá phổ biến nhất trên BRAIN.

Cẩn thận: `rank(volume)` chủ yếu xếp hạng **quy mô** (công ty lớn giao dịch nhiều). Muốn đo khối lượng bất thường hãy dùng `rank(volume / adv20)`.
::: en
101 Formulaic Alphas: "rank(x) = cross-sectional rank". Ranking discards distances and keeps order, so it resists outliers and puts every signal on one scale. Wrapping an expression in `rank()` is the most common normalization on BRAIN.

Careful: `rank(volume)` mostly ranks **size** (big firms trade more). For abnormal volume use `rank(volume / adv20)`.

## zscore-operator
cat: brain
aliases: zscore(), cross-sectional zscore
codes: zscore
related: z-score, rank-operator
vi.title: zscore(x)
en.title: zscore(x)
vi.short: Chuẩn hoá z theo lát cắt ngang: (x − trung bình ngày) / độ lệch chuẩn ngày.
en.short: Cross-sectional z-score: (x − day mean) / day standard deviation.
::: vi
Giữ khoảng cách tương đối (khác rank) nên nhạy với ngoại lai. Thường kết hợp với cắt đuôi hoặc dùng sau `rank` nếu dữ liệu có đuôi dày.
::: en
Keeps relative distances (unlike rank), so it is outlier-sensitive. Often paired with clipping, or replaced by `rank` when data is fat-tailed.

## scale-operator
cat: brain
aliases: scale(), scale operator
codes: scale
related: norm, alpha-what
vi.title: scale(x, a)
en.title: scale(x, a)
vi.short: Co giãn x sao cho tổng trị tuyệt đối bằng a (mặc định 1).
en.short: Rescales x so its absolute values sum to a (default 1).
::: vi
Định nghĩa trong 101 Formulaic Alphas: “rescaled x such that sum(abs(x)) = a (the default is a = 1)”. Dùng khi cộng hai tín hiệu có thang đo khác nhau.
::: en
Definition in 101 Formulaic Alphas: "rescaled x such that sum(abs(x)) = a (the default is a = 1)". Useful when adding two signals on different scales.

## ts-mean
cat: brain
aliases: ts mean, moving average operator
codes: ts_mean, sum, ts_sum
related: rolling-window, mean
vi.title: ts_mean(x, d)
en.title: ts_mean(x, d)
vi.short: Trung bình của x trong d ngày gần nhất, tính riêng từng cổ phiếu.
en.short: The mean of x over the last d days, per stock.
::: vi
Tương đương `x.rolling(d).mean()` trong pandas. `close / ts_mean(close, 20) - 1` đo giá đang cao hơn trung bình 20 ngày bao nhiêu phần trăm.
::: en
Equivalent to pandas `x.rolling(d).mean()`. `close / ts_mean(close, 20) - 1` measures how far price sits above its 20-day average.

## ts-std-dev
cat: brain
aliases: ts std dev, rolling standard deviation
codes: ts_std_dev, stddev
related: standard-deviation, volatility
vi.title: ts_std_dev(x, d)
en.title: ts_std_dev(x, d)
vi.short: Độ lệch chuẩn của x trong d ngày gần nhất.
en.short: The standard deviation of x over the last d days.
::: vi
`ts_std_dev(returns, 20)` là volatility 20 ngày. Chia tín hiệu cho nó để mỗi cổ phiếu đóng góp rủi ro tương đương.
::: en
`ts_std_dev(returns, 20)` is 20-day volatility. Divide a signal by it to equalize risk contributions.

## ts-delta
cat: brain
aliases: ts delta, delta operator
codes: ts_delta, delta
related: lag, mean-reversion, momentum
tex: \mathrm{ts\_delta}(x,d)=x_t-x_{t-d}
vi.title: ts_delta(x, d)
en.title: ts_delta(x, d)
vi.short: Giá trị hôm nay trừ giá trị d ngày trước.
en.short: Today's value minus the value d days ago.
::: vi
101 Formulaic Alphas: “delta(x, d) = today’s value of x minus the value of x d days ago”. `-ts_delta(close, 5)` là alpha đảo chiều 5 ngày đơn giản nhất. Nên chia cho giá (`ts_delta(close,5)/close`) để so sánh được giữa cổ phiếu giá cao và giá thấp.
::: en
101 Formulaic Alphas: "delta(x, d) = today's value of x minus the value of x d days ago". `-ts_delta(close, 5)` is the simplest 5-day reversal alpha. Divide by price (`ts_delta(close,5)/close`) to compare high- and low-priced stocks.

## ts-delay
cat: brain
aliases: ts delay
codes: ts_delay, delay
related: lag, shift
vi.title: ts_delay(x, d)
en.title: ts_delay(x, d)
vi.short: Giá trị của x cách đây d ngày.
en.short: The value of x d days ago.
::: vi
101 Formulaic Alphas: “delay(x, d) = value of x d days ago”. Tương đương `x.shift(d)` trong pandas.
::: en
101 Formulaic Alphas: "delay(x, d) = value of x d days ago". Equivalent to pandas `x.shift(d)`.

## ts-rank
cat: brain
aliases: ts rank, time-series rank, xếp hạng theo thời gian
codes: ts_rank, tsrank
related: rank-operator, rolling-window
vi.title: ts_rank(x, d)
en.title: ts_rank(x, d)
vi.short: Hạng của giá trị hôm nay so với d ngày gần nhất của chính cổ phiếu đó.
en.short: Today's value ranked against the same stock's last d days.
::: vi
101 Formulaic Alphas: “ts_rank(x, d) = time-series rank in the past d days”. Khác `rank` (so giữa cổ phiếu), `ts_rank` hỏi: “hôm nay x cao bất thường so với lịch sử gần đây của nó không?”.
::: en
101 Formulaic Alphas: "ts_rank(x, d) = time-series rank in the past d days". Unlike `rank` (across stocks), `ts_rank` asks "is x unusually high today versus its own recent history?".

## ts-corr
cat: brain
aliases: ts corr, rolling correlation, tương quan trượt
codes: ts_corr, correlation, ts_covariance, covariance
related: pearson-correlation, rolling-window
vi.title: ts_corr(x, y, d)
en.title: ts_corr(x, y, d)
vi.short: Tương quan Pearson giữa x và y trong d ngày gần nhất, theo từng cổ phiếu.
en.short: The Pearson correlation of x and y over the last d days, per stock.
::: vi
101 Formulaic Alphas: “correlation(x, y, d) = time-serial correlation of x and y for the past d days”. Alpha#6: `(-1 * correlation(open, volume, 10))`, đặt cược ngược với cổ phiếu có giá mở cửa và khối lượng cùng chiều.
::: en
101 Formulaic Alphas: "correlation(x, y, d) = time-serial correlation of x and y for the past d days". Alpha#6: `(-1 * correlation(open, volume, 10))`, betting against stocks whose open price and volume move together.

## ts-decay-linear
cat: brain
aliases: decay linear, decay_linear operator
codes: ts_decay_linear, decay_linear
related: decay, f-decay-linear, turnover
tex: \frac{\sum_{k=0}^{d-1}(d-k)\,x_{t-k}}{\sum_{k=0}^{d-1}(d-k)}
vi.title: ts_decay_linear(x, d)
en.title: ts_decay_linear(x, d)
vi.short: Trung bình có trọng số giảm tuyến tính d, d−1, …, 1 của d ngày gần nhất.
en.short: A weighted average of the last d days with linearly declining weights d, d−1, …, 1.
::: vi
Đây là phiên bản toán tử của cấu hình Decay. Dùng ngay trong biểu thức cho phép làm mượt một phần của alpha mà không làm chậm phần khác.
::: en
The operator version of the Decay setting. Using it inside an expression smooths one part of the alpha without slowing the rest.

## ts-zscore
cat: brain
aliases: ts zscore, time-series zscore
codes: ts_zscore
related: z-score, rolling-window
tex: \frac{x_t-\mathrm{ts\_mean}(x,d)}{\mathrm{ts\_std\_dev}(x,d)}
vi.title: ts_zscore(x, d)
en.title: ts_zscore(x, d)
vi.short: Điểm z của giá trị hôm nay so với d ngày gần nhất của chính cổ phiếu đó.
en.short: Today's z-score versus the same stock's last d days.
::: vi
Ghi chú cộng đồng có ví dụ `rank(ts_zscore(mdf_gry, 15))` (trường dữ liệu mô hình). Dùng để phát hiện giá trị bất thường theo thời gian.
::: en
Community notes show `rank(ts_zscore(mdf_gry, 15))` (a model data field). Used to spot values unusual over time.

## group-neutralize
cat: brain
aliases: group neutralize, group neutralization, indneutralize, trung hoà theo nhóm
codes: group_neutralize, indneutralize
related: neutralization, industry-classification, groupby
vi.title: group_neutralize(x, group)
en.title: group_neutralize(x, group)
vi.short: Trừ trung bình của x trong từng nhóm (ví dụ ngành) cho mỗi ngày.
en.short: Subtracts the mean of x within each group (e.g. industry) every day.
::: vi
101 Formulaic Alphas: “indneutralize(x, g) = x cross-sectionally neutralized against groups g … i.e., x is cross-sectionally demeaned within each group g”. Trong pandas: `x.groupby(industry).transform(lambda v: v - v.mean())`.
::: en
101 Formulaic Alphas: "indneutralize(x, g) = x cross-sectionally neutralized against groups g … i.e., x is cross-sectionally demeaned within each group g". In pandas: `x.groupby(industry).transform(lambda v: v - v.mean())`.

## group-rank
cat: brain
aliases: group rank, xếp hạng trong nhóm
codes: group_rank
related: rank-operator, group-neutralize
vi.title: group_rank(x, group)
en.title: group_rank(x, group)
vi.short: Xếp hạng x trong từng nhóm thay vì toàn thị trường.
en.short: Ranks x within each group instead of the whole market.
::: vi
`group_rank(sales_growth, industry)` so sánh tăng trưởng doanh thu với các công ty cùng ngành, công bằng hơn khi các ngành có mức tăng trưởng khác nhau (tên trường minh hoạ).
::: en
`group_rank(sales_growth, industry)` compares revenue growth with industry peers, fairer when industries grow at different rates (illustrative field name).

## trade-when
cat: brain
aliases: trade when, tradewhen, giao dịch có điều kiện
codes: trade_when, tradewhen
related: turnover, decay
vi.title: trade_when (giao dịch có điều kiện)
en.title: trade_when
vi.short: Chỉ cập nhật vị thế khi điều kiện vào lệnh đúng, giữ nguyên khi không; dùng để giảm turnover.
en.short: Updates positions only when an entry condition holds and holds them otherwise; used to cut turnover.
::: vi
Ghi chú cộng đồng: “Tradewhen operator activates between entry and exit conditions”, được xếp vào nhóm “Reduces turnover”. Tên và thứ tự tham số chính xác hãy tra trong BRAIN Learn.
::: en
Community notes: "Tradewhen operator activates between entry and exit conditions", listed under "Reduces turnover". Check the exact name and argument order in BRAIN Learn.

## signed-power
cat: brain
aliases: signed power, signedpower, lũy thừa có dấu
codes: signed_power, signedpower
related: rank-operator
tex: \sign(x)\,|x|^{a}
vi.title: signed_power(x, a)
en.title: signed_power(x, a)
vi.short: Luỹ thừa giữ dấu: sign(x)·|x|^a; a > 1 làm nổi bật giá trị cực đoan.
en.short: A sign-preserving power: sign(x)·|x|^a; a > 1 emphasizes extremes.
::: vi
Bài 101 Formulaic Alphas ghi “signedpower(x, a) = x^a”; dạng giữ dấu sign(x)·|x|^a là cách hiểu phổ biến trong thư viện mô phỏng toán tử WorldQuant. Kiểm tra định nghĩa trong BRAIN Learn.
::: en
The 101 Formulaic Alphas paper writes "signedpower(x, a) = x^a"; the sign-preserving form sign(x)·|x|^a is how WorldQuant-style operator libraries commonly implement it. Check the definition in BRAIN Learn.

## super-alpha
cat: brain
aliases: super alpha, superalpha, superalphas, siêu alpha, alpha combination
related: portfolio-construction, alpha-correlation
vi.title: SuperAlpha
en.title: SuperAlpha
vi.short: Tính năng dành cho consultant để kết hợp nhiều alpha thành một.
en.short: A consultant feature for combining several alphas into one.
::: vi
Trang consultant liệt kê “creating SuperAlphas” trong các tính năng nâng cao. Ý tưởng nền là kết hợp alpha tương quan thấp để tăng Sharpe, xem bài 8.5.
::: en
The consultant page lists "creating SuperAlphas" among advanced features. The underlying idea is combining weakly correlated alphas to raise Sharpe; see lesson 8.5.

## brain-consultant
cat: brain
aliases: brain consultant, research consultant, brain research consultant, consultant program, chương trình consultant, gold level, genius level, grandmaster, master level
related: brain-platform, submission-criteria, iqc
links: BRAIN Consultant page|https://worldquantbrain.com/consultant ; Quantt review|https://www.quantt.co.uk/resources/worldquant-brain
vi.title: BRAIN Research Consultant
en.title: BRAIN Research Consultant
vi.short: Chương trình cộng tác viên nghiên cứu của WorldQuant; được mời khi đạt 10.000 điểm và cấp Gold.
en.short: WorldQuant's research-contractor programme; invitations may follow 10,000 points and Gold.
::: vi
Trang chính thức (kiểm tra 22/12/2026): bốn bước Sign up → Learn → Submit Alphas → Onboard; “Once you hit 10,000 points on BRAIN and reach gold, you may receive an invitation”. Trả công dựa trên chất lượng ý tưởng: trang ghi consultant cấp Grandmaster có thể nhận từ khoảng 8.000 USD trở lên mỗi quý, cấp Master từ khoảng 2.000 USD trở lên. Bài Quantt lưu ý đây không phải mức điển hình. Việt Nam nằm trong danh sách 17 khu vực.
::: en
Official page (checked 22 Dec 2026): four steps Sign up → Learn → Submit Alphas → Onboard; "Once you hit 10,000 points on BRAIN and reach gold, you may receive an invitation". Pay is merit-based: the page says Grandmaster consultants can potentially earn upwards of 8,000 USD per quarter and Master consultants upwards of 2,000 USD. The Quantt review notes these are not typical outcomes. Vietnam is among the 17 listed regions.

## iqc
cat: brain
aliases: international quant championship, iqc, cuộc thi iqc
related: brain-consultant
links: IQC Guidelines|https://www.worldquant.com/brain/iqc-guidelines/
vi.title: International Quant Championship (IQC)
en.title: International Quant Championship (IQC)
vi.short: Cuộc thi alpha theo đội của WorldQuant trên BRAIN, chấm theo chất lượng và số lượng alpha.
en.short: WorldQuant's team alpha competition on BRAIN, scored on alpha quality and quantity.
::: vi
Thể lệ 2026: chạy từ tháng 3 đến tháng 9, ba giai đoạn (vòng loại, quốc gia/khu vực, chung kết toàn cầu); “Each qualifying alpha is scored based on its performance against other alphas submitted by the other participants”. Cố ý thêm nhiễu để lách chấm điểm có thể bị loại.
::: en
2026 rules: March to September, three stages (qualifier, national/regional, global final); "Each qualifying alpha is scored based on its performance against other alphas submitted by the other participants". Deliberately adding noise to game the scoring can disqualify alphas.

## submission-criteria
cat: brain
aliases: submission criteria, tiêu chí nộp, điều kiện nộp alpha, submission tests, submission checks, nộp alpha, submit
related: sharpe-ratio, fitness, turnover, self-correlation, sub-universe-test
vi.title: Tiêu chí nộp alpha
en.title: Submission criteria
vi.short: Các kiểm tra alpha phải vượt qua để được nộp và tính điểm; ngưỡng thay đổi theo khu vực và delay.
en.short: Tests an alpha must pass to be submitted and scored; thresholds vary by region and delay.
::: vi
Nguồn cộng đồng (không chính thức) cho delay-1: Sharpe > 1,25, Fitness > 1,0, Turnover trong khoảng 1%–70%, self-correlation < 0,7, kiểm tra sub-universe, trọng số tối đa < 10%; delay-0 khắt khe hơn. Bài Quantt ghi tài liệu chính thức nói tiêu chí “vary slightly depending on region and Delay”. Luôn xem bảng kiểm tra hiện ra sau mỗi lần mô phỏng trên BRAIN.
::: en
Community (unofficial) figures for delay-1: Sharpe > 1.25, Fitness > 1.0, Turnover between 1% and 70%, self-correlation < 0.7, a sub-universe test, max weight < 10%; delay-0 is stricter. Quantt notes the official docs say criteria "vary slightly depending on region and Delay". Always read the checks panel BRAIN shows after each simulation.

## self-correlation
cat: brain
aliases: self correlation, prod correlation, tự tương quan alpha, correlation with existing alphas
related: alpha-correlation, submission-criteria
vi.title: Self-correlation
en.title: Self-correlation
vi.short: Tương quan giữa alpha mới và các alpha bạn đã nộp trước đó.
en.short: The correlation between a new alpha and the alphas you have already submitted.
::: vi
Nộp nhiều biến thể gần giống nhau không thêm thông tin mới. Theo tài liệu cộng đồng, alpha cần self-correlation < 0,7 hoặc Sharpe cao hơn alpha tương quan ít nhất 10%. Kiểm tra lại trong BRAIN.
::: en
Submitting near-copies adds no new information. Community guides say an alpha needs self-correlation < 0.7 or a Sharpe at least 10% above the correlated alpha. Verify in BRAIN.

## sub-universe-test
cat: brain
aliases: sub-universe, sub universe, sub-universe test, kiểm tra tập con
related: universe, liquidity, submission-criteria
vi.title: Kiểm tra sub-universe
en.title: Sub-universe test
vi.short: Kiểm tra alpha vẫn hoạt động trên một vũ trụ nhỏ hơn, thanh khoản hơn.
en.short: Checks that the alpha still works on a smaller, more liquid universe.
::: vi
Nếu alpha chỉ kiếm tiền từ nhóm cổ phiếu nhỏ cuối danh sách, nó khó giao dịch được với vốn lớn. Kiểm tra này nằm trong danh sách kiểm tra mà nguồn cộng đồng mô tả.
::: en
If an alpha only profits from the smallest names, it will not scale. This check appears in the list community sources describe.
