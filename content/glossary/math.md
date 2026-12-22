# Math glossary

## vector
cat: math
aliases: vectors, vector, vectơ, véc tơ, vecto
related: dot-product, norm, matrix
vi.title: Vector
en.title: Vector
vi.short: Danh sách số có thứ tự, xem như một điểm hoặc một mũi tên trong không gian n chiều.
en.short: An ordered list of numbers, seen as a point or an arrow in n-dimensional space.
::: vi
Trong nghiên cứu alpha, giá trị alpha của 3000 cổ phiếu trong một ngày là một vector trong $\R^{3000}$. Lợi suất ngày mai cũng là một vector. Toàn bộ việc đánh giá alpha là so sánh hai vector này.
::: en
In alpha research, the alpha values of 3000 stocks on one day form a vector in $\R^{3000}$. Tomorrow's returns form another. Evaluating an alpha is comparing these two vectors.

## dot-product
cat: math
aliases: dot product, inner product, tích vô hướng, tích trong, scalar product
related: vector, norm, cosine-similarity, f-dot-product
tex: a\cdot b=\sum_{i=1}^{n}a_ib_i
vi.title: Tích vô hướng (dot product)
en.title: Dot product
vi.short: Tổng tích từng cặp thành phần; lớn khi hai vector cùng hướng.
en.short: The sum of component-wise products; large when two vectors point the same way.
::: vi
PnL một ngày của danh mục là $w\cdot r$: trọng số nhân lợi suất rồi cộng lại. Nếu $w$ và $r$ vuông góc ($w\cdot r=0$), danh mục hoà vốn.
::: en
A portfolio's one-day PnL is $w\cdot r$: weights times returns, summed. If $w$ and $r$ are orthogonal ($w\cdot r=0$), the book breaks even.

## norm
cat: math
aliases: độ dài vector, l1 norm, l2 norm, euclidean norm, chuẩn l1, chuẩn l2, chuẩn của vector
related: vector, regularization, scale-operator
tex: \lVert x\rVert_2=\sqrt{\textstyle\sum_i x_i^2},\quad \lVert x\rVert_1=\textstyle\sum_i|x_i|
vi.title: Chuẩn (norm) của vector
en.title: Norm
vi.short: Độ dài của vector; L2 là độ dài Euclid, L1 là tổng trị tuyệt đối.
en.short: The length of a vector; L2 is Euclidean length, L1 is the sum of absolute values.
::: vi
Tổng giá trị nắm giữ (gross exposure) của danh mục là chuẩn L1 của vector trọng số. Toán tử `scale(x)` trên BRAIN đưa $\lVert x\rVert_1$ về một giá trị cố định (mặc định 1). Ridge phạt chuẩn L2, Lasso phạt chuẩn L1.
::: en
A book's gross exposure is the L1 norm of its weight vector. BRAIN's `scale(x)` rescales $\lVert x\rVert_1$ to a fixed value (1 by default). Ridge penalizes the L2 norm, Lasso the L1 norm.

## cosine-similarity
cat: math
aliases: cosine similarity, độ tương đồng cosin, cosin, cosine
related: dot-product, pearson-correlation, f-cosine
tex: \cos\theta=\frac{a\cdot b}{\lVert a\rVert\,\lVert b\rVert}
vi.title: Độ tương đồng cosin
en.title: Cosine similarity
vi.short: Cosin của góc giữa hai vector; tương quan Pearson là cosin của hai vector đã trừ trung bình.
en.short: The cosine of the angle between two vectors; Pearson correlation is the cosine of de-meaned vectors.
::: vi
Đây là cầu nối quan trọng: **IC của một alpha là cosin của góc giữa vector alpha (đã trừ trung bình) và vector lợi suất ngày mai (đã trừ trung bình).** Alpha tốt là alpha “chỉ” gần cùng hướng với lợi suất.
::: en
A key bridge: **an alpha's IC is the cosine of the angle between the de-meaned alpha vector and the de-meaned next-day return vector.** A good alpha points close to the direction of returns.

## matrix
cat: math
aliases: matrices, ma trận, transpose, chuyển vị, matrix inverse, nghịch đảo ma trận, ma trận nghịch đảo
related: vector, matrix-multiplication, eigenvalue, covariance-matrix
vi.title: Ma trận
en.title: Matrix
vi.short: Bảng số hình chữ nhật; dữ liệu ngày × cổ phiếu chính là một ma trận.
en.short: A rectangular table of numbers; a date × stock panel is a matrix.
::: vi
- Chuyển vị $A^\top$: đổi hàng thành cột.
- Nghịch đảo $A^{-1}$ (chỉ với ma trận vuông khả nghịch): $AA^{-1}=I$.
- Hạng (rank) của ma trận: số cột độc lập tuyến tính. Đừng nhầm với toán tử `rank()` xếp hạng của BRAIN.
::: en
- Transpose $A^\top$: rows become columns.
- Inverse $A^{-1}$ (square, invertible matrices only): $AA^{-1}=I$.
- Matrix rank: the number of linearly independent columns. Not to be confused with BRAIN's `rank()` operator.

## matrix-multiplication
cat: math
aliases: matrix multiplication, nhân ma trận, phép nhân ma trận, matmul
related: matrix, dot-product
tex: (AB)_{ij}=\sum_k A_{ik}B_{kj}
vi.title: Nhân ma trận
en.title: Matrix multiplication
vi.short: Mỗi phần tử của tích là tích vô hướng giữa một hàng của A và một cột của B.
en.short: Each entry of the product is a dot product of a row of A with a column of B.
::: vi
Kích thước phải khớp: $(m\times k)(k\times n)=(m\times n)$. Nếu $W$ là ma trận trọng số ngày × cổ phiếu và $R$ là lợi suất cùng kích thước, PnL theo ngày là tổng theo hàng của $W\odot R$ (nhân từng phần tử), không phải $WR$.
::: en
Shapes must match: $(m\times k)(k\times n)=(m\times n)$. If $W$ is a date × stock weight matrix and $R$ the same-shaped returns, daily PnL is the row sum of $W\odot R$ (element-wise), not $WR$.

## eigenvalue
cat: math
aliases: eigenvalues, eigenvector, eigenvectors, trị riêng, vector riêng, eigen decomposition, phân rã trị riêng
related: matrix, covariance-matrix, pca
tex: \Sigma v=\lambda v
vi.title: Trị riêng và vector riêng
en.title: Eigenvalues and eigenvectors
vi.short: Hướng mà ma trận chỉ co giãn chứ không xoay; trị riêng là hệ số co giãn.
en.short: Directions a matrix only stretches, not rotates; the eigenvalue is the stretch factor.
::: vi
Với ma trận hiệp phương sai của lợi suất, vector riêng lớn nhất thường gần với “thị trường”: mọi cổ phiếu cùng lên xuống. Trị riêng tương ứng là phương sai theo hướng đó. PCA chính là phân rã trị riêng của $\Sigma$.
::: en
For a return covariance matrix, the top eigenvector usually resembles "the market": all stocks moving together. Its eigenvalue is the variance in that direction. PCA is the eigendecomposition of $\Sigma$.

## derivative
cat: math
aliases: đạo hàm, derivatives, slope, độ dốc
related: gradient, chain-rule
tex: f'(x)=\lim_{h\to 0}\frac{f(x+h)-f(x)}{h}
vi.title: Đạo hàm
en.title: Derivative
vi.short: Tốc độ thay đổi tức thời của hàm số; độ dốc của tiếp tuyến.
en.short: The instantaneous rate of change of a function; the slope of its tangent.
::: vi
Huấn luyện mô hình ML là tìm tham số làm hàm mất mát nhỏ nhất. Đạo hàm cho biết đổi tham số một chút thì mất mát thay đổi bao nhiêu và theo hướng nào.
::: en
Training an ML model means finding parameters that minimize a loss. The derivative says how much, and in which direction, the loss changes when a parameter moves a little.

## gradient
cat: math
aliases: gradients, gradient vector, nabla, đạo hàm riêng, partial derivative, partial derivatives
related: derivative, gradient-descent, chain-rule
tex: \nabla f=\Big(\frac{\partial f}{\partial x_1},\dots,\frac{\partial f}{\partial x_n}\Big)
vi.title: Gradient
en.title: Gradient
vi.short: Vector các đạo hàm riêng; chỉ hướng hàm số tăng nhanh nhất.
en.short: The vector of partial derivatives; points where the function rises fastest.
::: vi
Đạo hàm riêng $\partial f/\partial x_j$ đo thay đổi của $f$ khi chỉ $x_j$ thay đổi. Gom tất cả lại được gradient. Đi ngược gradient là cách nhanh nhất để giảm hàm mất mát.
::: en
A partial derivative $\partial f/\partial x_j$ measures the change in $f$ when only $x_j$ moves. Stack them all to get the gradient. Stepping against it is the fastest way down the loss.

## chain-rule
cat: math
aliases: chain rule, quy tắc chuỗi, đạo hàm hàm hợp, backpropagation, lan truyền ngược
related: derivative, gradient
tex: \frac{d}{dx}f(g(x))=f'(g(x))\,g'(x)
vi.title: Quy tắc chuỗi
en.title: Chain rule
vi.short: Đạo hàm của hàm hợp bằng tích các đạo hàm từng lớp.
en.short: The derivative of a composition is the product of each layer's derivative.
::: vi
Backpropagation trong mạng nơ-ron chỉ là áp dụng quy tắc chuỗi từ đầu ra ngược về đầu vào, tái sử dụng kết quả trung gian để tính gradient cho hàng triệu tham số.
::: en
Backpropagation in neural networks is the chain rule applied from output back to input, reusing intermediate results to get gradients for millions of parameters.

## gradient-descent
cat: math
aliases: gradient descent, hạ gradient, sgd, stochastic gradient descent, giảm gradient
related: gradient, learning-rate, loss-function, convexity, f-gradient-descent
tex: \theta_{t+1}=\theta_t-\eta\,\nabla_\theta L(\theta_t)
vi.title: Gradient descent
en.title: Gradient descent
vi.short: Thuật toán lặp: bước ngược hướng gradient để giảm dần hàm mất mát.
en.short: An iterative algorithm: step against the gradient to lower the loss.
::: vi
SGD (stochastic) tính gradient trên một lô nhỏ dữ liệu mỗi bước: nhiễu hơn nhưng nhanh hơn nhiều. Hầu hết mô hình ML hiện đại (hồi quy logistic, boosting theo gradient, mạng nơ-ron) được huấn luyện bằng biến thể của nó.
::: en
SGD (stochastic) computes the gradient on a small batch each step: noisier but far faster. Most modern models (logistic regression, gradient boosting, neural nets) train with a variant of it.

## learning-rate
cat: math
aliases: learning rate, tốc độ học, step size, eta
related: gradient-descent
vi.title: Tốc độ học (learning rate)
en.title: Learning rate
vi.short: Độ dài mỗi bước trong gradient descent.
en.short: The size of each gradient descent step.
::: vi
Quá lớn: mất mát dao động hoặc tăng vọt. Quá nhỏ: hội tụ rất chậm. Trong gradient boosting, learning rate nhỏ (0,01–0,05) cùng nhiều cây thường tổng quát hoá tốt hơn.
::: en
Too large: the loss oscillates or explodes. Too small: painfully slow. In gradient boosting, a small learning rate (0.01–0.05) with more trees usually generalizes better.

## convexity
cat: math
aliases: convex, lồi, hàm lồi, convex function
related: gradient-descent, loss-function
vi.title: Tính lồi
en.title: Convexity
vi.short: Hàm lồi có hình “cái bát”: mọi cực tiểu địa phương đều là cực tiểu toàn cục.
en.short: A convex function is bowl-shaped: every local minimum is a global minimum.
::: vi
MSE của hồi quy tuyến tính, Ridge, Lasso và log loss của hồi quy logistic đều lồi, nên gradient descent chắc chắn tìm được nghiệm tốt nhất. Mạng nơ-ron thì không lồi.
::: en
Linear regression MSE, Ridge, Lasso and logistic log loss are all convex, so gradient descent reaches the best solution. Neural networks are not convex.
