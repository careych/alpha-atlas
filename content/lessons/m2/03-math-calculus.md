---
id: math-calculus
module: m2
order: 3
minutes: 30
terms: derivative, gradient, chain-rule, gradient-descent, learning-rate, convexity, loss-function
vi.title: Đạo hàm, gradient và gradient descent
en.title: Derivatives, gradients and gradient descent
vi.summary: Mọi mô hình ML được huấn luyện bằng cách đi ngược gradient của hàm mất mát; bài này cài đặt gradient descent cho hồi quy tuyến tính từ đầu.
en.summary: Every ML model is trained by stepping against the gradient of a loss; this lesson implements gradient descent for linear regression from scratch.
---
::: vi
## 1. Bản chất

Huấn luyện một mô hình là **tìm tham số làm hàm mất mát nhỏ nhất**. Đạo hàm cho biết đổi tham số một chút thì mất mát đổi bao nhiêu; gradient gom các đạo hàm riêng thành một vector chỉ hướng mất mát tăng nhanh nhất. Đi ngược hướng đó từng bước nhỏ là gradient descent.

## 2. Cách hoạt động

1. Khởi tạo tham số $\theta_0$ (thường bằng 0 hoặc ngẫu nhiên nhỏ).
2. Tính gradient $\nabla L(\theta_t)$ trên dữ liệu (hoặc một lô nhỏ: SGD).
3. Cập nhật $\theta_{t+1}=\theta_t-\eta\nabla L(\theta_t)$.
4. Lặp đến khi mất mát gần như không giảm nữa.

Với hàm **lồi** (MSE của hồi quy tuyến tính, log loss của hồi quy logistic), quy trình này đến được nghiệm tốt nhất toàn cục nếu $\eta$ đủ nhỏ.

## 3. Toán

Hồi quy tuyến tính với MSE:

$$[[f-mse]] L(\beta)=\frac{1}{n}\sum_{i=1}^{n}(y_i-x_i^\top\beta)^2=\frac{1}{n}\lVert y-X\beta\rVert^2$$

Gradient (dùng quy tắc chuỗi):

$$\nabla_\beta L=-\frac{2}{n}X^\top(y-X\beta)$$

Cập nhật:

$$[[f-gradient-descent]] \beta_{t+1}=\beta_t-\eta\,\nabla_\beta L(\beta_t)$$

Đặt gradient bằng 0 ta được nghiệm dạng đóng $\hat\beta=(X^\top X)^{-1}X^\top y$, chính là OLS (bài 3.2). Gradient descent hữu ích khi dữ liệu quá lớn hoặc mô hình không có nghiệm dạng đóng.

## 4. Python

```python
import numpy as np

rng = np.random.default_rng(4)
n, p = 5000, 3
X = rng.normal(size=(n, p))
beta_true = np.array([0.5, -0.2, 0.0])
y = X @ beta_true + rng.normal(scale=1.0, size=n)

def loss(b):
    return np.mean((y - X @ b) ** 2)

def grad(b):
    return -2 / n * X.T @ (y - X @ b)

for eta in [0.01, 0.1, 1.1]:
    b = np.zeros(p)
    for _ in range(200):
        b = b - eta * grad(b)
    print(f"eta={eta}: loss={loss(b):.4f}, beta={np.round(b, 3)}")

ols = np.linalg.solve(X.T @ X, X.T @ y)
print("closed form:", np.round(ols, 3))
```

Với $\eta=1{,}1$ quá lớn, mất mát phân kỳ: đó là lý do tốc độ học là siêu tham số quan trọng nhất.

## 5. Kết nối với BRAIN

Bạn không chạy gradient descent trên BRAIN; BRAIN dùng biểu thức cố định. Nhưng ở Module 7 bạn sẽ huấn luyện mô hình (hồi quy có điều chuẩn, boosting) trên đặc trưng kiểu BRAIN trong Python, rồi biến dự báo thành ý tưởng biểu thức. Hiểu gradient giúp bạn đọc được vì sao mô hình hội tụ chậm, vì sao cần chuẩn hoá đặc trưng (đặc trưng khác thang đo làm mặt mất mát “dẹt”, gradient descent đi zíc zắc).

```brain
rank(ts_mean(returns, 20) / ts_std_dev(returns, 20))
```

Đặc trưng như trên đã được chuẩn hoá theo volatility và xếp hạng, nên đưa vào mô hình rất “dễ tối ưu”.

## 6. Bẫy thường gặp

- Không chuẩn hoá đặc trưng trước khi chạy gradient descent.
- Learning rate quá lớn (phân kỳ) hoặc quá nhỏ (chưa hội tụ mà tưởng đã xong).
- Dừng theo số vòng cố định mà không nhìn đường mất mát.
- Tưởng mất mát huấn luyện thấp là mô hình tốt: chỉ dữ liệu ngoài mẫu mới nói được điều đó.

## 7. Kiểm tra nhanh

```quiz
? Vì sao gradient descent đi **ngược** hướng gradient?
- Vì gradient luôn âm
+ Vì gradient chỉ hướng hàm tăng nhanh nhất; muốn giảm mất mát phải đi ngược lại
- Vì đó là quy ước của Python
> Gradient là hướng dốc lên nhất; bước ngược lại làm mất mát giảm nhanh nhất cục bộ.

? Gradient của $L(\beta)=\frac{1}{n}\lVert y-X\beta\rVert^2$ là gì?
+ $-\frac{2}{n}X^\top(y-X\beta)$
- $\frac{1}{n}X(y-X\beta)$
- $2X\beta$
> Áp dụng quy tắc chuỗi cho bình phương chuẩn.

? Hàm mất mát nào dưới đây **không** lồi?
- MSE của hồi quy tuyến tính
- Log loss của hồi quy logistic
+ Mất mát của mạng nơ-ron nhiều lớp
> Mạng nơ-ron có nhiều cực tiểu địa phương; hai hàm còn lại lồi.
```

## 8. Đọc thêm

- [Machine Learning cơ bản](https://machinelearningcoban.com/): loạt bài Gradient Descent bằng tiếng Việt.
- [Mathematics for Machine Learning](https://mml-book.github.io/), chương 5 (vector calculus) và 7 (optimization).
- [Stanford CS229](https://cs229.stanford.edu/): ghi chú bài giảng về LMS và gradient descent.
::: en
## 1. Core idea

Training a model means **finding parameters that minimize a loss**. A derivative says how much the loss changes when a parameter moves a little; the gradient stacks the partial derivatives into a vector pointing where the loss rises fastest. Taking small steps against it is gradient descent.

## 2. How it works

1. Initialize parameters $\theta_0$ (zeros or small random values).
2. Compute the gradient $\nabla L(\theta_t)$ on the data (or a mini-batch: SGD).
3. Update $\theta_{t+1}=\theta_t-\eta\nabla L(\theta_t)$.
4. Repeat until the loss stops falling.

For **convex** losses (linear-regression MSE, logistic log loss) this reaches the global optimum if $\eta$ is small enough.

## 3. Mathematics

Linear regression with MSE:

$$[[f-mse]] L(\beta)=\frac{1}{n}\sum_{i=1}^{n}(y_i-x_i^\top\beta)^2=\frac{1}{n}\lVert y-X\beta\rVert^2$$

Gradient (chain rule):

$$\nabla_\beta L=-\frac{2}{n}X^\top(y-X\beta)$$

Update:

$$[[f-gradient-descent]] \beta_{t+1}=\beta_t-\eta\,\nabla_\beta L(\beta_t)$$

Setting the gradient to zero gives the closed form $\hat\beta=(X^\top X)^{-1}X^\top y$, which is OLS (lesson 3.2). Gradient descent helps when data is huge or no closed form exists.

## 4. Python

```python
import numpy as np

rng = np.random.default_rng(4)
n, p = 5000, 3
X = rng.normal(size=(n, p))
beta_true = np.array([0.5, -0.2, 0.0])
y = X @ beta_true + rng.normal(scale=1.0, size=n)

def loss(b):
    return np.mean((y - X @ b) ** 2)

def grad(b):
    return -2 / n * X.T @ (y - X @ b)

for eta in [0.01, 0.1, 1.1]:
    b = np.zeros(p)
    for _ in range(200):
        b = b - eta * grad(b)
    print(f"eta={eta}: loss={loss(b):.4f}, beta={np.round(b, 3)}")

ols = np.linalg.solve(X.T @ X, X.T @ y)
print("closed form:", np.round(ols, 3))
```

With $\eta=1.1$ the loss diverges: the learning rate is the most important hyperparameter.

## 5. BRAIN connection

You do not run gradient descent on BRAIN; BRAIN evaluates fixed expressions. But in Module 7 you will train models (regularized regression, boosting) on BRAIN-style features in Python and turn their predictions into expression ideas. Understanding gradients explains slow convergence and why features must be scaled (features on different scales make the loss surface elongated and gradient descent zig-zags).

```brain
rank(ts_mean(returns, 20) / ts_std_dev(returns, 20))
```

A feature like this is already volatility-scaled and ranked, so it is "easy to optimize" for a model.

## 6. Pitfalls

- Not scaling features before gradient descent.
- A learning rate too large (divergence) or too small (stopping before convergence).
- Stopping after a fixed number of steps without looking at the loss curve.
- Believing a low training loss means a good model: only out-of-sample data can tell.

## 7. Quick check

```quiz
? Why does gradient descent step **against** the gradient?
- The gradient is always negative
+ The gradient points where the function rises fastest; to lower the loss you go the other way
- It is a Python convention
> The gradient is the steepest ascent direction; the opposite step lowers the loss fastest locally.

? What is the gradient of $L(\beta)=\frac{1}{n}\lVert y-X\beta\rVert^2$?
+ $-\frac{2}{n}X^\top(y-X\beta)$
- $\frac{1}{n}X(y-X\beta)$
- $2X\beta$
> Apply the chain rule to the squared norm.

? Which loss below is **not** convex?
- Linear-regression MSE
- Logistic-regression log loss
+ A multi-layer neural network's loss
> Neural networks have many local minima; the other two are convex.
```

## 8. Further reading

- [Machine Learning cơ bản](https://machinelearningcoban.com/): the Gradient Descent series (Vietnamese).
- [Mathematics for Machine Learning](https://mml-book.github.io/), chapters 5 (vector calculus) and 7 (optimization).
- [Stanford CS229](https://cs229.stanford.edu/): lecture notes on LMS and gradient descent.
