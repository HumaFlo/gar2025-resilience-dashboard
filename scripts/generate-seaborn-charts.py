from pathlib import Path

import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch


OUT = Path("public/charts")
OUT.mkdir(parents=True, exist_ok=True)

INK = "#1c211f"
MUTED = "#6c665d"
RULE = "#d2cabd"
PAPER = "#fffdf8"
ACCENT = "#c9362b"

sns.set_theme(
    style="white",
    rc={
        "font.family": "sans-serif",
        "font.sans-serif": ["Arial", "DejaVu Sans"],
        "text.color": INK,
        "axes.labelcolor": MUTED,
        "xtick.color": MUTED,
        "ytick.color": INK,
        "axes.edgecolor": RULE,
        "grid.color": RULE,
        "figure.facecolor": PAPER,
        "axes.facecolor": PAPER,
        "svg.fonttype": "none",
    },
)


def finish(ax, path, width, height):
    sns.despine(ax=ax, left=True, bottom=True)
    ax.grid(axis="x", color=RULE, linewidth=0.7)
    ax.grid(axis="y", visible=False)
    ax.tick_params(axis="both", length=0, labelsize=10)
    ax.set_ylabel("")
    fig = ax.figure
    fig.set_size_inches(width, height)
    fig.tight_layout(pad=0.8)
    fig.savefig(OUT / path, format="svg", facecolor=PAPER, metadata={"Date": None})
    plt.close(fig)


def horizontal(name, labels, values, value_labels, xmax, accent_index=()):
    df = pd.DataFrame({"label": labels, "value": values})
    order = list(reversed(labels))
    fig, ax = plt.subplots(figsize=(7, max(2.6, len(labels) * 0.55)))
    palette = [ACCENT if i in accent_index else INK for i in range(len(labels))]
    sns.barplot(data=df, x="value", y="label", order=order, hue="label", hue_order=order, palette=list(reversed(palette)), legend=False, ax=ax, width=0.62)
    ax.set_xlim(0, xmax)
    ax.set_xlabel("")
    for i, value in enumerate(reversed(value_labels)):
        ax.text(0.02 * xmax, i, value, va="center", color=PAPER, fontweight="bold", fontsize=10)
    finish(ax, name, 7, max(2.6, len(labels) * 0.55))


def column(name, labels, values):
    df = pd.DataFrame({"period": labels, "value": values})
    fig, ax = plt.subplots(figsize=(7, 3.2))
    sns.barplot(data=df, x="period", y="value", hue="period", palette=[INK] * (len(labels) - 1) + [ACCENT], legend=False, ax=ax, width=0.66)
    ax.set_xlabel("")
    ax.set_ylabel("USD billions a year", fontsize=9)
    ax.set_ylim(0, 260)
    for bar, value in zip(ax.patches, values):
        ax.text(bar.get_x() + bar.get_width() / 2, value + 5, f"≈${value}B", ha="center", va="bottom", fontsize=9, color=INK)
    finish(ax, name, 7, 3.2)


horizontal(
    "hidden-costs.svg",
    [
        "Health and education",
        "Livelihoods and income",
        "Nature and ecosystems",
        "Displacement and migration",
        "Supply-chain cascades",
    ],
    [540, 510, 430, 380, 240],
    ["$540B", "$510B", "$430B", "$380B", "$240B"],
    600,
    accent_index=(0, 1),
)

column("decade-costs.svg", ["1970s", "1981–90", "1991–2000", "2001–10", "2011–20", "2021–23"], [65, 78, 82, 145, 195, 235])

horizontal(
    "hazard-losses.svg",
    ["Storms", "Floods", "Earthquakes", "Droughts", "Extreme heat"],
    [2900, 1500, 1590, 307, 75],
    ["$2,900B", "$1,500B", "$1,590B", "$307B", "$75B"],
    3100,
    accent_index=(0,),
)

fig, ax = plt.subplots(figsize=(7.2, 5.1))
ax.set_xlim(0, 10)
ax.set_ylim(0, 7)
ax.axis("off")

nodes = {
    1: (3.45, 5.25, "1", "The risk-creation\naddiction"),
    2: (0.45, 0.65, "2", "The risk-transfer\nfinance spiral"),
    3: (6.45, 0.65, "3", "The response-repeat\nspiral"),
}

for start, end, rad in [
    ((3.55, 5.35), (2.05, 1.75), -0.12),
    ((2.45, 1.0), (6.35, 1.0), 0.0),
    ((7.45, 1.75), (6.05, 5.35), -0.12),
]:
    ax.add_patch(
        FancyArrowPatch(
            start,
            end,
            connectionstyle=f"arc3,rad={rad}",
            arrowstyle="-|>",
            mutation_scale=18,
            linewidth=1.6,
            color=INK,
        )
    )

for x, y, number, label in nodes.values():
    ax.add_patch(
        FancyBboxPatch(
            (x, y),
            3.1,
            1.15,
            boxstyle="round,pad=0.03,rounding_size=0.05",
            facecolor=PAPER,
            edgecolor=INK,
            linewidth=1.4,
        )
    )
    ax.text(x + 0.22, y + 0.83, number, color=ACCENT, fontsize=13, fontweight="bold", va="center")
    ax.text(x + 0.22, y + 0.43, label, color=INK, fontsize=11, fontweight="bold", va="center", ha="left", linespacing=1.12)

fig.tight_layout(pad=0.4)
fig.savefig(OUT / "three-spirals.svg", format="svg", facecolor=PAPER, metadata={"Date": None})
plt.close(fig)

fig, ax = plt.subplots(figsize=(4.2, 6.8))
ax.set_xlim(0, 8)
ax.set_ylim(0, 12)
ax.axis("off")
mobile_nodes = {
    1: (0.6, 9.5, "1", "The risk-creation\naddiction"),
    2: (0.6, 5.4, "2", "The risk-transfer\nfinance spiral"),
    3: (0.6, 1.3, "3", "The response-repeat\nspiral"),
}
for start, end, rad in [
    ((4.0, 9.4), (4.0, 6.65), 0.0),
    ((4.0, 5.3), (4.0, 2.55), 0.0),
    ((7.1, 1.8), (7.1, 10.1), 0.42),
]:
    ax.add_patch(FancyArrowPatch(start, end, connectionstyle=f"arc3,rad={rad}", arrowstyle="-|>", mutation_scale=18, linewidth=1.7, color=INK))
for x, y, number, label in mobile_nodes.values():
    ax.add_patch(FancyBboxPatch((x, y), 6.45, 1.25, boxstyle="round,pad=0.03,rounding_size=0.05", facecolor=PAPER, edgecolor=INK, linewidth=1.5))
    ax.text(x + 0.35, y + 0.91, number, color=ACCENT, fontsize=14, fontweight="bold", va="center")
    ax.text(x + 0.35, y + 0.48, label, color=INK, fontsize=12, fontweight="bold", va="center", ha="left", linespacing=1.16)
fig.tight_layout(pad=0.5)
fig.savefig(OUT / "three-spirals-mobile.svg", format="svg", facecolor=PAPER, metadata={"Date": None})
plt.close(fig)

fig, ax = plt.subplots(figsize=(7, 2.8))
df = pd.DataFrame({"group": ["LDCs", "LLDCs", "SIDS"], "mortality": [1.97, 2.43, 1.60]})
sns.barplot(data=df, x="mortality", y="group", color=INK, ax=ax, width=0.48)
ax.axvline(0.79, color=ACCENT, linewidth=2)
ax.text(0.79, -0.48, "Global 0.79", color=ACCENT, fontsize=9, ha="center")
for i, (value, multiple) in enumerate(zip([1.97, 2.43, 1.60], ["2.5×", "3.1×", "2.0×"])):
    ax.text(0.05, i, f"{value:.2f}  ({multiple})", va="center", color=PAPER, fontweight="bold", fontsize=9)
ax.set_xlim(0, 2.7)
ax.set_xlabel("Deaths per 100,000")
finish(ax, "vulnerable-mortality.svg", 7, 2.8)

horizontal("mhews-coverage.svg", ["LDCs", "LLDCs", "SIDS"], [49, 63, 38], ["49%", "63%", "38%"], 100, accent_index=(0, 2))

horizontal(
    "income-decline.svg",
    [
        "Sub-Saharan Africa",
        "South Asia",
        "Middle East and North Africa",
        "Latin America and Caribbean",
        "East Asia and Pacific",
        "Europe and Central Asia",
        "North America",
    ],
    [22, 20, 19, 17, 16, 11, 8],
    ["−22%", "−20%", "−19%", "−17%", "−16%", "−11%", "−8%"],
    25,
    accent_index=(0, 1),
)

horizontal(
    "benefit-cost.svg",
    [
        "Storm resilience, sub-Saharan Africa",
        "ODA-aligned DRR investments",
        "Multi-hazard early warning systems",
        "Climate adaptation, sectoral average",
        "Drought resilience, sub-Saharan Africa",
    ],
    [13.2, 10, 9, 5, 4],
    ["13.2:1", "10.0:1", "9.0:1", "5.0:1", "4.0:1"],
    14,
    accent_index=(0,),
)
