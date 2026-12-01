from pathlib import Path
import re

import matplotlib.pyplot as plt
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


def horizontal(name, labels, values, value_labels, xmax, accent_index=()):
    df = pd.DataFrame({"label": labels, "value": values})
    order = list(reversed(labels))
    height = max(2.6, len(labels) * 0.55)
    fig, ax = plt.subplots(figsize=(7, height))
    def color(i, value):
        if i in accent_index:
            return ACCENT
        return VIZ_RAMP[min(len(VIZ_RAMP) - 1, round((value / xmax) * (len(VIZ_RAMP) - 1)))]

    palette = [color(i, value) for i, value in enumerate(values)]
    sns.barplot(data=df, x="value", y="label", order=order, hue="label", hue_order=order, palette=list(reversed(palette)), legend=False, saturation=1, ax=ax, width=0.62)
    ax.set_xlim(0, xmax)
    ax.set_xlabel("")
    for i, (raw, label) in enumerate(zip(reversed(values), reversed(value_labels))):
        inside = raw > 0.18 * xmax
        ax.text((0.02 if inside else (raw / xmax) + 0.025) * xmax, i, label, va="center", color=PAPER if inside else INK, fontweight="bold", fontsize=10)
    finish(ax, name, 7, height)


def column(name, labels, values, value_labels, ymax, accent_index):
    df = pd.DataFrame({"label": labels, "value": values})
    palette = [
        ACCENT if i in accent_index else VIZ_RAMP[round((value / ymax) * (len(VIZ_RAMP) - 1))]
        for i, value in enumerate(values)
    ]
    for filename, size, fontsize in (
        (name, (6, 2.3), 10),
        (name.replace(".svg", "-mobile.svg"), (4.8, 2.65), 12),
    ):
        fig, ax = plt.subplots(figsize=size)
        sns.barplot(data=df, x="label", y="value", hue="label", palette=palette, legend=False, saturation=1, ax=ax, width=0.62)
        ax.set(xlabel="", ylabel="", ylim=(0, ymax))
        ax.set_axisbelow(True)
        ax.grid(axis="y", color=RULE, linewidth=0.7)
        ax.grid(axis="x", visible=False)
        sns.despine(ax=ax, left=True, bottom=True)
        ax.tick_params(axis="both", length=0, labelsize=fontsize)
        for bar, value, label in zip(ax.patches, values, value_labels):
            ax.text(bar.get_x() + bar.get_width() / 2, value + ymax * 0.025, label, ha="center", va="bottom", color=INK, fontsize=fontsize, fontweight="bold")
        fig.tight_layout(pad=0.8)
        fig.savefig(OUT / filename, format="svg", facecolor=PAPER, metadata={"Date": None})
        plt.close(fig)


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

column(
    "decade-costs.svg",
    ["1970s", "1981–\n90", "1991–\n2000", "2001–\n10", "2011–\n20", "2021–\n23"],
    [65, 78, 82, 145, 195, 235],
    ["≈$65B", "≈$78B", "≈$82B", "≈$145B", "≈$195B", "≈$235B"],
    280,
    accent_index=(5,),
)

column(
    "hazard-losses.svg",
    ["Storms", "Floods", "Earth-\nquakes", "Droughts", "Extreme\nheat"],
    [2900, 1500, 1590, 307, 75],
    ["$2,900B", "$1,500B", "$1,590B", "$307B", "$75B"],
    3400,
    accent_index=(0,),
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
