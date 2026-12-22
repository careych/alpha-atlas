---
id: eval-performance-metrics
module: m8
order: 1
minutes: 35
terms: sharpe-ratio, brain-returns, turnover, drawdown, margin, fitness, submission-criteria
labs: fitness
vi.title: Đọc kết quả mô phỏng: Sharpe, Returns, Turnover, Drawdown, Margin, Fitness
en.title: Reading a simulation: Sharpe, Returns, Turnover, Drawdown, Margin, Fitness
vi.summary: Mỗi chỉ số đo gì, chúng liên hệ với nhau ra sao, công thức Fitness theo nguồn cộng đồng và vì sao nó thưởng turnover thấp nhưng chỉ đến 12,5%.
en.summary: What each metric measures, how they relate, the community-reported Fitness formula, and why it rewards low turnover only down to 12.5%.
---
::: vi
## 1. Bản chất

Sau mỗi mô phỏng, BRAIN trả về một bảng chỉ số. Mỗi chỉ số trả lời một câu hỏi khác nhau:

| Chỉ số | Câu hỏi | Định nghĩa (ghi chú cộng đồng) |
| --- | --- | --- |
| Sharpe | Lợi suất trên mỗi đơn vị rủi ro? | Avg. Annualized Returns / Annualized Std. Dev. of Returns |
| Returns | Kiếm bao nhiêu trên vốn? | lợi suất năm trên một nửa booksize |
| Turnover | Giao dịch nhiều đến đâu? | Value Traded / Value Held |
| Drawdown | Lỗ từ đỉnh sâu nhất bao nhiêu? | Largest reduction in PnL … as a percentage |
| Margin | Lãi trên mỗi đồng giao dịch? | PnL divided by total dollars traded |
| Fitness | Tổng hợp chất lượng | Sharpe × √(\|Returns\| / max(Turnover, 0,125)) |

> [!warn]
> Định nghĩa và công thức Fitness lấy từ ghi chú cộng đồng và bài Quantt (bài này gọi công thức là “illustrative”). Tài liệu chính thức nằm trong BRAIN Learn; hãy đối chiếu trước khi tối ưu theo nó.

## 2. Cách hoạt động

Liên hệ quan trọng: **Margin ≈ Returns / (Turnover × số ngày)**. Cùng lợi suất, alpha giao dịch nhiều có margin thấp, dễ bị phí giao dịch ăn mất. Fitness phản ánh điều đó: chia lợi suất cho turnover (có sàn 12,5%) rồi lấy căn, nhân với Sharpe.

Thử ngay với máy tính Fitness:

```lab
fitness
```

Quan sát: giảm turnover từ 60% xuống 20% làm Fitness tăng rõ; giảm tiếp xuống dưới 12,5% không thay đổi gì (đường đứt).

## 3. Toán

$$[[f-sharpe]] \mathrm{SR}=\sqrt{252}\,\frac{\overline{\mathrm{PnL}}}{\sigma(\mathrm{PnL})}$$

$$[[f-fitness]] \mathrm{Fitness}=\mathrm{SR}\cdot\sqrt{\frac{|\mathrm{Returns}|}{\max(\mathrm{Turnover},\,0.125)}}$$

Ví dụ của Quantt: Sharpe 1,4, lợi suất năm 8%, turnover 30%/ngày cho Fitness $1{,}4\sqrt{0{,}08/0{,}30}\approx0{,}723$; nếu turnover 10%, sàn 12,5% áp dụng: $1{,}4\sqrt{0{,}08/0{,}125}=1{,}12$.

Drawdown tối đa: $\max_t\big(\max_{s\le t}C_s-C_t\big)$ với $C$ là PnL cộng dồn.

## 4. Python

```python
import numpy as np

def fitness(sharpe, annual_return, turnover):
    return sharpe * np.sqrt(abs(annual_return) / max(turnover, 0.125))

print("Quantt example, 30% turnover:", round(fitness(1.4, 0.08, 0.30), 3))
print("same alpha, 10% turnover    :", round(fitness(1.4, 0.08, 0.10), 3))

rng = np.random.default_rng(40)
pnl = rng.normal(0.0004, 0.006, 252 * 4)                 # daily PnL as a fraction of half the booksize
traded = rng.uniform(0.25, 0.35, pnl.size)               # fraction of the book traded each day
cum = pnl.cumsum()
sharpe = np.sqrt(252) * pnl.mean() / pnl.std()
annual_ret = pnl.mean() * 252
turnover = traded.mean()
max_dd = (np.maximum.accumulate(cum) - cum).max()
margin_bps = 1e4 * pnl.sum() / traded.sum()
print(f"Sharpe={sharpe:.2f} Returns={annual_ret:.1%} Turnover={turnover:.1%} MaxDD={max_dd:.1%} "
      f"Margin={margin_bps:.1f}bps Fitness={fitness(sharpe, annual_ret, turnover):.2f}")
```

## 5. Kết nối với BRAIN

Thứ tự đọc kết quả gợi ý:
1. **Đường PnL**: đều hay dồn vào vài giai đoạn?
2. **Sharpe theo từng năm**: ổn định hay chỉ một năm đẹp?
3. **Turnover và Margin**: có chịu được phí không?
4. **Drawdown**: sâu và kéo dài bao lâu?
5. **Fitness và các kiểm tra nộp**.

```brain
ts_decay_linear(rank(-ts_delta(close, 5) / close), 5)
```

Làm mượt bằng `ts_decay_linear` là cách nhanh để thấy turnover giảm và Fitness thay đổi.

## 6. Bẫy thường gặp

- Tối ưu Fitness bằng mọi giá: tăng decay đến mức tín hiệu chết, hoặc ép turnover xuống dưới 12,5% (không được thưởng thêm).
- Bỏ qua drawdown vì Sharpe đẹp.
- So sánh Returns giữa alpha có booksize hoặc cấu hình khác nhau.
- Quên rằng Sharpe mô phỏng chưa trừ phí thực tế.

## 7. Kiểm tra nhanh

```quiz
? Theo công thức cộng đồng, alpha có turnover 8% và 12,5% (cùng Sharpe, Returns) có Fitness thế nào?
+ Bằng nhau, vì turnover dưới 12,5% được tính là 12,5%
- Alpha 8% cao hơn
- Alpha 12,5% cao hơn
> max(Turnover, 0,125) tạo một cái sàn.

? Margin thấp nói lên điều gì?
- Alpha có Sharpe thấp
+ Lãi trên mỗi đồng giao dịch nhỏ, dễ bị phí giao dịch xoá sạch
- Alpha có drawdown thấp
> Margin = PnL / tổng giá trị giao dịch.

? Sharpe 1,4, Returns 8%, Turnover 30%. Fitness (công thức cộng đồng) xấp xỉ?
- 1,4
+ 0,72
- 2,1
> 1,4 × √(0,08/0,30) ≈ 1,4 × 0,516 ≈ 0,72 (đúng ví dụ của Quantt).
```

## 8. Đọc thêm

- [WorldQuant Introduction (ghi chú cộng đồng)](https://roger2389.github.io/WorldQuant-Introduction/): định nghĩa Sharpe, Turnover, Fitness, Returns, Drawdown, Margin.
- [Quantt: WorldQuant BRAIN Review 2026](https://www.quantt.co.uk/resources/worldquant-brain): ví dụ Fitness.
- [Wikipedia: Sharpe ratio](https://en.wikipedia.org/wiki/Sharpe_ratio).
::: en
## 1. Core idea

After each simulation BRAIN returns a table of metrics. Each answers a different question:

| Metric | Question | Definition (community notes) |
| --- | --- | --- |
| Sharpe | Return per unit of risk? | Avg. Annualized Returns / Annualized Std. Dev. of Returns |
| Returns | How much on capital? | annual return on half the booksize |
| Turnover | How much trading? | Value Traded / Value Held |
| Drawdown | Deepest fall from a peak? | Largest reduction in PnL … as a percentage |
| Margin | Profit per dollar traded? | PnL divided by total dollars traded |
| Fitness | Overall quality | Sharpe × √(\|Returns\| / max(Turnover, 0.125)) |

> [!warn]
> The definitions and the Fitness formula come from community notes and the Quantt review (which calls the formula "illustrative"). The official documentation lives in BRAIN Learn; check it before optimizing against it.

## 2. How it works

A key relationship: **Margin ≈ Returns / (Turnover × days)**. At equal returns, a high-trading alpha has a low margin and is easily eaten by costs. Fitness reflects that: it divides returns by turnover (with a 12.5% floor), takes the square root, and multiplies by Sharpe.

Try it with the Fitness calculator:

```lab
fitness
```

Notice: cutting turnover from 60% to 20% clearly raises Fitness; going below 12.5% changes nothing (the dashed line).

## 3. Mathematics

$$[[f-sharpe]] \mathrm{SR}=\sqrt{252}\,\frac{\overline{\mathrm{PnL}}}{\sigma(\mathrm{PnL})}$$

$$[[f-fitness]] \mathrm{Fitness}=\mathrm{SR}\cdot\sqrt{\frac{|\mathrm{Returns}|}{\max(\mathrm{Turnover},\,0.125)}}$$

Quantt's example: Sharpe 1.4, annual return 8%, turnover 30%/day gives Fitness $1.4\sqrt{0.08/0.30}\approx0.723$; at 10% turnover the 12.5% floor applies: $1.4\sqrt{0.08/0.125}=1.12$.

Maximum drawdown: $\max_t\big(\max_{s\le t}C_s-C_t\big)$ with $C$ the cumulative PnL.

## 4. Python

```python
import numpy as np

def fitness(sharpe, annual_return, turnover):
    return sharpe * np.sqrt(abs(annual_return) / max(turnover, 0.125))

print("Quantt example, 30% turnover:", round(fitness(1.4, 0.08, 0.30), 3))
print("same alpha, 10% turnover    :", round(fitness(1.4, 0.08, 0.10), 3))

rng = np.random.default_rng(40)
pnl = rng.normal(0.0004, 0.006, 252 * 4)                 # daily PnL as a fraction of half the booksize
traded = rng.uniform(0.25, 0.35, pnl.size)               # fraction of the book traded each day
cum = pnl.cumsum()
sharpe = np.sqrt(252) * pnl.mean() / pnl.std()
annual_ret = pnl.mean() * 252
turnover = traded.mean()
max_dd = (np.maximum.accumulate(cum) - cum).max()
margin_bps = 1e4 * pnl.sum() / traded.sum()
print(f"Sharpe={sharpe:.2f} Returns={annual_ret:.1%} Turnover={turnover:.1%} MaxDD={max_dd:.1%} "
      f"Margin={margin_bps:.1f}bps Fitness={fitness(sharpe, annual_ret, turnover):.2f}")
```

## 5. BRAIN connection

A suggested reading order:
1. **PnL curve**: steady or concentrated in a few stretches?
2. **Sharpe by year**: stable, or one lucky year?
3. **Turnover and Margin**: can it survive costs?
4. **Drawdown**: how deep and how long?
5. **Fitness and the submission checks**.

```brain
ts_decay_linear(rank(-ts_delta(close, 5) / close), 5)
```

Smoothing with `ts_decay_linear` is a quick way to watch turnover fall and Fitness move.

## 6. Pitfalls

- Maximizing Fitness at any cost: decaying the signal to death, or pushing turnover below 12.5% (no extra reward).
- Ignoring drawdown because Sharpe looks good.
- Comparing Returns across alphas with different booksizes or settings.
- Forgetting simulated Sharpe excludes real costs.

## 7. Quick check

```quiz
? Under the community formula, how do alphas with 8% and 12.5% turnover compare (same Sharpe, Returns)?
+ Equal, because turnover below 12.5% counts as 12.5%
- The 8% one is higher
- The 12.5% one is higher
> max(Turnover, 0.125) creates a floor.

? What does a low Margin tell you?
- The alpha has a low Sharpe
+ Profit per dollar traded is small and costs can wipe it out
- The alpha has a low drawdown
> Margin = PnL / total dollars traded.

? Sharpe 1.4, Returns 8%, Turnover 30%. Fitness (community formula) is about?
- 1.4
+ 0.72
- 2.1
> 1.4 × √(0.08/0.30) ≈ 1.4 × 0.516 ≈ 0.72 (Quantt's example).
```

## 8. Further reading

- [WorldQuant Introduction (community notes)](https://roger2389.github.io/WorldQuant-Introduction/): Sharpe, Turnover, Fitness, Returns, Drawdown, Margin.
- [Quantt: WorldQuant BRAIN Review 2026](https://www.quantt.co.uk/resources/worldquant-brain): the Fitness example.
- [Wikipedia: Sharpe ratio](https://en.wikipedia.org/wiki/Sharpe_ratio).
