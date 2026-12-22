# Python glossary

## numpy-array
cat: python
aliases: numpy, ndarray, np.array, numpy array, mảng numpy
related: vectorization, broadcasting, nan-value
links: NumPy docs|https://numpy.org/doc/stable/user/absolute_beginners.html
vi.title: Mảng NumPy (ndarray)
en.title: NumPy array (ndarray)
vi.short: Mảng nhiều chiều cùng kiểu dữ liệu, lưu liên tục trong bộ nhớ, tính toán nhanh bằng C.
en.short: A multi-dimensional, single-dtype array stored contiguously and computed in C.
::: vi
`shape` cho biết kích thước, ví dụ `(252, 3000)` là 252 ngày × 3000 cổ phiếu. Tham số `axis` chọn chiều để tính: `axis=0` gộp theo ngày (mỗi cổ phiếu một kết quả), `axis=1` gộp theo cổ phiếu (mỗi ngày một kết quả, tức lát cắt ngang).
::: en
`shape` gives the size, e.g. `(252, 3000)` is 252 days × 3000 stocks. `axis` picks the dimension to reduce: `axis=0` collapses days (one result per stock), `axis=1` collapses stocks (one result per day, the cross-section).

## vectorization
cat: python
aliases: vectorized, vectorised, vector hoá, vectơ hoá, vector hóa
related: numpy-array, broadcasting
vi.title: Vector hoá
en.title: Vectorization
vi.short: Viết phép tính trên cả mảng thay vì vòng lặp Python từng phần tử.
en.short: Expressing computation over whole arrays instead of Python loops over elements.
::: vi
`(close / close.shift(1) - 1)` trên DataFrame 252 × 3000 chạy nhanh hơn vòng lặp lồng nhau hàng trăm lần. Biểu thức BRAIN cũng “vector hoá” theo cách nghĩ: bạn viết một công thức, nền tảng áp dụng cho mọi cổ phiếu và mọi ngày.
::: en
`(close / close.shift(1) - 1)` on a 252 × 3000 DataFrame runs hundreds of times faster than nested loops. BRAIN expressions are vectorized in spirit: you write one formula and the platform applies it to every stock and day.

## broadcasting
cat: python
aliases: broadcast, lan truyền kích thước
related: numpy-array, vectorization
vi.title: Broadcasting
en.title: Broadcasting
vi.short: Quy tắc NumPy tự “kéo dãn” mảng nhỏ để khớp kích thước mảng lớn khi tính toán.
en.short: NumPy's rule for stretching a smaller array to match a larger one in arithmetic.
::: vi
`X - X.mean(axis=1, keepdims=True)` trừ trung bình của từng ngày khỏi mọi cổ phiếu ngày đó: mảng `(252, 1)` được kéo thành `(252, 3000)`. Đây là trung hoà thị trường bằng một dòng code.
::: en
`X - X.mean(axis=1, keepdims=True)` subtracts each day's mean from every stock that day: the `(252, 1)` array stretches to `(252, 3000)`. That is market neutralization in one line.

## nan-value
cat: python
aliases: nan, NaN, missing value, giá trị thiếu, dữ liệu thiếu, missing data, np.nan
related: numpy-array, dataframe
vi.title: NaN (giá trị thiếu)
en.title: NaN (missing value)
vi.short: “Not a Number”: đánh dấu dữ liệu không có; lan truyền qua mọi phép tính.
en.short: "Not a Number": marks missing data and propagates through arithmetic.
::: vi
Cổ phiếu mới niêm yết, ngày ngừng giao dịch, dữ liệu cơ bản chỉ có theo quý đều tạo ra NaN. `np.nanmean` bỏ qua NaN; pandas mặc định bỏ qua NaN trong `mean`, `rank`, `corr`. Trên BRAIN, cổ phiếu có alpha NaN không được phân bổ vốn; các toán tử như `ts_backfill` dùng để lấp dữ liệu thưa.
::: en
New listings, trading halts and quarterly fundamentals all create NaNs. `np.nanmean` skips them; pandas skips NaN by default in `mean`, `rank`, `corr`. On BRAIN, stocks with a NaN alpha get no capital; operators such as `ts_backfill` fill sparse data.

## dataframe
cat: python
aliases: pandas, data frame, pd.DataFrame, dataframes, pandas dataframe
related: series, datetime-index, groupby
links: Python for Data Analysis|https://wesmckinney.com/book/
vi.title: pandas DataFrame
en.title: pandas DataFrame
vi.short: Bảng hai chiều có nhãn hàng (index) và nhãn cột; cấu trúc chính để làm dữ liệu.
en.short: A two-dimensional labelled table with a row index and column labels.
::: vi
Dạng chuẩn cho nghiên cứu alpha: index là ngày, cột là mã cổ phiếu, mỗi ô là một giá trị (giá, khối lượng, alpha). Phép toán giữa hai DataFrame tự căn theo nhãn, nên ngày và mã luôn khớp đúng.
::: en
The standard alpha-research layout: dates as the index, tickers as columns, one value per cell (price, volume, alpha). Arithmetic between DataFrames aligns on labels, so dates and tickers always line up.

## series
cat: python
aliases: pandas series, pd.Series
related: dataframe
vi.title: pandas Series
en.title: pandas Series
vi.short: Mảng một chiều có nhãn; một cột (hoặc một hàng) của DataFrame.
en.short: A labelled one-dimensional array; one column (or row) of a DataFrame.
::: vi
Lấy một hàng của bảng ngày × cổ phiếu (`df.loc["2024-03-01"]`) được Series các cổ phiếu của ngày đó, tức một lát cắt ngang.
::: en
Take one row of a date × stock table (`df.loc["2024-03-01"]`) and you get a Series of that day's stocks: one cross-section.

## datetime-index
cat: python
aliases: datetimeindex, date index, chỉ mục thời gian, pd.date_range, bdate_range
related: dataframe, shift
vi.title: DatetimeIndex
en.title: DatetimeIndex
vi.short: Index kiểu ngày giờ của pandas, cho phép cắt theo ngày, resample và dịch thời gian.
en.short: pandas' date-time index; enables date slicing, resampling and time shifts.
::: vi
`pd.bdate_range("2024-01-01", periods=252)` tạo 252 ngày làm việc. `df.loc["2024-03"]` lấy cả tháng 3. `df.resample("W").last()` lấy giá cuối tuần.
::: en
`pd.bdate_range("2024-01-01", periods=252)` makes 252 business days. `df.loc["2024-03"]` selects March. `df.resample("W").last()` takes weekly closes.

## shift
cat: python
aliases: .shift, shift(1), shift(-1), dịch thời gian, delay operator
related: lag, look-ahead-bias, ts-delay
vi.title: shift (dịch theo thời gian)
en.title: shift
vi.short: Dịch dữ liệu lên hoặc xuống theo index; nguồn gốc của mọi lỗi nhìn trước tương lai.
en.short: Moves data up or down the index; the source of every look-ahead bug.
::: vi
- `x.shift(1)`: giá trị **hôm qua** đặt vào hàng hôm nay. An toàn để làm đặc trưng.
- `r.shift(-1)`: lợi suất **ngày mai** đặt vào hàng hôm nay. Chỉ dùng làm **nhãn** để đánh giá, không bao giờ làm đầu vào.

Quy tắc: tín hiệu ở hàng $t$ chỉ được dùng thông tin đến hết ngày $t$.
::: en
- `x.shift(1)`: **yesterday's** value placed on today's row. Safe for features.
- `r.shift(-1)`: **tomorrow's** return placed on today's row. Use only as a **label** for evaluation, never as an input.

Rule: a signal on row $t$ may only use information available by the end of day $t$.

## rolling-window
cat: python
aliases: rolling, rolling window, cửa sổ trượt, moving window, .rolling, moving average, trung bình trượt
related: shift, ts-mean, ts-std-dev
links: pandas rolling|https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rolling.html
vi.title: Cửa sổ trượt (rolling window)
en.title: Rolling window
vi.short: Tính một thống kê trên d quan sát gần nhất, trượt dần theo thời gian.
en.short: Computes a statistic over the latest d observations, sliding through time.
::: vi
`close.rolling(20).mean()` là trung bình 20 ngày, tương đương `ts_mean(close, 20)` trên BRAIN. `min_periods` quy định cần bao nhiêu quan sát mới bắt đầu tính (trước đó là NaN).
::: en
`close.rolling(20).mean()` is the 20-day average, the equivalent of BRAIN's `ts_mean(close, 20)`. `min_periods` sets how many observations are needed before a value appears (NaN before).

## groupby
cat: python
aliases: group by, groupby transform, .groupby, nhóm theo
related: dataframe, group-neutralize, neutralization
vi.title: groupby
en.title: groupby
vi.short: Chia dữ liệu theo nhóm, tính riêng từng nhóm rồi ghép lại (split–apply–combine).
en.short: Split data into groups, compute per group, combine (split–apply–combine).
::: vi
`s.groupby(industry).transform(lambda v: v - v.mean())` trừ trung bình ngành khỏi từng cổ phiếu: đây chính là `group_neutralize(x, industry)` trên BRAIN cho một ngày.
::: en
`s.groupby(industry).transform(lambda v: v - v.mean())` subtracts the industry mean from each stock: BRAIN's `group_neutralize(x, industry)` for one day.

## wide-long-format
cat: python
aliases: wide format, long format, pivot, melt, stack, unstack, dạng rộng, dạng dài
related: dataframe, panel-data
vi.title: Dạng rộng và dạng dài
en.title: Wide vs long format
vi.short: Rộng: ngày × cổ phiếu; dài: mỗi hàng là (ngày, cổ phiếu, giá trị).
en.short: Wide: date × stock; long: one row per (date, stock, value).
::: vi
Dạng rộng tiện cho phép toán kiểu BRAIN (rank theo hàng, rolling theo cột). Dạng dài tiện cho ML (mỗi hàng một mẫu huấn luyện). Chuyển qua lại bằng `stack()`/`unstack()` hoặc `melt()`/`pivot()`.
::: en
Wide format suits BRAIN-style operations (rank across a row, rolling down a column). Long format suits ML (one training sample per row). Convert with `stack()`/`unstack()` or `melt()`/`pivot()`.

## uv
cat: python
aliases: uv run, uv add, uv venv, virtual environment, môi trường ảo, venv
related: jupyter-notebook
vi.title: uv (quản lý môi trường Python)
en.title: uv (Python environment manager)
vi.short: Công cụ tạo môi trường ảo và cài thư viện Python rất nhanh, khoá phiên bản trong uv.lock.
en.short: A fast tool to create virtual environments and install packages, pinning versions in uv.lock.
::: vi
`uv init` tạo dự án, `uv add numpy pandas` cài thư viện vào `.venv` của dự án, `uv run python script.py` chạy trong môi trường đó. Khoá phiên bản giúp kết quả nghiên cứu tái lập được.
::: en
`uv init` creates a project, `uv add numpy pandas` installs into the project's `.venv`, `uv run python script.py` runs inside it. Pinned versions make research reproducible.

## jupyter-notebook
cat: python
aliases: jupyter, notebook, jupyterlab, ipynb
related: uv
vi.title: Jupyter Notebook
en.title: Jupyter Notebook
vi.short: Tài liệu tương tác xen kẽ code, kết quả và ghi chú; phù hợp để khám phá dữ liệu.
en.short: An interactive document mixing code, output and notes; good for exploration.
::: vi
Dùng notebook để khám phá, nhưng chuyển hàm đã ổn định sang file `.py` có test. Cẩn thận chạy ô không theo thứ tự: biến cũ còn trong bộ nhớ dễ tạo kết quả không tái lập.
::: en
Explore in notebooks, but move stable functions into tested `.py` files. Beware running cells out of order: stale variables create irreproducible results.
