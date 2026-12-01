from pathlib import Path
import re

import matplotlib.pyplot as plt
from matplotlib.colors import to_rgb
import pandas as pd
import seaborn as sns


OUT = Path("public/charts")
OUT.mkdir(parents=True, exist_ok=True)

CSS = Path("src/styles/gar.css").read_text()


def css_token(name):
    match = re.search(rf"--{name}:\s*(#[0-9a-fA-F]{{6}})", CSS)
    if not match:
        raise RuntimeError(f"Missing CSS token --{name}")
    return match.group(1)


INK = css_token("gar-ink")
MUTED = css_token("gar-muted")
RULE = css_token("gar-rule")
PAPER = css_token("gar-sheet")
ACCENT = css_token("gar-accent")
VIZ_RAMP = [css_token(f"gar-viz-ramp-{step}") for step in range(1, 7)]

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


def finish(ax, path, width, height, labelsize=10):
    sns.despine(ax=ax, left=True, bottom=True)
    ax.grid(axis="x", color=RULE, linewidth=0.7)
    ax.grid(axis="y", visible=False)
    ax.tick_params(axis="both", length=0, labelsize=labelsize)
    ax.set_ylabel("")
    fig = ax.figure
    fig.set_size_inches(width, height)
    fig.tight_layout(pad=0.8)
    fig.savefig(OUT / path, format="svg", facecolor=PAPER, metadata={"Date": None})
    plt.close(fig)


def horizontal(name, labels, values, value_labels, xmax, accent_index=(), top_first=False, height=None, width=7, fontsize=10, adaptive_text=False):
    if top_first:
        labels, values, value_labels = list(reversed(labels)), list(reversed(values)), list(reversed(value_labels))
        accent_index = tuple(len(labels) - 1 - i for i in accent_index)
    df = pd.DataFrame({"label": labels, "value": values})
    order = list(reversed(labels))
    height = height or max(2.6, len(labels) * 0.55)
    fig, ax = plt.subplots(figsize=(width, height))
    def color(i, value):
        if i in accent_index:
            return ACCENT
        return VIZ_RAMP[min(len(VIZ_RAMP) - 1, round((value / xmax) * (len(VIZ_RAMP) - 1)))]

    palette = [color(i, value) for i, value in enumerate(values)]
    sns.barplot(data=df, x="value", y="label", order=order, hue="label", hue_order=order, palette=list(reversed(palette)), legend=False, saturation=1, ax=ax, width=0.62)
    ax.set_xlim(0, xmax)
    ax.set_xlabel("")
    for i, (raw, label, fill) in enumerate(zip(reversed(values), reversed(value_labels), reversed(palette))):
        inside = raw > 0.18 * xmax
        components = [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in to_rgb(fill)]
        luminance = sum(v * weight for v, weight in zip(components, (0.2126, 0.7152, 0.0722)))
        text_color = INK if not inside or (adaptive_text and luminance > 0.18) else PAPER
        ax.text((0.02 if inside else (raw / xmax) + 0.025) * xmax, i, label, va="center", color=text_color, fontweight="bold", fontsize=fontsize)
    finish(ax, name, width, height, labelsize=fontsize)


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

horizontal(
    "decade-costs.svg",
    ["1970s", "1981–90", "1991–2000", "2001–10", "2011–20", "2021–23"],
    [65, 78, 82, 145, 195, 235],
    ["≈$65B", "≈$78B", "≈$82B", "≈$145B", "≈$195B", "≈$235B"],
    260,
    accent_index=(5,),
    top_first=True,
    height=3.2,
    width=6,
    fontsize=14,
    adaptive_text=True,
)

horizontal(
    "hazard-losses.svg",
    ["Storms", "Floods", "Earthquakes", "Droughts", "Extreme heat"],
    [2900, 1500, 1590, 307, 75],
    ["$2,900B", "$1,500B", "$1,590B", "$307B", "$75B"],
    3100,
    accent_index=(0,),
    top_first=True,
    height=3.2,
    width=6,
    fontsize=14,
    adaptive_text=True,
)

fig, ax = plt.subplots(figsize=(7, 2.8))
df = pd.DataFrame({"group": ["LDCs", "LLDCs", "SIDS"], "mortality": [1.97, 2.43, 1.60]})
sns.barplot(data=df, x="mortality", y="group", hue="group", palette=[VIZ_RAMP[4], VIZ_RAMP[5], VIZ_RAMP[3]], legend=False, saturation=1, ax=ax, width=0.48)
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
