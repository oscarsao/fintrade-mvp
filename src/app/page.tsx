"use client";

import { useState, useMemo } from "react";
import {
  Search,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Zap,
  Rocket,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Activity,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import portfolioData from "@/data/portfolio.json";
import {
  AGENTS,
  getRatingColor,
  getRatingBg,
  getConsensus,
  type AgentType,
} from "@/lib/agents";

type Holding = (typeof portfolioData.holdings)[number];

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function TickerTape() {
  const items = portfolioData.holdings;
  return (
    <div className="w-full overflow-hidden border-b border-slate-800 bg-[#0d1321]">
      <div className="ticker-tape flex whitespace-nowrap py-2">
        {[...items, ...items].map((h, i) => (
          <span key={i} className="mx-4 inline-flex items-center gap-2 text-xs font-mono">
            <span className="font-semibold text-slate-300">{h.ticker}</span>
            <span className="text-slate-400">
              {h.type === "crypto" ? "$" : "$"}
              {h.price.toLocaleString()}
            </span>
            <span
              className={h.change >= 0 ? "text-emerald-400" : "text-red-400"}
            >
              {h.change >= 0 ? "+" : ""}
              {h.change}%
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

function MiniChart({ data, positive }: { data: number[]; positive: boolean }) {
  const chartData = data.map((v, i) => ({ m: MONTHS[i], v }));
  return (
    <ResponsiveContainer width="100%" height={60}>
      <AreaChart data={chartData}>
        <defs>
          <linearGradient id={positive ? "gUp" : "gDown"} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={positive ? "#22c55e" : "#ef4444"}
              stopOpacity={0.3}
            />
            <stop
              offset="100%"
              stopColor={positive ? "#22c55e" : "#ef4444"}
              stopOpacity={0}
            />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="v"
          stroke={positive ? "#22c55e" : "#ef4444"}
          strokeWidth={1.5}
          fill={`url(#${positive ? "gUp" : "gDown"})`}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function AgentBadge({ rating }: { rating: string }) {
  return (
    <span
      className="inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
      style={{
        color: getRatingColor(rating),
        background: getRatingBg(rating),
        border: `1px solid ${getRatingColor(rating)}33`,
      }}
    >
      {rating}
    </span>
  );
}

function HoldingCard({
  holding,
  onSelect,
}: {
  holding: Holding;
  onSelect: () => void;
}) {
  const consensus = getConsensus(holding.agents);
  const positive = holding.change >= 0;
  const lastReturn = holding.historicalReturns[holding.historicalReturns.length - 1];

  return (
    <div
      onClick={onSelect}
      className="card-hover cursor-pointer rounded-lg border border-slate-800 bg-[#1a2035] p-4"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-white">{holding.ticker}</span>
            <span className="text-[10px] uppercase tracking-wider text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded">
              {holding.type}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{holding.name}</p>
        </div>
        <div className="text-right">
          <p className="text-lg font-mono font-semibold text-white">
            {holding.type === "crypto" && holding.price > 100 ? "$" : "$"}
            {holding.price.toLocaleString()}
          </p>
          <p
            className={`text-xs font-mono font-medium flex items-center justify-end gap-0.5 ${
              positive ? "text-emerald-400" : "text-red-400"
            }`}
          >
            {positive ? (
              <TrendingUp className="w-3 h-3" />
            ) : (
              <TrendingDown className="w-3 h-3" />
            )}
            {positive ? "+" : ""}
            {holding.change}%
          </p>
        </div>
      </div>

      {/* Mini chart */}
      <div className="my-2 -mx-1">
        <MiniChart data={holding.historicalReturns} positive={lastReturn >= 0} />
      </div>

      {/* Agent ratings row */}
      <div className="flex items-center gap-1.5 mt-2">
        {AGENTS.map((agent) => {
          const a = holding.agents[agent.id as AgentType];
          return (
            <div key={agent.id} className="flex items-center gap-1">
              <span className="text-[10px] text-slate-500">{agent.icon}</span>
              <AgentBadge rating={a.rating} />
            </div>
          );
        })}
      </div>

      {/* Consensus */}
      <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-wider text-slate-500">
          Consensus
        </span>
        <AgentBadge rating={consensus.rating} />
      </div>
    </div>
  );
}

function DetailPanel({ holding }: { holding: Holding }) {
  const [expandedAgent, setExpandedAgent] = useState<string | null>(null);
  const consensus = getConsensus(holding.agents);
  const positive = holding.change >= 0;

  const chartData = holding.historicalReturns.map((v, i) => ({
    month: MONTHS[i],
    return: v,
  }));

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="rounded-lg border border-slate-800 bg-[#1a2035] p-5">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-white">{holding.ticker}</h2>
              <span className="text-xs uppercase tracking-wider text-slate-500 bg-slate-800 px-2 py-1 rounded">
                {holding.sector}
              </span>
            </div>
            <p className="text-sm text-slate-400 mt-1">{holding.name}</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-mono font-bold text-white">
              ${holding.price.toLocaleString()}
            </p>
            <p
              className={`text-sm font-mono font-semibold flex items-center justify-end gap-1 ${
                positive ? "text-emerald-400" : "text-red-400"
              }`}
            >
              {positive ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
              {positive ? "+" : ""}
              {holding.change}%
            </p>
          </div>
        </div>

        {/* Consensus bar */}
        <div
          className="mt-4 rounded-lg p-3 flex items-center justify-between"
          style={{ background: getRatingBg(consensus.rating) }}
        >
          <span className="text-xs uppercase tracking-wider text-slate-400">
            Multi-Agent Consensus
          </span>
          <div className="flex items-center gap-2">
            <span
              className="text-sm font-bold"
              style={{ color: getRatingColor(consensus.rating) }}
            >
              {consensus.rating}
            </span>
            <span className="text-xs text-slate-500">
              (score: {consensus.score})
            </span>
          </div>
        </div>
      </div>

      {/* 12M Returns Chart */}
      <div className="rounded-lg border border-slate-800 bg-[#1a2035] p-5">
        <h3 className="text-xs uppercase tracking-wider text-slate-500 mb-3">
          12-Month Returns (%)
        </h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData}>
            <XAxis
              dataKey="month"
              tick={{ fontSize: 10, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                background: "#1a2035",
                border: "1px solid #334155",
                borderRadius: "8px",
                fontSize: "12px",
                color: "#e2e8f0",
              }}
              formatter={(value) => [`${value}%`, "Return"]}
            />
            <Bar dataKey="return" radius={[3, 3, 0, 0]}>
              {chartData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.return >= 0 ? "#22c55e" : "#ef4444"}
                  fillOpacity={0.7}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-3 gap-3">
        {/* Fundamentals */}
        <div className="rounded-lg border border-slate-800 bg-[#1a2035] p-4">
          <div className="flex items-center gap-1.5 mb-3">
            <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[10px] uppercase tracking-wider text-slate-500">
              Fundamentals
            </span>
          </div>
          <div className="space-y-2 text-xs">
            {holding.fundamentals.pe !== null && (
              <div className="flex justify-between">
                <span className="text-slate-500">P/E</span>
                <span className="font-mono text-slate-300">
                  {holding.fundamentals.pe}
                </span>
              </div>
            )}
            {holding.fundamentals.pb !== null && (
              <div className="flex justify-between">
                <span className="text-slate-500">P/B</span>
                <span className="font-mono text-slate-300">
                  {holding.fundamentals.pb}
                </span>
              </div>
            )}
            {holding.fundamentals.fcf !== null && (
              <div className="flex justify-between">
                <span className="text-slate-500">FCF</span>
                <span className="font-mono text-slate-300">
                  {holding.fundamentals.fcf}
                </span>
              </div>
            )}
            {holding.fundamentals.roe !== null && (
              <div className="flex justify-between">
                <span className="text-slate-500">ROE</span>
                <span className="font-mono text-slate-300">
                  {holding.fundamentals.roe}%
                </span>
              </div>
            )}
            {holding.fundamentals.dividendYield > 0 && (
              <div className="flex justify-between">
                <span className="text-slate-500">Div Yield</span>
                <span className="font-mono text-emerald-400">
                  {holding.fundamentals.dividendYield}%
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Technical */}
        <div className="rounded-lg border border-slate-800 bg-[#1a2035] p-4">
          <div className="flex items-center gap-1.5 mb-3">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-[10px] uppercase tracking-wider text-slate-500">
              Technical
            </span>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">RSI</span>
              <span
                className={`font-mono ${
                  holding.technical.rsi > 70
                    ? "text-red-400"
                    : holding.technical.rsi < 30
                    ? "text-emerald-400"
                    : "text-slate-300"
                }`}
              >
                {holding.technical.rsi}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">MACD</span>
              <span
                className={`font-mono ${
                  holding.technical.macd === "bullish"
                    ? "text-emerald-400"
                    : holding.technical.macd === "bearish"
                    ? "text-red-400"
                    : "text-slate-400"
                }`}
              >
                {holding.technical.macd}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Trend 3M</span>
              <span
                className={`font-mono ${
                  holding.technical.trend3m === "up"
                    ? "text-emerald-400"
                    : holding.technical.trend3m === "down"
                    ? "text-red-400"
                    : "text-slate-400"
                }`}
              >
                {holding.technical.trend3m}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">SMA50</span>
              <span className="font-mono text-slate-300">
                {holding.technical.sma50.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">SMA200</span>
              <span className="font-mono text-slate-300">
                {holding.technical.sma200.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Growth */}
        <div className="rounded-lg border border-slate-800 bg-[#1a2035] p-4">
          <div className="flex items-center gap-1.5 mb-3">
            <Rocket className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-[10px] uppercase tracking-wider text-slate-500">
              Growth
            </span>
          </div>
          <div className="space-y-2 text-xs">
            {holding.growth.revenueGrowth !== null && (
              <div className="flex justify-between">
                <span className="text-slate-500">Rev Growth</span>
                <span
                  className={`font-mono ${
                    holding.growth.revenueGrowth > 0
                      ? "text-emerald-400"
                      : "text-red-400"
                  }`}
                >
                  {holding.growth.revenueGrowth > 0 ? "+" : ""}
                  {holding.growth.revenueGrowth}%
                </span>
              </div>
            )}
            {holding.growth.earningsGrowth !== null && (
              <div className="flex justify-between">
                <span className="text-slate-500">Earnings</span>
                <span
                  className={`font-mono ${
                    (holding.growth.earningsGrowth ?? 0) > 0
                      ? "text-emerald-400"
                      : "text-red-400"
                  }`}
                >
                  {(holding.growth.earningsGrowth ?? 0) > 0 ? "+" : ""}
                  {holding.growth.earningsGrowth}%
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-500">TAM</span>
              <span className="font-mono text-slate-300">
                {holding.growth.tam}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Moat</span>
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-2 h-2 rounded-full ${
                      i < holding.growth.moat
                        ? "bg-blue-400"
                        : "bg-slate-700"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Agent Analysis */}
      <div className="rounded-lg border border-slate-800 bg-[#1a2035] p-5">
        <h3 className="text-xs uppercase tracking-wider text-slate-500 mb-4">
          Agent Analysis
        </h3>
        <div className="space-y-2">
          {AGENTS.map((agent) => {
            const analysis =
              holding.agents[agent.id as AgentType];
            const isExpanded = expandedAgent === agent.id;
            return (
              <div
                key={agent.id}
                className="rounded-lg border border-slate-800 overflow-hidden"
              >
                <button
                  onClick={() =>
                    setExpandedAgent(isExpanded ? null : agent.id)
                  }
                  className="w-full flex items-center justify-between p-3 hover:bg-slate-800/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{agent.icon}</span>
                    <div className="text-left">
                      <p className="text-sm font-medium text-slate-200">
                        {agent.name}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {agent.style} Style
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <AgentBadge rating={analysis.rating} />
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-500" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500" />
                    )}
                  </div>
                </button>
                {isExpanded && (
                  <div className="px-3 pb-3 pt-1 border-t border-slate-800">
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {analysis.reason}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {agent.metrics.map((m) => (
                        <span
                          key={m}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-500"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* News */}
      <div className="rounded-lg border border-slate-800 bg-[#1a2035] p-5">
        <h3 className="text-xs uppercase tracking-wider text-slate-500 mb-3">
          Latest News
        </h3>
        <div className="space-y-2">
          {holding.news.map((n, i) => (
            <div
              key={i}
              className="flex items-start gap-2 text-xs text-slate-400"
            >
              <ExternalLink className="w-3 h-3 mt-0.5 shrink-0 text-slate-600" />
              <span>{n}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Holding | null>(null);
  const [filter, setFilter] = useState<"all" | "stock" | "crypto">("all");

  const filtered = useMemo(() => {
    return portfolioData.holdings.filter((h) => {
      const matchSearch =
        h.ticker.toLowerCase().includes(search.toLowerCase()) ||
        h.name.toLowerCase().includes(search.toLowerCase());
      const matchType = filter === "all" || h.type === filter;
      return matchSearch && matchType;
    });
  }, [search, filter]);

  const portfolioStats = useMemo(() => {
    const holdings = portfolioData.holdings;
    const gainers = holdings.filter((h) => h.change > 0).length;
    const losers = holdings.filter((h) => h.change < 0).length;
    const avgChange =
      holdings.reduce((s, h) => s + h.change, 0) / holdings.length;
    return { total: holdings.length, gainers, losers, avgChange };
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Ticker tape */}
      <TickerTape />

      {/* Header */}
      <header className="border-b border-slate-800 bg-[#0d1321] px-6 py-4">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Activity className="w-6 h-6 text-emerald-400" />
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                FinTrade
              </h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">
                Multi-Agent Portfolio Analysis
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="hidden md:flex items-center gap-6 text-xs">
            <div>
              <span className="text-slate-500">Holdings</span>
              <span className="ml-2 font-mono text-white">
                {portfolioStats.total}
              </span>
            </div>
            <div>
              <span className="text-slate-500">Gainers</span>
              <span className="ml-2 font-mono text-emerald-400">
                {portfolioStats.gainers}
              </span>
            </div>
            <div>
              <span className="text-slate-500">Losers</span>
              <span className="ml-2 font-mono text-red-400">
                {portfolioStats.losers}
              </span>
            </div>
            <div>
              <span className="text-slate-500">Avg Change</span>
              <span
                className={`ml-2 font-mono ${
                  portfolioStats.avgChange >= 0
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}
              >
                {portfolioStats.avgChange >= 0 ? "+" : ""}
                {portfolioStats.avgChange.toFixed(1)}%
              </span>
            </div>
          </div>

          {/* Agents legend */}
          <div className="hidden lg:flex items-center gap-3">
            {AGENTS.map((a) => (
              <div
                key={a.id}
                className="flex items-center gap-1.5 text-[10px]"
              >
                <span>{a.icon}</span>
                <span className="text-slate-500">{a.style}</span>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Search + Filters */}
      <div className="border-b border-slate-800 bg-[#0d1321]/50 px-6 py-3">
        <div className="max-w-[1600px] mx-auto flex items-center gap-4">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search ticker or name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-800 bg-[#1a2035] pl-9 pr-3 py-2 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-slate-600"
            />
          </div>
          <div className="flex gap-1">
            {(["all", "stock", "crypto"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                  filter === f
                    ? "bg-slate-700 text-white"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                {f === "all" ? "All" : f === "stock" ? "Stocks" : "Crypto"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 px-6 py-6">
        <div className="max-w-[1600px] mx-auto flex gap-6">
          {/* Portfolio grid */}
          <div
            className={`${
              selected ? "w-1/2 2xl:w-3/5" : "w-full"
            } transition-all`}
          >
            <div
              className={`grid gap-4 ${
                selected
                  ? "grid-cols-1 xl:grid-cols-2"
                  : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              }`}
            >
              {filtered.map((h) => (
                <HoldingCard
                  key={h.ticker}
                  holding={h}
                  onSelect={() =>
                    setSelected(
                      selected?.ticker === h.ticker ? null : h
                    )
                  }
                />
              ))}
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-20 text-slate-600">
                <Search className="w-8 h-8 mx-auto mb-3" />
                <p className="text-sm">No holdings match your search.</p>
              </div>
            )}
          </div>

          {/* Detail panel */}
          {selected && (
            <div className="w-1/2 2xl:w-2/5 sticky top-6 max-h-[calc(100vh-180px)] overflow-y-auto pr-1">
              <DetailPanel holding={selected} />
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-[#0d1321] px-6 py-3">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between text-[10px] text-slate-600">
          <span>FinTrade MVP — Demo / Educational Use Only</span>
          <span>Data is simulated. Not financial advice.</span>
        </div>
      </footer>
    </div>
  );
}
