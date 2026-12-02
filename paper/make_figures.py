"""Figures for the NeSy-Escape final paper (data from results/natural-rollout/live-A-texts-v3-combined)."""
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch

TXT, TXT2, GRID = "#191919", "#666666", "#e6e6e6"
NESY, NEURAL = "#257de0", "#f47230"

# ---------- Figure: rollout comparison ----------
metrics = ["Permission\nmatches reference", "State\nmatches reference",
           "Visible objects\nmatch reference", "Transitions consistent\nwith rules (own state)"]
nesy = [28, 28, 28, 28]
neural = [23, 2, 5, 28 - 9]
fig, ax = plt.subplots(figsize=(6.4, 3.4), dpi=200)
x = range(len(metrics)); w = 0.36
b1 = ax.bar([i - w/2 - 0.01 for i in x], nesy, w, color=NESY, label="Neuro-symbolic (NeSy)")
b2 = ax.bar([i + w/2 + 0.01 for i in x], neural, w, color=NEURAL, label="Neural-only")
for bars in (b1, b2):
    for r in bars:
        ax.text(r.get_x() + r.get_width()/2, r.get_height() + 0.5, f"{int(r.get_height())}",
                ha="center", va="bottom", fontsize=8, color=TXT)
ax.set_xticks(list(x)); ax.set_xticklabels(metrics, fontsize=7.5, color=TXT)
ax.set_ylim(0, 31); ax.set_yticks([0, 7, 14, 21, 28]); ax.set_ylabel("Turns (out of 28)", fontsize=8, color=TXT2)
ax.tick_params(axis="y", labelsize=7.5, colors=TXT2, length=0); ax.tick_params(axis="x", length=0)
ax.yaxis.grid(True, color=GRID, linewidth=0.8); ax.set_axisbelow(True)
for s in ("top", "right", "left"): ax.spines[s].set_visible(False)
ax.spines["bottom"].set_color("#bbbbbb")
ax.legend(fontsize=7.5, frameon=False, loc="upper center", bbox_to_anchor=(0.5, 1.13), ncol=2)
fig.tight_layout(); fig.savefig("fig-rollout.png"); plt.close(fig)

# ---------- Figure: architecture ----------
fig, ax = plt.subplots(figsize=(6.4, 5.6), dpi=200); ax.set_xlim(0, 10); ax.set_ylim(0, 12); ax.axis("off")
def box(x, y, w, h, title, sub, color):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.02,rounding_size=0.15",
                                fc=color + "22", ec=color, lw=1.2))
    ax.text(x + w/2, y + h*0.63, title, ha="center", va="center", fontsize=8.5, weight="bold", color=TXT)
    ax.text(x + w/2, y + h*0.28, sub, ha="center", va="center", fontsize=6.8, color=TXT2)
def arrow(x1, y1, x2, y2, label=None, style="-|>", ls="-"):
    ax.annotate("", xy=(x2, y2), xytext=(x1, y1),
                arrowprops=dict(arrowstyle=style, color="#555555", lw=1, linestyle=ls))
    if label: ax.text((x1+x2)/2 + 0.1, (y1+y2)/2, label, fontsize=6.5, color=TXT2, va="center")
GRAY, AQUA, YEL = "#888888", "#00b894", "#f2a600"
box(2.5, 10.6, 5, 1.0, "Player input (Thai / English)", "free text, or a button/typed command", GRAY)
box(0.3, 8.6, 4.2, 1.2, "Typed-command parser", "deterministic fast path, no model call", NEURAL)
box(5.5, 8.6, 4.2, 1.2, "LLM parser (Gemini)", "pruned entity registry, multi-step split", NEURAL)
box(2.5, 6.9, 5, 1.0, "ParsedCommand  +  constraint repair", "fix wording/target slips only", NEURAL)
box(2.5, 4.9, 5.0, 1.3, "Symbolic engine", "17 rules (R000-R016), state transition,\nreasoning chain from rules actually checked", NESY)
box(2.5, 2.9, 5, 1.2, "Neural narrator + validator", "rewrites visible text only;\nrejected rewrite -> engine text", NEURAL)
box(2.5, 0.9, 5, 1.2, "Interaction layer (web UI)", "scene, case journal, accusation,\nreasoning chain, endings", GRAY)
box(7.75, 4.9, 2.2, 1.3, "Reflexion", "1 retry on\nR007 / R010", AQUA)
box(0.05, 4.9, 2.2, 1.3, "Behavior profiler", "5 dimensions,\n5 archetypes", YEL)
arrow(4.2, 10.6, 2.4, 9.8); arrow(5.8, 10.6, 7.6, 9.8)
arrow(2.4, 8.6, 4.2, 7.9); arrow(7.6, 8.6, 5.8, 7.9)
arrow(5, 6.9, 5, 6.2)
arrow(5, 4.9, 5, 4.1, "Decision")
arrow(5, 2.9, 5, 2.1)
arrow(7.5, 5.3, 7.75, 5.3)
arrow(8.85, 6.2, 8.85, 8.6, ls="--"); ax.text(8.95, 7.4, "critique\n(retry once)", fontsize=6.3, color=TXT2, va="center")
arrow(2.5, 5.8, 2.25, 5.8)
fig.tight_layout(); fig.savefig("fig-architecture.png"); plt.close(fig)
print("ok")
