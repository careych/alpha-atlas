# Finance & data glossary

## ohlcv
cat: fin
aliases: ohlc, giá mở cửa, giá đóng cửa, giá cao nhất, giá thấp nhất, khối lượng giao dịch, trading volume, price volume, giá khối lượng
related: vwap, adjusted-price, adv
vi.title: OHLCV (giá mở, cao, thấp, đóng, khối lượng)
en.title: OHLCV (open, high, low, close, volume)
vi.short: Năm trường dữ liệu giá–khối lượng cơ bản của mỗi phiên giao dịch.
en.short: The five basic price–volume fields of each trading session.
::: vi
Trên BRAIN các trường này tên là `open`, `high`, `low`, `close`, `volume`. Biên độ `high - low` đo biến động trong ngày; `(close - open)` đo chiều đi trong phiên. Alpha#101 trong 101 Formulaic Alphas: `(close - open) / ((high - low) + .001)`.
::: en
On BRAIN they are `open`, `high`, `low`, `close`, `volume`. The range `high - low` measures intraday volatility; `(close - open)` the session's direction. Alpha#101 of 101 Formulaic Alphas: `(close - open) / ((high - low) + .001)`.

## vwap
cat: fin
aliases: volume weighted average price, giá bình quân gia quyền theo khối lượng, giá vwap
related: ohlcv
tex: \mathrm{VWAP}=\frac{\sum_k p_k v_k}{\sum_k v_k}
vi.title: VWAP
en.title: VWAP
vi.short: Giá trung bình của mọi giao dịch trong ngày, có trọng số theo khối lượng.
en.short: The average price of all trades in the day, weighted by volume.
::: vi
`close > vwap` nghĩa là cuối phiên giá tăng so với mức giao dịch trung bình. Alpha#42 dùng `rank(vwap - close) / rank(vwap + close)`, một alpha đảo chiều delay-0.
::: en
`close > vwap` means the price finished above the day's average traded level. Alpha#42 uses `rank(vwap - close) / rank(vwap + close)`, a delay-0 reversal alpha.

## adjusted-price
cat: fin
aliases: adjusted price, giá điều chỉnh, split adjustment, dividend adjustment, chia tách cổ phiếu, stock split, corporate action
related: ohlcv, simple-return
vi.title: Giá đã điều chỉnh
en.title: Adjusted price
vi.short: Giá được điều chỉnh cho chia tách và cổ tức để lợi suất không bị “nhảy” giả.
en.short: Prices adjusted for splits and dividends so returns show no false jumps.
::: vi
Cổ phiếu chia tách 2:1 thì giá giảm một nửa dù nhà đầu tư không lỗ. Nếu không điều chỉnh, alpha sẽ thấy một “cú sập 50%” giả. Lợi suất nên tính từ giá đã điều chỉnh.
::: en
A 2:1 split halves the price although no investor loses money. Without adjustment an alpha would see a fake "50% crash". Compute returns from adjusted prices.

## market-cap
cat: fin
aliases: market cap, market capitalization, vốn hoá, vốn hoá thị trường, size factor, company size
related: universe, liquidity, factor-model
vi.title: Vốn hoá thị trường
en.title: Market capitalization
vi.short: Giá cổ phiếu × số cổ phiếu lưu hành; đo quy mô công ty.
en.short: Share price × shares outstanding; the size of a company.
::: vi
Trên BRAIN là trường `cap`. Rất nhiều tín hiệu thô (như `volume`) thực chất là tín hiệu quy mô trá hình, vì công ty lớn giao dịch nhiều hơn. Chuẩn hoá theo vốn hoá hoặc trung hoà theo quy mô giúp tách ra phần thông tin thật.
::: en
On BRAIN this is `cap`. Many raw signals (like `volume`) are disguised size signals because big firms trade more. Scaling by cap or neutralizing size isolates the real information.

## adv
cat: fin
aliases: average daily volume, adv20, adv60, khối lượng trung bình, giá trị giao dịch trung bình, average daily dollar volume
related: liquidity, ohlcv, universe
vi.title: ADV (khối lượng giao dịch trung bình ngày)
en.title: ADV (average daily volume)
vi.short: Giá trị giao dịch trung bình mỗi ngày trong d ngày qua.
en.short: The average daily traded amount over the past d days.
::: vi
101 Formulaic Alphas định nghĩa `adv{d}` là “average daily dollar volume for the past d days”. `volume / adv20` đo khối lượng hôm nay **bất thường** đến đâu so với chính cổ phiếu đó, tốt hơn `volume` thô vì loại bỏ hiệu ứng quy mô.
::: en
101 Formulaic Alphas defines `adv{d}` as "average daily dollar volume for the past d days". `volume / adv20` measures how **unusual** today's volume is for that stock, which is better than raw `volume` because it removes the size effect.

## liquidity
cat: fin
aliases: thanh khoản, liquid, illiquid, kém thanh khoản, illiquidity
related: adv, universe, transaction-cost
vi.title: Thanh khoản
en.title: Liquidity
vi.short: Mức độ dễ mua bán số lượng lớn mà không đẩy giá.
en.short: How easily large amounts trade without moving the price.
::: vi
Alpha chỉ có lợi trên cổ phiếu kém thanh khoản thường không thực hiện được trong thực tế. Vũ trụ TOP500 thanh khoản hơn TOP3000; kiểm tra alpha trên cả nhóm thanh khoản cao là cách kiểm tra độ bền.
::: en
An alpha that only works on illiquid stocks is usually not tradable. TOP500 is more liquid than TOP3000; testing on the liquid subset is a robustness check.

## universe
cat: fin
aliases: vũ trụ cổ phiếu, universe, top3000, top2000, top1000, top500, top200, tập cổ phiếu, stock universe
related: liquidity, market-cap, survivorship-bias, region
vi.title: Vũ trụ cổ phiếu (universe)
en.title: Universe
vi.short: Tập cổ phiếu mà alpha được phép giao dịch tại mỗi ngày.
en.short: The set of stocks an alpha may trade on each day.
::: vi
Trên BRAIN vũ trụ được chọn theo thanh khoản, ví dụ TOP3000 là 3000 cổ phiếu thanh khoản nhất (theo ghi chú cộng đồng: “Smaller = more liquid”). Vũ trụ được cập nhật theo thời gian để tránh thiên lệch sống sót.
::: en
BRAIN universes are chosen by liquidity, e.g. TOP3000 is the 3000 most liquid stocks (community notes: "Smaller = more liquid"). They are refreshed over time to avoid survivorship bias.

## long-short
cat: fin
aliases: long short, long–short, vị thế mua, vị thế bán, long position, short position, long-short portfolio, danh mục long-short
related: dollar-neutral, short-selling, alpha
vi.title: Danh mục long–short
en.title: Long–short portfolio
vi.short: Mua (long) cổ phiếu dự báo tăng tương đối, bán khống (short) cổ phiếu dự báo giảm tương đối.
en.short: Buy (long) stocks expected to outperform, sell short those expected to underperform.
::: vi
Alpha trên BRAIN sinh ra trọng số dương (long) và âm (short). Lợi nhuận đến từ **chênh lệch tương đối** giữa hai nhóm, không cần đoán thị trường chung đi lên hay xuống.
::: en
BRAIN alphas produce positive (long) and negative (short) weights. Profit comes from the **relative** difference between the groups, with no need to call the market's direction.

## dollar-neutral
cat: fin
aliases: dollar neutral, market neutral, trung tính thị trường, trung tính đô la, zero net exposure
related: long-short, neutralization
tex: \textstyle\sum_i w_i=0
vi.title: Trung tính đô la (dollar-neutral)
en.title: Dollar-neutral
vi.short: Tổng giá trị long bằng tổng giá trị short, nên vị thế ròng bằng 0.
en.short: Long dollars equal short dollars, so net exposure is zero.
::: vi
Trừ trung bình theo lát cắt ngang làm trọng số có tổng bằng 0. Trung hoà “Market” trên BRAIN làm đúng việc này. Danh mục trung tính đô la vẫn có thể có rủi ro ngành hoặc rủi ro beta nếu không trung hoà thêm.
::: en
Subtracting the cross-sectional mean makes weights sum to zero; BRAIN's "Market" neutralization does exactly that. A dollar-neutral book can still carry industry or beta risk unless further neutralized.

## short-selling
cat: fin
aliases: short selling, bán khống, short sell, borrow cost, phí vay cổ phiếu
related: long-short, transaction-cost
vi.title: Bán khống
en.title: Short selling
vi.short: Vay cổ phiếu để bán, sau đó mua lại trả; lãi khi giá giảm.
en.short: Borrow shares, sell them, buy back later; profit when the price falls.
::: vi
Bán khống tốn phí vay và có thể bị hạn chế. Mô phỏng thường giả định bán khống tự do, nên alpha dựa nhiều vào short cổ phiếu nhỏ, khó vay cần được nghi ngờ.
::: en
Shorting costs borrow fees and can be restricted. Simulations often assume free shorting, so alphas that rely on shorting small, hard-to-borrow names deserve suspicion.

## industry-classification
cat: fin
aliases: sector, industry, subindustry, ngành, nhóm ngành, phân ngành, gics, indclass, industry classification
related: neutralization, group-neutralize
vi.title: Phân loại ngành (sector / industry / subindustry)
en.title: Industry classification
vi.short: Hệ thống xếp công ty vào ngành theo nhiều cấp, ví dụ GICS: sector → industry → subindustry.
en.short: A hierarchy assigning firms to industries, e.g. GICS: sector → industry → subindustry.
::: vi
101 Formulaic Alphas dùng `IndClass` làm “placeholder for a binary industry classification such as GICS, BICS, NAICS, SIC”. Cổ phiếu cùng ngành cùng chịu cú sốc ngành; trung hoà theo ngành giúp alpha chỉ so sánh cổ phiếu với “đối thủ” của nó.
::: en
101 Formulaic Alphas uses `IndClass` as a "placeholder for a binary industry classification such as GICS, BICS, NAICS, SIC". Stocks in one industry share industry shocks; industry neutralization makes an alpha compare a stock only with its peers.

## capm
cat: fin
aliases: capital asset pricing model, mô hình capm, mô hình định giá tài sản vốn
related: beta, factor-model, f-capm
tex: \E[r_i]-r_f=\beta_i\big(\E[r_m]-r_f\big)
vi.title: CAPM
en.title: CAPM
vi.short: Mô hình nói lợi suất vượt trội kỳ vọng của tài sản tỷ lệ với beta thị trường.
en.short: A model where expected excess return is proportional to market beta.
::: vi
CAPM là mô hình nhân tố một nhân tố. Mô hình đa nhân tố (Fama–French) thêm quy mô, giá trị, lợi nhuận, đầu tư. Alpha theo nghĩa hẹp là phần lợi suất không giải thích được bởi các nhân tố này.
::: en
CAPM is a one-factor model. Multi-factor models (Fama–French) add size, value, profitability, investment. Alpha in the narrow sense is the return these factors do not explain.

## beta
cat: fin
aliases: market beta, hệ số beta, beta thị trường, beta neutral
related: capm, factor-model, linear-regression
tex: \beta_i=\frac{\Cov(r_i,r_m)}{\Var(r_m)}
vi.title: Beta
en.title: Beta
vi.short: Độ nhạy của lợi suất cổ phiếu với lợi suất thị trường.
en.short: The sensitivity of a stock's return to the market's return.
::: vi
Beta 1,5: thị trường tăng 1% thì cổ phiếu trung bình tăng 1,5%. Danh mục long beta cao, short beta thấp có rủi ro thị trường dù trung tính đô la.
::: en
A beta of 1.5: when the market rises 1%, the stock rises 1.5% on average. A book long high-beta and short low-beta names carries market risk even if dollar-neutral.

## factor-model
cat: fin
aliases: factor model, mô hình nhân tố, risk factor, nhân tố rủi ro, factors, nhân tố, factor
related: capm, fama-french, residual-return, risk-model, pca
tex: r_{i,t}=\sum_k \beta_{i,k}f_{k,t}+\varepsilon_{i,t}
vi.title: Mô hình nhân tố
en.title: Factor model
vi.short: Phân tách lợi suất cổ phiếu thành phần chung (nhân tố) và phần riêng.
en.short: Splits stock returns into common (factor) parts and a specific part.
::: vi
Nhân tố có thể là kinh tế (thị trường, ngành, quy mô, giá trị, momentum) hoặc thống kê (thành phần chính PCA). Alpha tốt thường có lợi suất riêng $\varepsilon$ dự báo được, không chỉ là phơi nhiễm với nhân tố đã biết.
::: en
Factors can be economic (market, industry, size, value, momentum) or statistical (PCA components). A good alpha predicts the specific part $\varepsilon$, not just exposure to known factors.

## fama-french
cat: fin
aliases: fama french, fama-french factors, smb, hml, ba nhân tố fama french, five-factor
related: factor-model, capm, value-factor
vi.title: Nhân tố Fama–French
en.title: Fama–French factors
vi.short: Các nhân tố thị trường, quy mô (SMB), giá trị (HML) và sau này lợi nhuận, đầu tư.
en.short: Market, size (SMB), value (HML), later profitability and investment factors.
::: vi
Mô hình ba nhân tố (1993) và năm nhân tố (2015) là chuẩn mực trong nghiên cứu học thuật. Một alpha mới nên được kiểm tra xem có phải chỉ là các nhân tố này viết lại hay không.
::: en
The three-factor (1993) and five-factor (2015) models are academic standards. A new alpha should be checked for being these factors in disguise.

## value-factor
cat: fin
aliases: value factor, book to market, book-to-market, p/e, pe ratio, earnings yield, định giá, valuation, value investing, nhân tố giá trị
related: fundamental-data, fama-french
vi.title: Nhân tố giá trị (value)
en.title: Value factor
vi.short: Cổ phiếu “rẻ” so với cơ bản (giá trị sổ sách, lợi nhuận) có xu hướng sinh lời tốt hơn dài hạn.
en.short: Stocks cheap relative to fundamentals (book value, earnings) tend to earn more over time.
::: vi
Tín hiệu định giá thay đổi chậm nên turnover thấp. Trên BRAIN, ý tưởng kiểu `rank(earnings / cap)` là dạng giá trị; tên trường cụ thể hãy tra trong Data Explorer.
::: en
Valuation signals change slowly, so turnover is low. On BRAIN an idea like `rank(earnings / cap)` is a value signal; look up the exact field names in the Data Explorer.

## fundamental-data
cat: fin
aliases: fundamentals, dữ liệu cơ bản, financial statements, báo cáo tài chính, balance sheet, income statement, bảng cân đối kế toán, eps, earnings
related: reporting-lag, point-in-time, value-factor
vi.title: Dữ liệu cơ bản (fundamentals)
en.title: Fundamental data
vi.short: Số liệu từ báo cáo tài chính: doanh thu, lợi nhuận, tài sản, nợ, dòng tiền.
en.short: Numbers from financial statements: revenue, earnings, assets, debt, cash flow.
::: vi
Cập nhật theo quý, nên giữa các kỳ báo cáo giá trị đứng yên. Tỷ số (lợi nhuận/vốn hoá, nợ/tài sản) so sánh được giữa các công ty tốt hơn số tuyệt đối.
::: en
Updated quarterly, so values sit still between reports. Ratios (earnings/cap, debt/assets) compare across firms better than absolute numbers.

## reporting-lag
cat: fin
aliases: reporting lag, độ trễ công bố, announcement date, ngày công bố, release date
related: point-in-time, look-ahead-bias, fundamental-data
vi.title: Độ trễ công bố
en.title: Reporting lag
vi.short: Khoảng thời gian giữa ngày kết thúc kỳ báo cáo và ngày số liệu thật sự được công bố.
en.short: The gap between a reporting period's end and the date numbers are actually released.
::: vi
Quý kết thúc 31/3 nhưng báo cáo có thể ra cuối tháng 4 hoặc tháng 5. Gắn số liệu vào ngày 31/3 là nhìn trước tương lai hơn một tháng.
::: en
A quarter ends on 31 March but the report may arrive in late April or May. Stamping the numbers on 31 March looks more than a month into the future.

## cross-section
cat: fin
aliases: cross-section, cross section, cross-sectional, lát cắt ngang, theo lát cắt ngang, mặt cắt ngang
related: panel-data, rank-operator, neutralization
vi.title: Lát cắt ngang (cross-section)
en.title: Cross-section
vi.short: Tất cả cổ phiếu tại cùng một thời điểm; so sánh “ngang” giữa các cổ phiếu.
en.short: All stocks at one point in time; comparing stocks side by side.
::: vi
Phép toán theo lát cắt ngang (`rank`, `zscore`, `group_neutralize`) so sánh cổ phiếu với nhau trong cùng ngày. Phép toán chuỗi thời gian (`ts_*`) so sánh một cổ phiếu với quá khứ của chính nó. Phần lớn alpha BRAIN kết hợp cả hai.
::: en
Cross-sectional operations (`rank`, `zscore`, `group_neutralize`) compare stocks on the same day. Time-series operations (`ts_*`) compare a stock with its own past. Most BRAIN alphas combine both.

## panel-data
cat: fin
aliases: panel data, dữ liệu bảng, dữ liệu panel, date x stock, ngày x cổ phiếu, matrix of dates and stocks
related: cross-section, wide-long-format, dataframe
vi.title: Dữ liệu bảng (panel data)
en.title: Panel data
vi.short: Dữ liệu theo hai chiều: thời gian × cổ phiếu.
en.short: Data along two axes: time × stock.
::: vi
Ký hiệu $x_{i,t}$: cổ phiếu $i$, ngày $t$. Mỗi biểu thức BRAIN nhận các bảng như vậy và trả ra một bảng trọng số cùng kích thước.
::: en
Notation $x_{i,t}$: stock $i$, day $t$. Every BRAIN expression takes such panels and returns a weight panel of the same shape.

## forward-return
cat: fin
aliases: forward return, future return, next-day return, lợi suất tương lai, lợi suất ngày mai, lợi suất kỳ tới, forward returns
related: label, look-ahead-bias, information-coefficient
tex: r_{i,t+1}=\frac{P_{i,t+1}}{P_{i,t}}-1
vi.title: Lợi suất tương lai (forward return)
en.title: Forward return
vi.short: Lợi suất từ thời điểm ra tín hiệu đến kỳ sau; thứ alpha cố gắng dự báo.
en.short: The return from signal time to a later time; what an alpha tries to predict.
::: vi
Trong pandas: `returns.shift(-1)`. Chỉ dùng để đánh giá (IC, PnL), không bao giờ dùng làm đầu vào tín hiệu.
::: en
In pandas: `returns.shift(-1)`. Use it only for evaluation (IC, PnL), never as a signal input.

## winsorization
cat: fin
aliases: winsorize, winsorise, winsorization, cắt đuôi, truncate outliers, clip, clipping
related: outlier, truncation, z-score
vi.title: Winsorize (cắt đuôi)
en.title: Winsorization
vi.short: Thay giá trị vượt ngưỡng phân vị (ví dụ 1% và 99%) bằng chính ngưỡng đó.
en.short: Replace values beyond chosen percentiles (e.g. 1% and 99%) with those percentiles.
::: vi
Giữ thứ tự gần như nguyên vẹn nhưng loại bỏ ảnh hưởng của giá trị cực đoan. Khác với `truncation` trên BRAIN, vốn giới hạn **trọng số** tối đa của từng cổ phiếu sau khi tính alpha.
::: en
Keeps order nearly intact while removing the influence of extremes. Different from BRAIN's `truncation`, which caps each stock's **weight** after the alpha is computed.

## transaction-cost
cat: fin
aliases: transaction cost, transaction costs, phí giao dịch, chi phí giao dịch, slippage, market impact, tác động giá, spread, bid-ask spread
related: turnover, liquidity, margin
vi.title: Chi phí giao dịch
en.title: Transaction cost
vi.short: Phí, chênh lệch mua–bán và tác động giá khi giao dịch.
en.short: Fees, bid–ask spread and price impact paid when trading.
::: vi
Chi phí tỷ lệ với khối lượng giao dịch, tức với turnover. Alpha có Sharpe trước phí cao nhưng turnover rất cao có thể lỗ sau phí. Margin (lãi trên mỗi đô la giao dịch) cho biết alpha “chịu” được bao nhiêu chi phí.
::: en
Costs scale with trading, i.e. with turnover. A high pre-cost Sharpe with very high turnover can lose money after costs. Margin (profit per dollar traded) tells how much cost an alpha can absorb.

## pnl
cat: fin
aliases: profit and loss, lãi lỗ, lãi/lỗ, p&l, pnl curve, đường pnl
related: f-pnl, sharpe-ratio, drawdown
vi.title: PnL (lãi/lỗ)
en.title: PnL (profit and loss)
vi.short: Tiền lãi hoặc lỗ của danh mục theo từng ngày; đường PnL cộng dồn là thứ đầu tiên cần nhìn.
en.short: The book's daily profit or loss; the cumulative PnL curve is the first thing to look at.
::: vi
Đường PnL tốt đi lên đều, không phụ thuộc vào vài ngày đột biến. PnL dồn hết vào một năm hoặc một sự kiện là dấu hiệu alpha không bền.
::: en
A good PnL curve rises steadily, not on a few spikes. PnL concentrated in one year or one event signals a fragile alpha.
