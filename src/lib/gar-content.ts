/**
 * Content for the GAR 2025 "Resilience Pays" dashboard.
 * Every figure is carried over from the previous dashboard build and
 * attributes to the UNDRR Global Assessment Report 2025 chapter named beside it.
 */

export const REPORT_URL = "https://www.undrr.org/gar";
export const FEEDBACK_URL = "https://humaflo.github.io/#feedback";

export const SECTIONS = [
  { id: "costs", label: "Costs" },
  { id: "hazards", label: "Hazards" },
  { id: "spirals", label: "Spirals" },
  { id: "gap", label: "Gap" },
  { id: "economics", label: "Economics" },
  { id: "money", label: "Money" },
  { id: "actions", label: "Action" },
] as const;

export const KPIS = [
  { label: "Average annual mortality", value: "41,683", context: "deaths a year, 2015-2023", source: "Ch. 1, target A" },
  { label: "People affected annually", value: "124M+", context: "injured, displaced or with livelihoods disrupted", source: "Ch. 1, target B" },
  { label: "Infrastructure damaged a year", value: "92k+", context: "units, plus 1.6M service disruptions", source: "Ch. 1, target D" },
  { label: "Global income by 2050", value: "−19%", context: "projected decline under current trends", source: "Ch. 5 and 6" },
] as const;

export const ICEBERG = {
  direct: { value: "$202B", share: "8.8%" },
  indirect: { value: "$2.1T", share: "91.2%", undercount: "11.4×" },
  breakdown: [
    { name: "Long-term health and educational declines", usd: 540, share: "25.7%" },
    { name: "Livelihoods and informal-sector income loss", usd: 510, share: "24.3%" },
    { name: "Ecosystem and natural capital loss", usd: 430, share: "20.5%" },
    { name: "Internal displacement and migration costs", usd: 380, share: "18.1%" },
    { name: "Supply chain and infrastructure cascades", usd: 240, share: "11.4%" },
  ],
} as const;

/** Scale axis in USD billions. The euro-crisis marker is a comparison, not a GAR figure. */
export const SCALE = {
  max: 2300,
  ticks: [
    { at: 0, label: "$0" },
    { at: 500, label: "$0.5T" },
    { at: 1000, label: "$1T" },
    { at: 1500, label: "$1.5T" },
    { at: 2000, label: "$2T" },
  ],
  markers: [
    { at: 202, label: "Recorded losses", value: "$202B" },
    { at: 300, label: "Euro crisis trigger (comparison, not a GAR figure)", value: "~$300B" },
    { at: 2300, label: "True annual cost", value: "$2.3T" },
  ],
} as const;

/** Approximate direct cost per decade in USD billions a year, read from the previous chart's bar heights. */
export const DECADES = [
  { label: "1970s", usd: 65 },
  { label: "1981-90", usd: 78 },
  { label: "1991-2000", usd: 82 },
  { label: "2001-10", usd: 145 },
  { label: "2011-20", usd: 195 },
  { label: "2021-23", usd: 235 },
] as const;

export const BIG_FIVE = [
  { name: "Storms", status: "Intensifying", usd: 2900, share: 38, note: "A 1-in-100-year storm in 2050 will be more intense than today. Three of the 10 costliest climate disasters of 1970-2019 were 2017 hurricanes: Harvey $96.9B, Maria $69.4B, Irma $58.2B." },
  { name: "Floods", status: "Worsening", usd: 1500, share: 24, note: "Exposure is rising with rapid urbanization. By 2050, climate change amplifies flood intensity across many basins, especially in Asia and Africa." },
  { name: "Earthquakes", status: "Stable, costly", usd: 1590, share: 22, note: "Average annual loss for earthquakes alone puts critical infrastructure at more than $250B a year of risk. Probabilistic models flag 1-in-100 and 1-in-1000-year tail risks." },
  { name: "Droughts", status: "Expanding", usd: 307, share: 8, note: "Affect 1.8B+ people annually. 12.9% of average hydropower production is impacted. Cross-sectoral average annual loss is still missing for most economies." },
  { name: "Extreme heat", status: "Accelerating", usd: 75, share: 3, note: "Europe alone: +$2.8B a year in hospital admissions and lost productivity. Cities see a 12-15% surge in maintenance costs (about $4.5B a year). Outdoor work becomes impossible on the hottest days." },
] as const;

export const SPIRALS = [
  {
    n: 1,
    title: "The risk-creation addiction",
    sub: "Underinvestment in prevention and accumulation of new risk",
    driver: "Development keeps putting people and assets in harm's way through unplanned urbanization, ecosystem degradation, and infrastructure built without risk standards.",
    symptoms: ["Risk not priced into public investment decisions", "Land-use planning ignores hazard exposure", "Ecosystem buffers (mangroves, forests) lost", "Building codes outdated or unenforced"],
    consequence: "Each new development adds to the stock of risk that future disasters will claim, even as preparedness spending stays flat.",
    breaker: "Ring-fence DRR budgets. Mainstream risk reduction across sectors. Implement budget tagging and accountability systems.",
    action: 2,
  },
  {
    n: 2,
    title: "The risk-transfer finance spiral",
    sub: "Rising uninsurability, eroding trust, shrinking coverage",
    driver: "As losses mount, insurers retreat from high-risk regions and products become unaffordable. When a country or sector becomes uninsurable, it becomes uninvestable.",
    symptoms: ["Premiums rising faster than resilience investment", "Insurers withdrawing from whole regions (e.g. wildfire-exposed US)", "Coverage non-renewals becoming systemic", "Developing-country insurance products poorly adapted to local contexts"],
    consequence: "Risk concentration shifts back to households and governments, the actors least able to absorb catastrophic losses.",
    breaker: "Insurers price for rebuild-to-future-standard, not just replacement. Publish coverage and non-renewal data annually. Tailor products to developing-country contexts. Scale social safety nets for low-income workers.",
    action: 3,
  },
  {
    n: 3,
    title: "The response-repeat spiral",
    sub: "Repeated humanitarian response leaves no time or capacity for prevention",
    driver: "Vulnerable countries are trapped in a cycle of disaster, response, recovery, repeat. With only 3.3% of humanitarian aid going to prevention, the pattern is structural.",
    symptoms: ["Humanitarian appeals dominate funding cycles", "Anticipatory action remains underused", "Disaster forensic analysis rarely performed", "Recovery rarely reduces underlying vulnerabilities"],
    consequence: "Each cycle erodes development gains, deepens debt, and pushes countries further from achieving the SDGs.",
    breaker: "Scale anticipatory action and finance. Use disaster forensic analysis to target core vulnerabilities. Multilaterals embed resilience in sovereign loans and ODA prioritization.",
    action: 5,
  },
] as const;

export const SPIRAL_NOTE =
  "When risk creation intensifies, insurers retreat, pushing losses onto households and governments, which deepens dependence on humanitarian response. Integrated risk financing, not siloed fixes, is the report's central recommendation.";

export type TargetStatus = "On track" | "Off track" | "Mixed";

export const SENDAI_TARGETS: ReadonlyArray<{
  code: string; title: string; metric: string; change: string; status: TargetStatus;
}> = [
  { code: "A", title: "Reduce global disaster mortality", metric: "0.79 deaths per 100k", change: "−51%", status: "On track" },
  { code: "B", title: "Reduce affected people", metric: "2,028 per 100k", change: "+75%", status: "Off track" },
  { code: "C", title: "Reduce direct economic losses", metric: "$1.1T (2015-2023)", change: "Rising", status: "Off track" },
  { code: "D", title: "Reduce critical infrastructure damage", metric: "92k units a year", change: "High and rising", status: "Off track" },
  { code: "E", title: "National and local DRR strategies", metric: "131 countries", change: "+130%", status: "On track" },
  { code: "F", title: "International cooperation", metric: "89 countries supported", change: "+93%", status: "Mixed" },
  { code: "G", title: "Multi-hazard early warning systems", metric: "90 countries", change: "+53%", status: "Mixed" },
];

export const TRENDS = [
  { label: "Mortality per 100k", value: "0.79", from: "1.61", note: "Down from 1.61" },
  { label: "People affected per 100k", value: "2,028", from: "1,158", note: "Up from 1,158" },
  { label: "National strategies", value: "131", from: "57", note: "Up from 57; high-quality strategies 14 to 57" },
] as const;

export const GLOBAL_MORTALITY = 0.79;

export const VULNERABLE = [
  { name: "LDCs", full: "Least developed countries", mortality: 1.97, multiple: "2.5×" },
  { name: "LLDCs", full: "Landlocked developing countries", mortality: 2.43, multiple: "3.1×" },
  { name: "SIDS", full: "Small island developing states", mortality: 1.6, multiple: "2.0×" },
] as const;

export const MHEWS = [
  { group: "LDCs", covered: 49 },
  { group: "LLDCs", covered: 63 },
  { group: "SIDS", covered: 38 },
] as const;

export const INCOME_2050 = {
  regions: [
    { name: "Sub-Saharan Africa", pct: 22 },
    { name: "South Asia", pct: 20 },
    { name: "Middle East and North Africa", pct: 19 },
    { name: "Latin America and Caribbean", pct: 17 },
    { name: "East Asia and Pacific", pct: 16 },
    { name: "Europe and Central Asia", pct: 11 },
    { name: "North America", pct: 8 },
  ],
  note: "1-in-100-year flood, cyclone and heat events all intensify by 2050. Sub-Saharan Africa and South Asia absorb the deepest cuts.",
} as const;

export const BCR = [
  { name: "Storm resilience, sub-Saharan Africa", ratio: 13.2 },
  { name: "ODA-aligned DRR investments", ratio: 10 },
  { name: "Multi-hazard early warning systems", ratio: 9 },
  { name: "Climate adaptation, sectoral average", ratio: 5 },
  { name: "Drought resilience, sub-Saharan Africa", ratio: 4 },
] as const;

export const ACTION_AREAS = [
  {
    n: 1, title: "Democratize risk understanding",
    summary: "Quality risk information aligned to local realities is fundamental. It must be standardized, accessible, comparable, and wherever possible open source.",
    actions: ["Connect hazard data to exposure and vulnerability to pinpoint risk", "Tailor metrics (AAL + PML) for central banks, governments and project planners", "Complement metrics with resilience indicators", "Apply machine learning and AI to accelerate trend analysis"],
    leads: "National DRR agencies, meteorological offices, open-data platforms",
  },
  {
    n: 2, title: "Break the risk-creation addiction",
    summary: "Physical disaster risks must be monitored and managed like any other systemic financial risk. Governments set guardrails, spread learning, and ensure access to quality risk data.",
    actions: ["Ring-fence DRR budgets; empower responsible agencies", "Implement budget tagging and tracking for DRR losses and expenditures", "Mainstream DRR across sectors and plans", "Apply consistent resilience standards to public investment"],
    leads: "Finance ministries, cabinet offices, public pension funds",
  },
  {
    n: 3, title: "Innovate risk transfer and insurance",
    summary: "Insurance can no longer thrive unless countries and companies ensure their actions are more resilient to shocks. “When a country becomes uninsurable, it becomes uninvestable.” (PM Mia Mottley, Barbados)",
    actions: ["Insurers price for rebuild-to-future-standard, not just replacement", "Publish coverage and non-renewal data annually", "Tailor products to developing-country contexts (avoid wholesale transplants)", "Scale needs-based social safety nets for low-income workers"],
    leads: "Insurance regulators, reinsurers, ministries of social protection",
  },
  {
    n: 4, title: "Make the business case",
    summary: "The private sector accounts for about 75% of capital investment in most economies. Without risk-informed private investment, societal resilience remains out of reach.",
    actions: ["Promote co-financing partnerships for resilience innovation", "Surface hidden disaster risk in underinsured supply chains", "Use insurance risk analytics to identify safer infrastructure", "Incentivize resilient private capital through taxonomies and standards"],
    leads: "Private sector, industry associations, investors, insurers",
  },
  {
    n: 5, title: "Anticipate shocks to reduce humanitarian need",
    summary: "Many vulnerable countries remain trapped in disaster, response, recovery, repeat. Scaling anticipatory action and shifting from response to prevention is essential.",
    actions: ["Scale anticipatory action and finance", "Increase the share of aid targeting DRR beyond the current ~2% global level", "Use disaster forensic analysis to target core vulnerabilities", "Fund recovery that reduces future risk, not just restores the status quo"],
    leads: "Humanitarian agencies, OCHA, WFP, IFRC, donors",
  },
  {
    n: 6, title: "Leverage international financial mechanisms",
    summary: "Multilateral institutions must harness globalized financial markets to share risk broadly, prevent fiscal gaps, and support faster, better-targeted recovery.",
    actions: ["Embed resilience in sovereign loan program design", "Extend reinsurance-style coverage to absorb GDP-share losses for LDCs and SIDS", "Prioritize ODA toward DRR (currently 1% of ODA; should grow)", "Draw lessons from risk pooling (CCRIF, PCRIC) and the Santiago Network"],
    leads: "Multilateral development banks, IMF, ODA donors, UN system",
  },
] as const;

export const PLAYBOOKS = [
  {
    id: "finance-minister", role: "Finance minister / Treasury",
    concern: "Sovereign debt, credit ratings, fiscal space",
    stats: ["$2.3T true annual cost", "19% income decline by 2050", "Disaster-driven credit downgrades"],
    moves: ["Ring-fence DRR budgets and tag disaster-related expenditures", "Adopt AAL + PML analytics in fiscal planning", "Engage credit rating agencies on resilience performance", "Use contingent financing and pre-arranged finance facilities"],
    areas: [2, 3, 6],
  },
  {
    id: "drr-agency", role: "National DRR agency",
    concern: "Strategy implementation, multi-hazard risk reduction",
    stats: ["131 countries with national DRR strategies", "90 countries with MHEWS", "92k+ infrastructure units damaged a year"],
    moves: ["Translate national strategies into local-government action", "Close MHEWS coverage gaps in LDCs, SIDS and LLDCs", "Implement disaster forensic analysis after every event", "Build cross-sectoral national DRR platforms"],
    areas: [1, 2, 5],
  },
  {
    id: "private-insurer", role: "Insurer / Reinsurer",
    concern: "Portfolio sustainability, uninsurability, pricing",
    stats: ["1,200% BCR for storms (sub-Saharan Africa)", "Wildfire losses 2014-2023: $106B", "Coverage withdrawals rising"],
    moves: ["Price premiums for rebuild-to-future-standard, not replacement", "Publish coverage and non-renewal data annually", "Tailor products for developing-country contexts", "Use risk analytics to identify safer, more investable infrastructure"],
    areas: [3, 4],
  },
  {
    id: "multilateral-donor", role: "Multilateral donor / MDB",
    concern: "Portfolio resilience, ODA impact, systemic stability",
    stats: ["Only 1% of ODA is DRR", "Only 17 countries got dedicated DRR finance (2023)", "BCR 2:1 to 10:1+"],
    moves: ["Embed resilience in sovereign loan programs and ODA prioritization", "Extend reinsurance-style coverage for LDCs and SIDS against major disasters", "Scale debt-for-resilience swaps to free fiscal space", "Support the Santiago Network and risk-pooling mechanisms"],
    areas: [5, 6],
  },
  {
    id: "humanitarian", role: "Humanitarian coordinator",
    concern: "Anticipatory action, breaking the response-repeat cycle",
    stats: ["3.3% of humanitarian aid for prevention (down from 3.6%)", "124M+ affected a year", "1.8B+ affected by drought a year"],
    moves: ["Pre-position anticipatory finance tied to early warning triggers", "Scale forecast-based financing", "Use disaster forensic analysis to target core vulnerabilities", "Embed risk reduction in every recovery program"],
    areas: [5, 1],
  },
] as const;

export const CITATION =
  "UNDRR (2025). Global Assessment Report on Disaster Risk Reduction 2025: Resilience Pays — Financing and Investing for our Future. Geneva: United Nations Office for Disaster Risk Reduction. CC BY-NC 3.0 IGO.";
