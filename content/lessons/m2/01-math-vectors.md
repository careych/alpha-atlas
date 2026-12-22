---
id: math-vectors
module: m2
order: 1
minutes: 25
terms: vector, dot-product, norm, cosine-similarity
vi.title: Vector, tích vô hướng và góc giữa alpha với lợi suất
en.title: Vectors, dot products and the angle between an alpha and returns
vi.summary: Nhìn alpha của một ngày như một vector trong không gian N chiều: PnL là tích vô hướng, IC là cosin, gross exposure là chuẩn L1.
en.summary: See one day's alpha as a vector in N-dimensional space: PnL is a dot product, IC is a cosine, gross exposure is an L1 norm.
---
::: vi
## 1. Bản chất

Một vector là danh sách số có thứ tự. Ngày hôm nay, giá trị alpha của $N$ cổ phiếu là một vector $a\in\R^N$; lợi suất ngày mai của chúng là vector $r\in\R^N$. Gần như mọi thứ ta muốn biết về alpha trong một ngày đều là phép toán giữa hai vector này.

## 2. Cách hoạt động

| Khái niệm vector | Ý nghĩa với alpha |
| --- | --- |
| Tích vô hướng $w\cdot r$ | PnL một ngày của danh mục trọng số $w$ |
| Chuẩn L1 $\lVert w\rVert_1$ | Tổng vốn sử dụng (gross exposure) |
| Chuẩn L2 $\lVert w\rVert_2$ | Độ tập trung của danh mục |
| Cosin giữa $a$ và $r$ (đã trừ trung bình) | IC của ngày đó |

Hai vector vuông góc nghĩa là alpha không có thông tin gì về lợi suất ngày mai. Alpha tốt chỉ cần góc **hơi nhỏ hơn 90°** (ví dụ 88°, cos ≈ 0,035), nhưng phải như vậy ổn định nhiều ngày.

## 3. Toán

$$[[f-dot-product]] a\cdot b=\sum_{i=1}^{N}a_ib_i=\lVert a\rVert_2\lVert b\rVert_2\cos\theta$$

$$[[f-cosine]] \cos\theta=\frac{a\cdot b}{\lVert a\rVert_2\,\lVert b\rVert_2}$$

Nếu $\tilde a=a-\bar a\mathbf{1}$ và $\tilde r=r-\bar r\mathbf{1}$ thì $\cos(\tilde a,\tilde r)$ chính là tương quan Pearson. Với trọng số đã trung hoà ($\sum_i w_i=0$), PnL không phụ thuộc phần lợi suất chung của thị trường:

$$w\cdot(r+c\mathbf{1})=w\cdot r+c\sum_i w_i=w\cdot r$$

Đây là lý do toán học của việc trung hoà thị trường.

## 4. Python

```python
import numpy as np

rng = np.random.default_rng(0)
N = 3000
alpha = rng.normal(size=N)
ret = 0.03 * alpha + rng.normal(size=N)        # tomorrow's returns with a weak link

a = alpha - alpha.mean()
r = ret - ret.mean()
cos = a @ r / (np.linalg.norm(a) * np.linalg.norm(r))
print(round(cos, 4), round(np.corrcoef(alpha, ret)[0, 1], 4))     # identical
print(round(np.degrees(np.arccos(cos)), 2), "degrees")

w = a / np.abs(a).sum()                         # neutral weights, gross = 1
market_move = 0.05                              # every stock +5%
print(np.isclose(w @ (ret + market_move), w @ ret))               # neutral book ignores it
```

## 5. Kết nối với BRAIN

Mỗi ngày BRAIN biến biểu thức của bạn thành vector trọng số $w_t$ (đã trung hoà và chuẩn hoá). PnL ngày sau là $w_t\cdot r_{t+1}$. Vì vậy câu hỏi “alpha có tốt không?” trở thành “vector $w_t$ có thường xuyên nghiêng về phía $r_{t+1}$ không?”.

```brain
rank(-returns)
```

Biểu thức trên tạo vector trọng số ngược hướng với lợi suất hôm nay. Nó có lời nếu lợi suất có tự tương quan âm theo lát cắt ngang (đảo chiều ngắn hạn).

## 6. Bẫy thường gặp

- Quên trừ trung bình: cosin của hai vector **chưa** trừ trung bình không phải tương quan.
- Nhầm chuẩn L1 và L2: gross exposure là L1, còn Ridge phạt L2.
- So sánh PnL giữa các ngày khi gross không cố định: chuẩn hoá $\lVert w\rVert_1=1$ trước.

## 7. Kiểm tra nhanh

```quiz
? Với trọng số đã trung hoà ($\sum_i w_i=0$), nếu mọi cổ phiếu cùng tăng thêm 5%, PnL thay đổi bao nhiêu?
+ Không đổi
- Tăng 5%
- Giảm 5%
> w·(r + c·1) = w·r + c·Σw_i = w·r vì Σw_i = 0.

? IC 0,035 tương ứng góc giữa vector alpha và vector lợi suất (đã trừ trung bình) khoảng bao nhiêu?
- 45°
+ Khoảng 88°
- 0°
> arccos(0,035) ≈ 88°: hai vector gần vuông góc, chỉ hơi nghiêng về nhau.

? Gross exposure của danh mục là chuẩn nào của vector trọng số?
+ Chuẩn L1
- Chuẩn L2
- Chuẩn vô cùng
> Tổng giá trị nắm giữ là tổng trị tuyệt đối của các trọng số.
```

## 8. Đọc thêm

- [3Blue1Brown: Essence of Linear Algebra](https://www.3blue1brown.com/topics/linear-algebra), tập 1–2 và 9 (dot product).
- [Introduction to Applied Linear Algebra (VMLS)](https://web.stanford.edu/~boyd/vmls/), chương 1–3.
- [Mathematics for Machine Learning](https://mml-book.github.io/), chương 2–3.
::: en
## 1. Core idea

A vector is an ordered list of numbers. Today, the alpha values of $N$ stocks form a vector $a\in\R^N$; their returns tomorrow form a vector $r\in\R^N$. Nearly everything we want to know about an alpha on one day is an operation between these two vectors.

## 2. How it works

| Vector concept | Meaning for an alpha |
| --- | --- |
| Dot product $w\cdot r$ | One day's PnL of a book with weights $w$ |
| L1 norm $\lVert w\rVert_1$ | Gross exposure |
| L2 norm $\lVert w\rVert_2$ | How concentrated the book is |
| Cosine between de-meaned $a$ and $r$ | That day's IC |

Perpendicular vectors mean the alpha knows nothing about tomorrow's returns. A good alpha only needs an angle **slightly below 90°** (say 88°, cos ≈ 0.035), but consistently over many days.

## 3. Mathematics

$$[[f-dot-product]] a\cdot b=\sum_{i=1}^{N}a_ib_i=\lVert a\rVert_2\lVert b\rVert_2\cos\theta$$

$$[[f-cosine]] \cos\theta=\frac{a\cdot b}{\lVert a\rVert_2\,\lVert b\rVert_2}$$

With $\tilde a=a-\bar a\mathbf{1}$ and $\tilde r=r-\bar r\mathbf{1}$, $\cos(\tilde a,\tilde r)$ is exactly the Pearson correlation. For neutral weights ($\sum_i w_i=0$), PnL ignores the common market part of returns:

$$w\cdot(r+c\mathbf{1})=w\cdot r+c\sum_i w_i=w\cdot r$$

That is the mathematical reason for market neutralization.

## 4. Python

```python
import numpy as np

rng = np.random.default_rng(0)
N = 3000
alpha = rng.normal(size=N)
ret = 0.03 * alpha + rng.normal(size=N)        # tomorrow's returns with a weak link

a = alpha - alpha.mean()
r = ret - ret.mean()
cos = a @ r / (np.linalg.norm(a) * np.linalg.norm(r))
print(round(cos, 4), round(np.corrcoef(alpha, ret)[0, 1], 4))     # identical
print(round(np.degrees(np.arccos(cos)), 2), "degrees")

w = a / np.abs(a).sum()                         # neutral weights, gross = 1
market_move = 0.05                              # every stock +5%
print(np.isclose(w @ (ret + market_move), w @ ret))               # neutral book ignores it
```

## 5. BRAIN connection

Every day BRAIN turns your expression into a weight vector $w_t$ (neutralized and scaled). The next day's PnL is $w_t\cdot r_{t+1}$. So "is this alpha good?" becomes "does $w_t$ usually lean toward $r_{t+1}$?".

```brain
rank(-returns)
```

This expression builds weights pointing against today's returns. It earns money if returns have negative cross-sectional autocorrelation (short-term reversal).

## 6. Pitfalls

- Forgetting to de-mean: the cosine of raw vectors is not a correlation.
- Mixing up L1 and L2: gross exposure is L1, Ridge penalizes L2.
- Comparing PnL across days with changing gross: normalize $\lVert w\rVert_1=1$ first.

## 7. Quick check

```quiz
? With neutral weights ($\sum_i w_i=0$), if every stock rises an extra 5%, how does PnL change?
+ It does not change
- It rises 5%
- It falls 5%
> w·(r + c·1) = w·r + c·Σw_i = w·r because Σw_i = 0.

? An IC of 0.035 corresponds to roughly what angle between the de-meaned alpha and return vectors?
- 45°
+ About 88°
- 0°
> arccos(0.035) ≈ 88°: nearly perpendicular, leaning slightly toward each other.

? Gross exposure is which norm of the weight vector?
+ The L1 norm
- The L2 norm
- The infinity norm
> Total holdings are the sum of absolute weights.
```

## 8. Further reading

- [3Blue1Brown: Essence of Linear Algebra](https://www.3blue1brown.com/topics/linear-algebra), episodes 1–2 and 9 (dot products).
- [Introduction to Applied Linear Algebra (VMLS)](https://web.stanford.edu/~boyd/vmls/), chapters 1–3.
- [Mathematics for Machine Learning](https://mml-book.github.io/), chapters 2–3.
