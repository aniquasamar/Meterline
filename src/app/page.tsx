
"use client";

import { useState } from "react";

type Estimate = {
  provider: string;
  model: string;
  modelIdentifier: string;
  totalCost: number;
  inputCost: number;
  cachedInputCost: number;
  outputCost: number;
  cacheWriteCost: number;
  verificationStatus: string;
  optimizationEligible: boolean;
  warnings: string[];
};

type ApiResponse = {
  success: boolean;
  estimates?: Estimate[];
  recommendations?: Estimate[];
  message?: string;
};

export default function Home() {
  const [inputTokens, setInputTokens] = useState("1000000");
  const [cachedInputTokens, setCachedInputTokens] = useState("200000");
  const [outputTokens, setOutputTokens] = useState("100000");
  const [cacheWriteTokens, setCacheWriteTokens] = useState("50000");
  const [cacheWriteDuration, setCacheWriteDuration] = useState("5m");
  const [pricingVariant, setPricingVariant] = useState("standard");
  const [useBatch, setUseBatch] = useState(false);

  const [results, setResults] = useState<Estimate[]>([]);
  const [recommendations, setRecommendations] = useState<Estimate[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasCalculated, setHasCalculated] = useState(false);

  async function handleCalculate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setHasCalculated(false);

    try {
      const response = await fetch("/api/calculate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputTokens: Number(inputTokens),
          cachedInputTokens: Number(cachedInputTokens),
          outputTokens: Number(outputTokens),
          cacheWriteTokens: Number(cacheWriteTokens),
          cacheWriteDuration,
          useBatch,
          pricingVariant,
        }),
      });

      const data: ApiResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Calculation failed.");
      }

      setResults(data.estimates ?? []);
      setRecommendations(data.recommendations ?? []);
      setHasCalculated(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  const cheapest = results.length
    ? Math.min(...results.map((r) => r.totalCost))
    : 0;

  function formatCost(value: number) {
    return `$${value.toFixed(6)}`;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white px-5 py-7 md:flex">
          <div className="mb-10 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
              M
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">
                Meterline
              </h1>
              <p className="text-xs text-slate-500">
                LLM Cost Optimizer
              </p>
            </div>
          </div>

          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <nav className="space-y-2">
            <a
              href="#overview"
              className="flex items-center gap-3 rounded-xl bg-indigo-50 px-3 py-3 text-sm font-semibold text-indigo-700"
            >
              <span>▦</span> Overview
            </a>
            <a
              href="#optimizer"
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-600 transition hover:bg-slate-100"
            >
              <span>⌕</span> Cost Optimizer
            </a>
            <a
              href="#models"
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-600 transition hover:bg-slate-100"
            >
              <span>◈</span> Model Comparison
            </a>
          </nav>

          <div className="mt-auto rounded-2xl bg-slate-50 p-4">
            <p className="text-sm font-semibold">Meterline</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Make smarter decisions about your AI infrastructure costs.
            </p>
            <div className="mt-3 h-1.5 rounded-full bg-slate-200">
              <div className="h-1.5 w-2/3 rounded-full bg-indigo-500" />
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Cost intelligence platform
            </p>
          </div>
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1" id="overview">

          {/* Header */}
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:px-8">
            <div>
              <p className="text-sm text-slate-500">
                Workspace / Overview
              </p>
              <h2 className="mt-1 text-xl font-bold">
                Cost Optimization Dashboard
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                ● API Connected
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                M
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-7 p-5 sm:p-8">

            {/* Intro */}
            <section>
              <p className="text-sm font-medium text-indigo-600">
                AI INFRASTRUCTURE INTELLIGENCE
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Optimize your LLM spending.
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                Compare model costs against your workload and identify
                potential savings across AI providers.
              </p>
            </section>

            {/* Summary cards */}
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Models compared</p>
                <p className="mt-3 text-3xl font-bold">
                  {hasCalculated ? results.length : "—"}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  Available pricing records
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Lowest estimated cost</p>
                <p className="mt-3 text-3xl font-bold text-emerald-600">
                  {hasCalculated && results.length
                    ? formatCost(cheapest)
                    : "—"}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  Based on current workload
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">
                  Approved recommendations
                </p>
                <p className="mt-3 text-3xl font-bold">
                  {hasCalculated ? recommendations.length : "—"}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  Verified and eligible models
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Pricing variant</p>
                <p className="mt-3 text-2xl font-bold capitalize">
                  {pricingVariant.replace("_", " ")}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  Selected pricing configuration
                </p>
              </div>
            </section>

            {/* Workload form */}
            <section
              id="optimizer"
              className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"
            >
              <div className="mb-6">
                <h2 className="text-lg font-bold">
                  Configure your workload
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter your estimated token usage to compare model costs.
                </p>
              </div>

              <form onSubmit={handleCalculate}>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Total input tokens
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={inputTokens}
                      onChange={(e) => setInputTokens(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Cached input tokens
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={cachedInputTokens}
                      onChange={(e) => setCachedInputTokens(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Output tokens
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={outputTokens}
                      onChange={(e) => setOutputTokens(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Cache-write tokens
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={cacheWriteTokens}
                      onChange={(e) => setCacheWriteTokens(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Cache-write duration
                    </label>
                    <select
                      value={cacheWriteDuration}
                      onChange={(e) => setCacheWriteDuration(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    >
                      <option value="5m">5 minutes</option>
                      <option value="1h">1 hour</option>
                      <option value="12h">12 hours</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Pricing variant
                    </label>
                    <select
                      value={pricingVariant}
                      onChange={(e) => setPricingVariant(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    >
                      <option value="standard">Standard</option>
                      <option value="off_peak">Off-peak</option>
                      <option value="peak">Peak</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-3 sm:col-span-2">
                    <input
                      id="batch"
                      type="checkbox"
                      checked={useBatch}
                      onChange={(e) => setUseBatch(e.target.checked)}
                      className="h-4 w-4 accent-indigo-600"
                    />
                    <label htmlFor="batch" className="text-sm font-medium">
                      Apply batch pricing (where available)
                    </label>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? "Calculating..." : "Calculate model costs →"}
                  </button>

                  <p className="text-xs text-slate-400">
                    Costs are estimates based on stored pricing data.
                  </p>
                </div>
              </form>

              {error && (
                <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </div>
              )}
            </section>

            {/* Results */}
            <section id="models" className="space-y-5">

              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">
                    Model cost comparison
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Estimated costs sorted from lowest to highest.
                  </p>
                </div>
                {hasCalculated && (
                  <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                    {results.length} models found
                  </span>
                )}
              </div>

              {!hasCalculated ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                  <div className="text-3xl">⌕</div>
                  <h3 className="mt-3 font-semibold">
                    Ready to compare models?
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Configure your workload above and calculate the estimated costs.
                  </p>
                </div>
              ) : results.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                  No models have matching pricing records for this variant.
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[750px] text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                          <th className="px-5 py-4">Provider / Model</th>
                          <th className="px-5 py-4">Input</th>
                          <th className="px-5 py-4">Output</th>
                          <th className="px-5 py-4">Cache</th>
                          <th className="px-5 py-4">Total cost</th>
                          <th className="px-5 py-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {results.map((item) => (
                          <tr
                            key={item.modelIdentifier}
                            className="transition hover:bg-slate-50"
                          >
                            <td className="px-5 py-4">
                              <p className="font-semibold">{item.model}</p>
                              <p className="mt-1 text-xs text-slate-500">
                                {item.provider}
                              </p>
                            </td>
                            <td className="px-5 py-4">
                              {formatCost(item.inputCost)}
                            </td>
                            <td className="px-5 py-4">
                              {formatCost(item.outputCost)}
                            </td>
                            <td className="px-5 py-4">
                              {formatCost(
                                item.cachedInputCost + item.cacheWriteCost
                              )}
                            </td>
                            <td className="px-5 py-4 font-bold">
                              {formatCost(item.totalCost)}
                            </td>
                            <td className="px-5 py-4">
                              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                                {item.verificationStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </section>

            {/* Recommendations */}
            {hasCalculated && (
              <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">
                      Recommended models
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Only verified models approved for optimization appear here.
                    </p>
                  </div>
                  <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
                    {recommendations.length} approved
                  </span>
                </div>

                {recommendations.length === 0 ? (
                  <div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                    No verified models are currently approved for recommendations.
                    The cost estimates above are available for comparison, but
                    their pricing data has not yet been fully verified.
                  </div>
                ) : (
                  <div className="mt-5 space-y-3">
                    {recommendations.map((item) => (
                      <div
                        key={item.modelIdentifier}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4"
                      >
                        <div>
                          <p className="font-semibold">{item.model}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            {item.provider}
                          </p>
                        </div>
                        <p className="font-bold text-emerald-700">
                          {formatCost(item.totalCost)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-400">
              Meterline LLM Cost Optimizer · Cost estimates depend on stored pricing data.
            </footer>

          </div>
        </main>
      </div>
    </div>
  );
}
