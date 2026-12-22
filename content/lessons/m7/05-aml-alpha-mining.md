---
id: aml-alpha-mining
module: m7
order: 5
minutes: 30
terms: multiple-testing, data-snooping, deflated-sharpe-ratio, overfitting, out-of-sample, fast-expression
vi.title: Tự động tìm alpha: tìm kiếm, lập trình di truyền và cái giá của việc đào dữ liệu
en.title: Automated alpha mining: search, genetic programming and the price of data mining
vi.summary: Máy có thể sinh hàng nghìn biểu thức mỗi giờ; câu hỏi là làm sao phân biệt phát hiện thật với nhiễu. Tìm kiếm ngẫu nhiên, lập trình di truyền, và bộ lọc bắt buộc trước khi tin một alpha tìm bằng máy.
en.summary: Machines can generate thousands of expressions an hour; the question is how to tell real finds from noise. Random search, genetic programming, and the filters required before trusting a machine-found alpha.
---
::: vi
## 1. Bản chất

Vì alpha trên BRAIN là biểu thức từ toán tử và trường dữ liệu, ta có thể để máy **tìm kiếm** trong không gian biểu thức: sinh ngẫu nhiên, đột biến, lai ghép các biểu thức tốt (lập trình di truyền, genetic programming), hoặc dùng mô hình ngôn ngữ đề xuất ý tưởng. Nhiều bài báo gần đây nghiên cứu hướng này.

Nhưng tìm kiếm tự động là **kiểm định bội ở quy mô công nghiệp**. Nếu thử 100.000 biểu thức, biểu thức tốt nhất trong mẫu gần như chắc chắn đẹp nhờ may rủi. Giá trị của tự động hoá nằm ở **bộ lọc**, không ở bộ sinh.

## 2. Cách hoạt động

**Lập trình di truyền**:
1. Quần thể ban đầu: biểu thức ngẫu nhiên dạng cây (toán tử là nút, trường dữ liệu và hằng số là lá).
2. Đánh giá độ phù hợp (fitness, ví dụ IC trung bình) trên giai đoạn huấn luyện.
3. Chọn lọc, lai ghép (đổi nhánh cây), đột biến (đổi toán tử, đổi cửa sổ).
4. Lặp nhiều thế hệ.

**Bộ lọc bắt buộc** trước khi tin kết quả:
- Đánh giá trên giai đoạn **ngoài mẫu** chưa dùng trong tìm kiếm.
- Hiệu chỉnh cho số lần thử (Deflated Sharpe Ratio, ngưỡng t cao hơn).
- Phạt độ phức tạp (độ sâu cây, số toán tử).
- Kiểm tra tương quan với alpha đã có.
- Yêu cầu một câu chuyện kinh tế đọc được.

## 3. Toán

Với $m$ ứng viên vô dụng, Sharpe lớn nhất kỳ vọng tăng theo $\sqrt{2\ln m}$ (xấp xỉ thô; công thức chính xác hơn ở bài 6.5). Muốn một phát hiện có ý nghĩa ở mức 5% sau hiệu chỉnh Bonferroni, ngưỡng t cần thoả

$$t^*=\Phi^{-1}\Big(1-\frac{0{,}05}{2m}\Big)$$

với $m=10^5$, $t^*\approx 5{,}0$: tương đương Sharpe năm khoảng 2,2 trên 5 năm dữ liệu chỉ để không bị coi là may rủi.

## 4. Python

```python
import numpy as np
import pandas as pd
from scipy.stats import norm

def mine(seed, n_fields=40, n_cands=200, T=600, N=150):
    rng = np.random.default_rng(seed)
    fields = [pd.DataFrame(rng.normal(size=(T, N))) for _ in range(n_fields)]     # every field is useless
    fwd_rank = pd.DataFrame(rng.normal(size=(T, N))).rank(axis=1)
    best = None
    for _ in range(n_cands):
        a, b = rng.choice(n_fields, 2, replace=False)
        sig = fields[a].rolling(int(rng.choice([1, 5, 20]))).mean() + rng.choice([-1, 1]) * fields[b]
        ic = sig.rank(axis=1).corrwith(fwd_rank, axis=1)
        ins, oos = ic.iloc[30:400], ic.iloc[400:T - 1]
        cand = (ins.mean(), ins.mean() / ins.std() * np.sqrt(len(ins)), oos.mean())
        if best is None or cand[0] > best[0]:
            best = cand
    return best

runs = np.array([mine(s) for s in range(5)])
print("best in-sample IC (avg of 5 runs):", round(runs[:, 0].mean(), 4), "| its t-stat:", round(runs[:, 1].mean(), 2))
print("same candidates out of sample    :", round(runs[:, 2].mean(), 4))
print("Bonferroni t threshold, m=200:", round(norm.ppf(1 - 0.05 / 400), 2), "| m=100000:", round(norm.ppf(1 - 0.05 / 2e5), 2))
```

Mọi trường đều vô dụng, vậy mà ứng viên tốt nhất trong 200 có IC trong mẫu dương với t-stat khoảng 2,4, vượt ngưỡng 2 quen thuộc; ngoài mẫu, trung bình qua 5 lần chạy nó về quanh 0.

## 5. Kết nối với BRAIN

Thể lệ IQC cấm “deliberate introduction of noise to subvert our scoring”, và alpha chỉ được tính điểm khi qua kiểm tra ngoài mẫu. Tìm kiếm tự động mà không có bộ lọc chỉ tạo ra nhiều alpha qua được ngưỡng trong mẫu rồi thất bại ngoài mẫu. Nếu dùng tự động hoá, hãy dùng để **gợi ý** họ ý tưởng, rồi tự viết lại biểu thức đơn giản, có câu chuyện, và kiểm tra như bài 6.5.

```brain
rank(ts_mean(returns, 20)) * rank(volume / adv20)
```

## 6. Bẫy thường gặp

- Tin vào Sharpe trong mẫu của biểu thức tìm bằng máy.
- Biểu thức quá sâu, không ai giải thích được.
- Dùng cùng giai đoạn để tìm kiếm và để “kiểm tra”.
- Không đếm số ứng viên đã đánh giá.

## 7. Kiểm tra nhanh

```quiz
? Giá trị thật của hệ thống tìm alpha tự động nằm ở đâu?
- Ở tốc độ sinh biểu thức
+ Ở bộ lọc: ngoài mẫu, hiệu chỉnh số lần thử, phạt độ phức tạp, câu chuyện kinh tế
- Ở số lượng toán tử
> Sinh biểu thức thì dễ; phân biệt thật và may rủi mới khó.

? Với 100.000 ứng viên, ngưỡng t (Bonferroni, 5%, hai phía) xấp xỉ bao nhiêu?
- 1,96
- 3
+ Khoảng 5,0
> Φ⁻¹(1 − 0,05/200.000) ≈ 5,0.

? Ứng viên tốt nhất trong 200 biểu thức vô dụng có IC ngoài mẫu khoảng bao nhiêu?
+ Quanh 0
- Bằng IC trong mẫu
- Gấp đôi IC trong mẫu
> Lợi thế trong mẫu chỉ là may rủi, nên biến mất trên dữ liệu mới.
```

## 8. Đọc thêm

- [The Deflated Sharpe Ratio](https://www.davidhbailey.com/dhbpapers/deflated-sharpe.pdf).
- [The Probability of Backtest Overfitting](https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf).
- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991): ví dụ alpha do người viết với câu chuyện rõ ràng.
::: en
## 1. Core idea

Because a BRAIN alpha is an expression of operators and data fields, a machine can **search** the expression space: generate at random, mutate and cross over good expressions (genetic programming), or ask a language model for ideas. Many recent papers study this.

But automated search is **multiple testing on an industrial scale**. Try 100,000 expressions and the best in-sample one almost surely looks good by luck. The value of automation lies in the **filters**, not the generator.

## 2. How it works

**Genetic programming**:
1. Initial population: random expression trees (operators are nodes, fields and constants are leaves).
2. Score fitness (e.g. mean IC) on a training period.
3. Select, cross over (swap subtrees), mutate (change an operator or a window).
4. Repeat for many generations.

**Mandatory filters** before trusting a result:
- Evaluate on an **out-of-sample** period unused by the search.
- Correct for the number of trials (Deflated Sharpe Ratio, higher t thresholds).
- Penalize complexity (tree depth, operator count).
- Check correlation with existing alphas.
- Demand a readable economic story.

## 3. Mathematics

With $m$ useless candidates the expected best Sharpe grows like $\sqrt{2\ln m}$ (a rough approximation; lesson 6.5 has a sharper formula). For a finding to be significant at 5% after Bonferroni, the t threshold must satisfy

$$t^*=\Phi^{-1}\Big(1-\frac{0.05}{2m}\Big)$$

with $m=10^5$, $t^*\approx 5.0$: an annual Sharpe of about 2.2 over 5 years of data just to avoid being called luck.

## 4. Python

```python
import numpy as np
import pandas as pd
from scipy.stats import norm

def mine(seed, n_fields=40, n_cands=200, T=600, N=150):
    rng = np.random.default_rng(seed)
    fields = [pd.DataFrame(rng.normal(size=(T, N))) for _ in range(n_fields)]     # every field is useless
    fwd_rank = pd.DataFrame(rng.normal(size=(T, N))).rank(axis=1)
    best = None
    for _ in range(n_cands):
        a, b = rng.choice(n_fields, 2, replace=False)
        sig = fields[a].rolling(int(rng.choice([1, 5, 20]))).mean() + rng.choice([-1, 1]) * fields[b]
        ic = sig.rank(axis=1).corrwith(fwd_rank, axis=1)
        ins, oos = ic.iloc[30:400], ic.iloc[400:T - 1]
        cand = (ins.mean(), ins.mean() / ins.std() * np.sqrt(len(ins)), oos.mean())
        if best is None or cand[0] > best[0]:
            best = cand
    return best

runs = np.array([mine(s) for s in range(5)])
print("best in-sample IC (avg of 5 runs):", round(runs[:, 0].mean(), 4), "| its t-stat:", round(runs[:, 1].mean(), 2))
print("same candidates out of sample    :", round(runs[:, 2].mean(), 4))
print("Bonferroni t threshold, m=200:", round(norm.ppf(1 - 0.05 / 400), 2), "| m=100000:", round(norm.ppf(1 - 0.05 / 2e5), 2))
```

Every field is useless, yet the best of 200 candidates has a positive in-sample IC with a t-stat around 2.4, past the familiar bar of 2; out of sample, averaged over 5 runs, it falls back near 0.

## 5. BRAIN connection

The IQC rules forbid the "deliberate introduction of noise to subvert our scoring", and alphas only score after passing out-of-sample testing. Automated search without filters just produces many alphas that clear in-sample bars and then fail out of sample. If you automate, use it to **suggest** idea families, then rewrite simple, story-backed expressions yourself and test them as in lesson 6.5.

```brain
rank(ts_mean(returns, 20)) * rank(volume / adv20)
```

## 6. Pitfalls

- Trusting the in-sample Sharpe of a machine-found expression.
- Expressions so deep nobody can explain them.
- Using the same period for searching and "testing".
- Not counting how many candidates were evaluated.

## 7. Quick check

```quiz
? Where does the real value of an automated alpha search lie?
- In how fast it generates expressions
+ In its filters: out-of-sample tests, trial corrections, complexity penalties, an economic story
- In the number of operators
> Generating expressions is easy; telling real from lucky is hard.

? With 100,000 candidates, what is the two-sided 5% Bonferroni t threshold, roughly?
- 1.96
- 3
+ About 5.0
> Φ⁻¹(1 − 0.05/200,000) ≈ 5.0.

? What out-of-sample IC does the best of 200 useless expressions have?
+ Around 0
- The same as in sample
- Twice the in-sample IC
> Its in-sample edge was luck, so it vanishes on new data.
```

## 8. Further reading

- [The Deflated Sharpe Ratio](https://www.davidhbailey.com/dhbpapers/deflated-sharpe.pdf).
- [The Probability of Backtest Overfitting](https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf).
- [101 Formulaic Alphas](https://arxiv.org/abs/1601.00991): human-written alphas with clear stories.
