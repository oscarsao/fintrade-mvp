export type AgentType = "fundamental" | "momentum" | "growth";

export interface AgentInfo {
  id: AgentType;
  name: string;
  style: string;
  icon: string;
  description: string;
  color: string;
  metrics: string[];
}

export const AGENTS: AgentInfo[] = [
  {
    id: "fundamental",
    name: "The Fundamentalist",
    style: "Buffett",
    icon: "\u{1F4CA}",
    description: "Deep value analysis. P/E, cash flow, debt ratios. Looks for undervalued assets with strong fundamentals.",
    color: "#22c55e",
    metrics: ["P/E", "P/B", "FCF", "Debt/Equity", "ROE", "Div Yield"],
  },
  {
    id: "momentum",
    name: "The Momentum Trader",
    style: "Soros",
    icon: "\u26A1",
    description: "Technical analysis and trend following. RSI, MACD, moving averages. Times entries and exits.",
    color: "#f59e0b",
    metrics: ["RSI", "MACD", "SMA50", "SMA200", "Trend 3M", "Volume"],
  },
  {
    id: "growth",
    name: "Growth Tech Analyst",
    style: "Lynch",
    icon: "\u{1F680}",
    description: "Revenue growth, TAM expansion, competitive moats. Finds tomorrow's leaders today.",
    color: "#3b82f6",
    metrics: ["Rev Growth", "Earnings Growth", "TAM", "Moat"],
  },
];

export function getRatingColor(rating: string): string {
  const r = rating.toUpperCase();
  if (r.includes("STRONG")) return "#22c55e";
  if (r.includes("BUY") || r.includes("SPECULATIVE")) return "#22c55e";
  if (r.includes("SELL")) return "#ef4444";
  if (r.includes("HOLD") || r === "N/A") return "#f59e0b";
  return "#6b7280";
}

export function getRatingBg(rating: string): string {
  const r = rating.toUpperCase();
  if (r.includes("BUY") || r.includes("STRONG") || r.includes("SPECULATIVE")) return "rgba(34,197,94,0.1)";
  if (r.includes("SELL")) return "rgba(239,68,68,0.1)";
  return "rgba(245,158,11,0.1)";
}

export function getConsensus(agents: Record<string, { rating: string }>): { rating: string; score: number } {
  let score = 0;
  const values = Object.values(agents);
  for (const a of values) {
    const r = a.rating.toUpperCase();
    if (r.includes("STRONG")) score += 2;
    else if (r.includes("BUY") || r.includes("SPECULATIVE")) score += 1;
    else if (r.includes("HOLD") || r === "N/A") score += 0;
    else if (r.includes("SELL")) score -= 1;
  }
  const avg = score / values.length;
  if (avg >= 1) return { rating: "BUY", score };
  if (avg <= -0.5) return { rating: "SELL", score };
  return { rating: "HOLD", score };
}
