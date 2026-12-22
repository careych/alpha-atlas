---
id: math-matrices
module: m2
order: 2
minutes: 30
terms: matrix, matrix-multiplication, eigenvalue, covariance-matrix, pca
vi.title: Ma trận, trị riêng và ma trận hiệp phương sai
en.title: Matrices, eigenvalues and the covariance matrix
vi.summary: Ma trận hiệp phương sai mô tả rủi ro của cả danh mục; trị riêng và vector riêng của nó cho thấy “thị trường” và các nhân tố ẩn.
en.summary: The covariance matrix describes the risk of a whole book; its eigenvalues and eigenvectors reveal "the market" and hidden factors.
---
::: vi
## 1. Bản chất

Bảng lợi suất ngày × cổ phiếu là một ma trận $R\in\R^{T\times N}$. Từ nó ta xây **ma trận hiệp phương sai** $\Sigma\in\R^{N\times N}$, chứa mọi cặp hiệp phương sai giữa các cổ phiếu. Ma trận này trả lời câu hỏi quan trọng nhất về rủi ro: danh mục trọng số $w$ dao động bao nhiêu?

## 2. Cách hoạt động

- **Nhân ma trận** $AB$: mỗi phần tử là tích vô hướng của một hàng $A$ với một cột $B$.
- **Chuyển vị** $A^\top$ và **nghịch đảo** $A^{-1}$ (với $AA^{-1}=I$).
- **Trị riêng / vector riêng**: $\Sigma v=\lambda v$. Hướng $v$ chỉ bị co giãn hệ số $\lambda$.

Với $\Sigma$ của lợi suất cổ phiếu, vector riêng lớn nhất thường có mọi thành phần cùng dấu: đó là “thị trường”, khi mọi cổ phiếu cùng lên xuống. Trị riêng của nó lớn hơn nhiều các trị riêng còn lại.

## 3. Toán

Ma trận hiệp phương sai mẫu (với $\tilde R$ là $R$ đã trừ trung bình mỗi cột):

$$\Sigma=\frac{1}{T-1}\tilde R^\top\tilde R$$

Phương sai danh mục:

$$[[f-portfolio-variance]] \sigma_p^2=w^\top\Sigma w=\sum_i\sum_j w_iw_j\Sigma_{ij}$$

Phân rã trị riêng của ma trận đối xứng: $\Sigma=V\Lambda V^\top$, $V$ trực giao, $\Lambda$ chéo. Tổng các trị riêng bằng tổng phương sai: $\sum_k\lambda_k=\operatorname{tr}(\Sigma)$.

Khi $N$ lớn so với $T$ (3000 cổ phiếu, 500 ngày), $\Sigma$ ước lượng được có hạng tối đa $T-1<N$, tức **không khả nghịch**. Đó là lý do cần mô hình nhân tố hoặc co hệ số.

## 4. Python

```python
import numpy as np

rng = np.random.default_rng(2)
T, N = 500, 50
market = rng.normal(0, 0.01, size=(T, 1))                 # one common factor
R = market @ np.ones((1, N)) + rng.normal(0, 0.015, size=(T, N))

Sigma = np.cov(R, rowvar=False)                           # N x N
vals, vecs = np.linalg.eigh(Sigma)                        # ascending order
top = vecs[:, -1]
print("share of variance in top eigenvalue:", round(vals[-1] / vals.sum(), 3))
print("top eigenvector all same sign:", bool(np.all(top > 0) or np.all(top < 0)))

w_long_only = np.full(N, 1 / N)
w_neutral = np.r_[np.full(N // 2, 1 / N), np.full(N - N // 2, -1 / N)]
for name, w in [("long only", w_long_only), ("neutral", w_neutral)]:
    print(name, "daily vol:", round(float(np.sqrt(w @ Sigma @ w)), 5))

big = rng.normal(size=(100, 300))                         # T < N
print("rank:", np.linalg.matrix_rank(np.cov(big, rowvar=False)), "of", 300)
```

Danh mục long-only gánh gần như toàn bộ rủi ro thị trường; danh mục trung tính loại được phần đó nên biến động thấp hơn hẳn với cùng gross.

## 5. Kết nối với BRAIN

- Trung hoà thị trường trên BRAIN loại bỏ phơi nhiễm theo hướng “thị trường”, gần với vector riêng lớn nhất.
- Trung hoà ngành loại bỏ các hướng gắn với ngành.
- Kết hợp nhiều alpha (bài 8.5) dùng chính công thức $w^\top\Sigma w$, với $\Sigma$ là ma trận hiệp phương sai của PnL các alpha.

```brain
group_neutralize(rank(-ts_delta(close, 5)), subindustry)
```

## 6. Bẫy thường gặp

- Nghịch đảo $\Sigma$ ước lượng từ ít dữ liệu: sai số khuếch đại cực mạnh, tối ưu danh mục ra trọng số vô lý.
- Nhầm “hạng ma trận” với toán tử `rank()`.
- `np.cov` mặc định coi **hàng** là biến; với bảng ngày × cổ phiếu cần `rowvar=False`.

## 7. Kiểm tra nhanh

```quiz
? Với 3000 cổ phiếu và 500 ngày dữ liệu, ma trận hiệp phương sai mẫu có khả nghịch không?
- Có, luôn khả nghịch
+ Không, hạng tối đa là 499 < 3000
- Chỉ khả nghịch khi trung hoà thị trường
> Σ được xây từ T−1 bậc tự do, nên hạng không vượt quá T−1.

? Vector riêng lớn nhất của ma trận hiệp phương sai lợi suất cổ phiếu thường đại diện cho gì?
+ Thị trường chung: mọi cổ phiếu cùng lên xuống
- Cổ phiếu có volatility cao nhất
- Ngành ngân hàng
> Phần lớn phương sai chung đến từ việc cả thị trường cùng biến động.

? Công thức phương sai của danh mục trọng số w là gì?
- $w\cdot w$
+ $w^\top\Sigma w$
- $\Sigma w$
> Dạng toàn phương gom phương sai từng tài sản và mọi cặp hiệp phương sai.
```

## 8. Đọc thêm

- [MIT 18.06 Linear Algebra](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/): bài về trị riêng và ma trận đối xứng.
- [Mathematics for Machine Learning](https://mml-book.github.io/), chương 4 (matrix decompositions).
- [Machine Learning cơ bản](https://machinelearningcoban.com/): các bài về PCA bằng tiếng Việt.
::: en
## 1. Core idea

A date × stock return table is a matrix $R\in\R^{T\times N}$. From it we build the **covariance matrix** $\Sigma\in\R^{N\times N}$, holding the covariance of every pair of stocks. It answers the most important risk question: how much does a book with weights $w$ fluctuate?

## 2. How it works

- **Matrix product** $AB$: each entry is the dot product of a row of $A$ with a column of $B$.
- **Transpose** $A^\top$ and **inverse** $A^{-1}$ (with $AA^{-1}=I$).
- **Eigenvalues / eigenvectors**: $\Sigma v=\lambda v$. Direction $v$ is only stretched by $\lambda$.

For a stock-return $\Sigma$, the top eigenvector usually has all components of the same sign: it is "the market", all stocks moving together. Its eigenvalue dwarfs the rest.

## 3. Mathematics

Sample covariance matrix (with $\tilde R$ the column-de-meaned $R$):

$$\Sigma=\frac{1}{T-1}\tilde R^\top\tilde R$$

Portfolio variance:

$$[[f-portfolio-variance]] \sigma_p^2=w^\top\Sigma w=\sum_i\sum_j w_iw_j\Sigma_{ij}$$

Eigendecomposition of a symmetric matrix: $\Sigma=V\Lambda V^\top$, $V$ orthogonal, $\Lambda$ diagonal. The eigenvalues add up to the total variance: $\sum_k\lambda_k=\operatorname{tr}(\Sigma)$.

When $N$ is large relative to $T$ (3000 stocks, 500 days), the estimated $\Sigma$ has rank at most $T-1<N$, so it is **not invertible**. Hence factor models and shrinkage.

## 4. Python

```python
import numpy as np

rng = np.random.default_rng(2)
T, N = 500, 50
market = rng.normal(0, 0.01, size=(T, 1))                 # one common factor
R = market @ np.ones((1, N)) + rng.normal(0, 0.015, size=(T, N))

Sigma = np.cov(R, rowvar=False)                           # N x N
vals, vecs = np.linalg.eigh(Sigma)                        # ascending order
top = vecs[:, -1]
print("share of variance in top eigenvalue:", round(vals[-1] / vals.sum(), 3))
print("top eigenvector all same sign:", bool(np.all(top > 0) or np.all(top < 0)))

w_long_only = np.full(N, 1 / N)
w_neutral = np.r_[np.full(N // 2, 1 / N), np.full(N - N // 2, -1 / N)]
for name, w in [("long only", w_long_only), ("neutral", w_neutral)]:
    print(name, "daily vol:", round(float(np.sqrt(w @ Sigma @ w)), 5))

big = rng.normal(size=(100, 300))                         # T < N
print("rank:", np.linalg.matrix_rank(np.cov(big, rowvar=False)), "of", 300)
```

The long-only book carries almost all the market risk; the neutral book removes it and is far less volatile at the same gross.

## 5. BRAIN connection

- Market neutralization on BRAIN removes exposure along the "market" direction, close to the top eigenvector.
- Industry neutralization removes industry-linked directions.
- Combining alphas (lesson 8.5) uses the same $w^\top\Sigma w$, with $\Sigma$ the covariance of the alphas' PnL.

```brain
group_neutralize(rank(-ts_delta(close, 5)), subindustry)
```

## 6. Pitfalls

- Inverting a $\Sigma$ estimated from little data: errors explode and optimized weights become absurd.
- Confusing "matrix rank" with the `rank()` operator.
- `np.cov` treats **rows** as variables by default; for a date × stock table pass `rowvar=False`.

## 7. Quick check

```quiz
? With 3000 stocks and 500 days, is the sample covariance matrix invertible?
- Yes, always
+ No, its rank is at most 499 < 3000
- Only after market neutralization
> Σ is built from T−1 degrees of freedom, so its rank cannot exceed T−1.

? What does the top eigenvector of a stock-return covariance matrix usually represent?
+ The common market: all stocks moving together
- The most volatile stock
- The banking sector
> Most shared variance comes from the whole market moving together.

? What is the variance of a book with weights w?
- $w\cdot w$
+ $w^\top\Sigma w$
- $\Sigma w$
> The quadratic form collects each asset's variance and every pairwise covariance.
```

## 8. Further reading

- [MIT 18.06 Linear Algebra](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/): lectures on eigenvalues and symmetric matrices.
- [Mathematics for Machine Learning](https://mml-book.github.io/), chapter 4 (matrix decompositions).
- [Machine Learning cơ bản](https://machinelearningcoban.com/): PCA posts in Vietnamese.
