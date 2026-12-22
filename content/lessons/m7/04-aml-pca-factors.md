---
id: aml-pca-factors
module: m7
order: 4
minutes: 35
terms: pca, eigenvalue, covariance-matrix, factor-model, residual-return, mean-reversion
vi.title: PCA, nhân tố thống kê và lợi suất phần dư
en.title: PCA, statistical factors and residual returns
vi.summary: Dùng PCA để tìm các nhân tố ẩn trong lợi suất cổ phiếu, tách phần chung khỏi phần riêng, và xây tín hiệu đảo chiều trên phần dư (ý tưởng của stat-arb).
en.summary: Use PCA to find hidden factors in stock returns, split the common part from the specific part, and build a reversal signal on residuals (the stat-arb idea).
---
::: vi
## 1. Bản chất

PCA tìm các **hướng** trong không gian lợi suất giải thích nhiều phương sai nhất. Với cổ phiếu, thành phần thứ nhất gần như luôn là “thị trường”, các thành phần sau thường giống ngành hoặc phong cách. Chúng là **nhân tố thống kê**: không cần biết trước ngành hay quy mô, dữ liệu tự cho biết.

Sau khi loại vài thành phần đầu, phần còn lại là **lợi suất phần dư**: chuyển động riêng của từng cổ phiếu so với “nhóm tương tự” của nó. Đảo chiều trên phần dư là ý tưởng của stat-arb kiểu Avellaneda–Lee mà 101 Formulaic Alphas có nhắc tới trong tài liệu tham khảo.

## 2. Cách hoạt động

1. Lấy cửa sổ lợi suất quá khứ $R\in\R^{T\times N}$ (ví dụ 250 ngày), chuẩn hoá từng cột.
2. Tính ma trận tương quan hoặc hiệp phương sai, phân rã trị riêng.
3. Giữ $K$ vector riêng lớn nhất làm nhân tố.
4. Mỗi ngày, hồi quy lợi suất của mọi cổ phiếu lên $K$ nhân tố đó; phần dư là lợi suất riêng.
5. Tín hiệu: đảo chiều phần dư tích luỹ vài ngày gần đây.

Cửa sổ ước lượng phải nằm **trước** ngày dùng tín hiệu.

## 3. Toán

$$\Sigma=V\Lambda V^\top,\qquad \lambda_1\ge\lambda_2\ge\dots$$

Tỷ lệ phương sai giải thích bởi $K$ thành phần đầu: $\sum_{k\le K}\lambda_k/\sum_k\lambda_k$.

Lợi suất phần dư ngày $t$ (với $V_K$ là $K$ vector riêng đầu):

$$u_t=r_t-V_K\big(V_K^\top V_K\big)^{-1}V_K^\top r_t=\big(I-V_KV_K^\top\big)r_t$$

(vì $V_K$ trực chuẩn). Đây là hình chiếu của $r_t$ lên phần bù trực giao của không gian nhân tố.

## 4. Python

```python
import numpy as np

rng = np.random.default_rng(38)
T, N, K = 1000, 200, 3
loadings = rng.normal(size=(N, K)) * [1.0, 0.6, 0.4]
loadings[:, 0] = np.abs(loadings[:, 0]) + 0.5                         # factor 1 ~ "market"
F = rng.normal(0, 0.01, size=(T, K))
shock = rng.normal(0, 0.015, size=(T + 1, N))
idio = shock[1:] - 0.15 * shock[:-1]                                  # residuals mean-revert a little
R = F @ loadings.T + idio

est = R[:500]                                                          # estimation window (past only)
C = np.corrcoef(est, rowvar=False)
vals, vecs = np.linalg.eigh(C)
vals, vecs = vals[::-1], vecs[:, ::-1]
print("variance explained by top 3:", round(vals[:3].sum() / vals.sum(), 3))
print("top eigenvector all one sign:", bool(np.all(vecs[:, 0] > 0) or np.all(vecs[:, 0] < 0)))

V = vecs[:, :K]
Z = (R - est.mean(axis=0)) / est.std(axis=0)
U = Z - Z @ V @ V.T                                                    # residuals in standardized units
test = slice(500, T - 1)
ic_raw = [np.corrcoef(-Z[t], Z[t + 1])[0, 1] for t in range(500, T - 1)]
ic_res = [np.corrcoef(-U[t], U[t + 1])[0, 1] for t in range(500, T - 1)]
print("reversal IC on raw returns     :", round(np.mean(ic_raw), 4))
print("reversal IC on PCA residuals   :", round(np.mean(ic_res), 4))
```

Đảo chiều trên phần dư mạnh hơn trên lợi suất thô vì nhiễu từ nhân tố chung (không đảo chiều) đã bị loại bỏ.

## 5. Kết nối với BRAIN

Trên BRAIN, trung hoà theo nhóm là phiên bản “nhân tố đã biết” của ý tưởng này: trừ trung bình phân ngành gần giống loại bỏ nhân tố ngành.

```brain
group_neutralize(-ts_sum(returns, 3), subindustry)
```

Biểu thức trên là đảo chiều 3 ngày trên lợi suất đã loại bỏ phần chung của phân ngành: họ hàng gần của stat-arb trên phần dư PCA.

## 6. Bẫy thường gặp

- Ước lượng PCA trên toàn giai đoạn rồi dùng cho quá khứ: nhìn trước.
- Chọn $K$ quá lớn: phần dư chỉ còn nhiễu; quá nhỏ: phần dư còn chứa nhân tố.
- Dấu của vector riêng là tuỳ ý: đừng diễn giải dấu, chỉ diễn giải tỷ lệ tương đối.
- Nhân tố thống kê không ổn định theo thời gian: ước lượng lại định kỳ.

## 7. Kiểm tra nhanh

```quiz
? Thành phần chính thứ nhất của lợi suất cổ phiếu thường đại diện cho gì?
+ Thị trường chung
- Cổ phiếu lớn nhất
- Nhiễu
> Mọi cổ phiếu cùng chịu tác động thị trường, nên đó là hướng có phương sai lớn nhất.

? Vì sao đảo chiều trên phần dư thường mạnh hơn trên lợi suất thô?
+ Vì phần nhân tố chung (không đảo chiều) đã bị loại, chỉ còn phần riêng có tính đảo chiều
- Vì phần dư có phương sai lớn hơn
- Vì PCA tự tạo ra alpha
> Loại bỏ nhiễu chung làm tín hiệu đảo chiều sạch hơn.

? Cửa sổ ước lượng PCA phải thoả điều kiện gì?
- Bao gồm cả ngày dùng tín hiệu
+ Nằm hoàn toàn trước ngày dùng tín hiệu
- Dài ít nhất 10 năm
> Dùng dữ liệu tương lai để ước lượng nhân tố là nhìn trước.
```

## 8. Đọc thêm

- [Machine Learning cơ bản](https://machinelearningcoban.com/): loạt bài PCA (tiếng Việt).
- [Mathematics for Machine Learning](https://mml-book.github.io/), chương 10 (PCA).
- [MIT 18.S096](https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/): bài về mô hình nhân tố.
::: en
## 1. Core idea

PCA finds the **directions** in return space that explain the most variance. For stocks, the first component is almost always "the market", and later ones often resemble industries or styles. They are **statistical factors**: no prior knowledge of industry or size is needed; the data reveals them.

After removing the top components, what remains are **residual returns**: each stock's own move relative to its "look-alikes". Reversal on residuals is the Avellaneda–Lee style stat-arb idea, which 101 Formulaic Alphas cites among its references.

## 2. How it works

1. Take a past window of returns $R\in\R^{T\times N}$ (e.g. 250 days) and standardize each column.
2. Compute the correlation or covariance matrix and its eigendecomposition.
3. Keep the top $K$ eigenvectors as factors.
4. Each day, regress all stocks' returns on those $K$ factors; the residual is the specific return.
5. Signal: reverse the cumulative residual of the last few days.

The estimation window must lie **before** the day the signal is used.

## 3. Mathematics

$$\Sigma=V\Lambda V^\top,\qquad \lambda_1\ge\lambda_2\ge\dots$$

Share of variance explained by the top $K$ components: $\sum_{k\le K}\lambda_k/\sum_k\lambda_k$.

Residual return on day $t$ (with $V_K$ the top $K$ eigenvectors):

$$u_t=r_t-V_K\big(V_K^\top V_K\big)^{-1}V_K^\top r_t=\big(I-V_KV_K^\top\big)r_t$$

(since $V_K$ is orthonormal). It is the projection of $r_t$ onto the orthogonal complement of the factor space.

## 4. Python

```python
import numpy as np

rng = np.random.default_rng(38)
T, N, K = 1000, 200, 3
loadings = rng.normal(size=(N, K)) * [1.0, 0.6, 0.4]
loadings[:, 0] = np.abs(loadings[:, 0]) + 0.5                         # factor 1 ~ "market"
F = rng.normal(0, 0.01, size=(T, K))
shock = rng.normal(0, 0.015, size=(T + 1, N))
idio = shock[1:] - 0.15 * shock[:-1]                                  # residuals mean-revert a little
R = F @ loadings.T + idio

est = R[:500]                                                          # estimation window (past only)
C = np.corrcoef(est, rowvar=False)
vals, vecs = np.linalg.eigh(C)
vals, vecs = vals[::-1], vecs[:, ::-1]
print("variance explained by top 3:", round(vals[:3].sum() / vals.sum(), 3))
print("top eigenvector all one sign:", bool(np.all(vecs[:, 0] > 0) or np.all(vecs[:, 0] < 0)))

V = vecs[:, :K]
Z = (R - est.mean(axis=0)) / est.std(axis=0)
U = Z - Z @ V @ V.T                                                    # residuals in standardized units
test = slice(500, T - 1)
ic_raw = [np.corrcoef(-Z[t], Z[t + 1])[0, 1] for t in range(500, T - 1)]
ic_res = [np.corrcoef(-U[t], U[t + 1])[0, 1] for t in range(500, T - 1)]
print("reversal IC on raw returns     :", round(np.mean(ic_raw), 4))
print("reversal IC on PCA residuals   :", round(np.mean(ic_res), 4))
```

Reversal on residuals is stronger than on raw returns because the noise from common factors (which do not reverse) has been removed.

## 5. BRAIN connection

On BRAIN, group neutralization is the "known factors" version of this idea: subtracting the subindustry mean roughly removes the industry factor.

```brain
group_neutralize(-ts_sum(returns, 3), subindustry)
```

This is 3-day reversal on returns with the subindustry's common part removed: a close relative of stat-arb on PCA residuals.

## 6. Pitfalls

- Estimating PCA on the full period and using it in the past: look-ahead.
- $K$ too large: residuals become pure noise; too small: residuals still contain factors.
- Eigenvector signs are arbitrary: interpret relative loadings, not signs.
- Statistical factors drift over time: re-estimate periodically.

## 7. Quick check

```quiz
? What does the first principal component of stock returns usually represent?
+ The overall market
- The largest stock
- Noise
> Every stock is moved by the market, so it is the highest-variance direction.

? Why is reversal on residuals usually stronger than on raw returns?
+ The common factor part (which does not reverse) is removed, leaving the reverting specific part
- Residuals have higher variance
- PCA creates alpha by itself
> Removing common noise cleans up the reversal signal.

? What must the PCA estimation window satisfy?
- Include the day the signal is used
+ Lie entirely before the day the signal is used
- Span at least 10 years
> Estimating factors with future data is look-ahead.
```

## 8. Further reading

- [Machine Learning cơ bản](https://machinelearningcoban.com/): the PCA series (Vietnamese).
- [Mathematics for Machine Learning](https://mml-book.github.io/), chapter 10 (PCA).
- [MIT 18.S096](https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/): factor model lectures.
