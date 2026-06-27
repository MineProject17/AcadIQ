import React, { useState, useEffect } from "react";
import { AnalysisResponse, WeatherZone } from "./types";
import PerformanceBenchmark from "./components/PerformanceBenchmark";
import InteractiveMap from "./components/InteractiveMap";
import GeminiCopilot from "./components/GeminiCopilot";
import {
  Server,
  Zap,
  Play,
  RotateCcw,
  Sliders,
  Database,
  Ship,
  AlertOctagon,
  ArrowRight,
  TrendingUp,
  Cpu,
  RefreshCw,
  Clock,
  ExternalLink,
} from "lucide-react";

export default function App() {
  const [size, setSize] = useState<number>(50000);
  const [disruptions, setDisruptions] = useState<string[]>(["hurricane", "blizzard"]);
  const [data, setData] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [availableThreats, setAvailableThreats] = useState<WeatherZone[]>([]);
  const [activeTab, setActiveTab] = useState<"map" | "actions" | "carriers">("map");

  // Fetch initial config from backend
  useEffect(() => {
    async function fetchConfig() {
      try {
        const response = await fetch("/api/config");
        const json = await response.json();
        if (json.disruptions) {
          setAvailableThreats(json.disruptions);
        }
      } catch (err) {
        console.error("Error fetching config:", err);
      }
    }
    fetchConfig();
  }, []);

  // Run spatial risk pipeline analysis
  const runPipeline = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ size, disruptions }),
      });
      const json = await response.json();
      setData(json);
    } catch (err) {
      console.error("Error running accelerated pipeline:", err);
    } finally {
      setLoading(false);
    }
  };

  // Run pipeline once on mount
  useEffect(() => {
    runPipeline();
  }, []);

  const toggleDisruption = (key: string) => {
    if (disruptions.includes(key)) {
      setDisruptions(disruptions.filter((d) => d !== key));
    } else {
      setDisruptions([...disruptions, key]);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "Critical":
        return "text-red-400 bg-red-500/10 border-red-500/20";
      case "High":
        return "text-amber-400 bg-amber-500/10 border-amber-500/20";
      case "Medium":
        return "text-indigo-400 bg-indigo-500/10 border-indigo-500/20";
      default:
        return "text-slate-400 bg-slate-500/10 border-slate-500/20";
    }
  };

  return (
    <div id="logipulse-app-root" className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      {/* 1. TOP HEADER NAVIGATION */}
      <header id="app-header" className="border-b border-white/5 bg-slate-950/80 sticky top-0 z-50 backdrop-blur-md px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Zap className="w-5 h-5 text-slate-950 font-extrabold fill-slate-950" />
          </div>
          <div>
            <h1 className="text-xl font-display font-black tracking-tight text-white flex items-center gap-2">
              LogiPulse <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-mono font-medium tracking-normal uppercase">Enterprise</span>
            </h1>
            <p className="text-xs text-slate-400 font-mono">NVIDIA RAPIDS (cuDF) & BigQuery Intelligence Suite</p>
          </div>
        </div>

        {/* Current status line */}
        <div className="flex items-center gap-6 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
            <span>UTC Time: <span className="text-slate-200">2026-06-27</span></span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Cloud Run Node: <span className="text-emerald-400">GPU-Accelerated (L4)</span></span>
          </div>
        </div>
      </header>

      {/* 2. MAIN GRID LAYOUT */}
      <main id="app-main-content" className="flex-1 p-6 max-w-7xl mx-auto w-full grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* LEFT COLUMN (Controls & Performance Audit) */}
        <div id="controls-perf-column" className="xl:col-span-2 space-y-6 flex flex-col">
          {/* Controls Panel */}
          <div id="pipeline-control-panel" className="glass-panel p-6 rounded-2xl">
            <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
              <h3 className="text-sm font-bold font-display text-white uppercase tracking-wider flex items-center gap-2">
                <Sliders className="w-4.5 h-4.5 text-emerald-400" /> Pipeline Configuration Center
              </h3>
              <span className="text-[10px] text-slate-400 font-mono">Durable Cloud Ingestion</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Scale Slider */}
              <div className="space-y-3">
                <label className="text-xs font-semibold text-slate-300 flex justify-between">
                  <span>Shipment Ingestion Volume</span>
                  <span className="text-emerald-400 font-mono font-bold">{size.toLocaleString()} Rows</span>
                </label>
                <input
                  type="range"
                  min="10000"
                  max="150000"
                  step="10000"
                  value={size}
                  onChange={(e) => setSize(parseInt(e.target.value))}
                  className="w-full accent-emerald-500 bg-slate-900 rounded-lg cursor-pointer h-1.5"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>10,000 (Local Hub)</span>
                  <span>150,000 (Continental Network)</span>
                </div>
              </div>

              {/* Active Weather Simulator */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300">Weather & Operational Disruptions</label>
                <div className="flex flex-wrap gap-2">
                  {availableThreats.map((threat) => (
                    <button
                      key={threat.key}
                      onClick={() => toggleDisruption(threat.key)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-medium font-sans transition-all cursor-pointer flex items-center gap-1.5 ${
                        disruptions.includes(threat.key)
                          ? "bg-red-500/10 text-red-400 border-red-500/30 shadow-md shadow-red-500/5"
                          : "bg-slate-900 text-slate-400 border-white/5 hover:border-white/10"
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${disruptions.includes(threat.key) ? "bg-red-500" : "bg-slate-500"}`}></span>
                      {threat.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Ingestion Pipeline Visual Summary */}
            <div className="mt-5 p-3.5 bg-slate-950/50 rounded-xl border border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Database className="w-5 h-5 text-indigo-400" />
                <div className="text-left">
                  <span className="text-[10px] text-slate-400 font-mono block">INGESTION PIPELINE SOURCE</span>
                  <span className="text-xs text-slate-200 font-semibold font-mono">google_cloud.bigquery.us_freight_logistics_v2</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-slate-500 font-mono text-xs">
                <span>BigQuery SQL</span>
                <ArrowRight className="w-3.5 h-3.5" />
                <span>NVIDIA cuDF Join</span>
                <ArrowRight className="w-3.5 h-3.5" />
                <span>Spatial Weather Intersect</span>
              </div>
              <button
                onClick={runPipeline}
                disabled={loading}
                className="w-full md:w-auto px-5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 hover:bg-emerald-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-lg shadow-emerald-500/10"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> RUNNING PIPELINE...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-slate-950" /> RUN ACCELERATED PIPELINE
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Performance Audit Module */}
          {data ? (
            <PerformanceBenchmark
              cpu={data.performance.cpu}
              gpu={data.performance.gpu}
              totalRows={data.metadata.totalRows}
            />
          ) : (
            <div className="flex-1 glass-panel p-8 rounded-2xl flex items-center justify-center">
              <LoaderIndicator text="Waiting for pipeline dataset..." />
            </div>
          )}

          {/* Operational Risk Visualizer (Tabs for Map, Actions, Carrier aggregations) */}
          <div id="logistics-risk-visualizer" className="glass-panel rounded-2xl flex-1 flex flex-col overflow-hidden">
            <div className="px-6 pt-4 bg-slate-950/40 border-b border-white/5 flex items-center justify-between">
              <div className="flex gap-4">
                <button
                  onClick={() => setActiveTab("map")}
                  className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 cursor-pointer transition-all ${
                    activeTab === "map" ? "border-emerald-500 text-white" : "border-transparent text-slate-400 hover:text-slate-300"
                  }`}
                >
                  Spatial Network Map
                </button>
                <button
                  onClick={() => setActiveTab("actions")}
                  className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 cursor-pointer transition-all ${
                    activeTab === "actions" ? "border-emerald-500 text-white" : "border-transparent text-slate-400 hover:text-slate-300"
                  }`}
                >
                  Recommended Actions ({data?.criticalActions.length || 0})
                </button>
                <button
                  onClick={() => setActiveTab("carriers")}
                  className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 cursor-pointer transition-all ${
                    activeTab === "carriers" ? "border-emerald-500 text-white" : "border-transparent text-slate-400 hover:text-slate-300"
                  }`}
                >
                  Carrier Disruption Rate
                </button>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 px-2 py-0.5 bg-emerald-500/10 rounded-full mb-3 border border-emerald-500/10">
                ACTIVE PIPELINE METRICS
              </span>
            </div>

            <div className="p-6 flex-1 bg-slate-900/10 min-h-[420px]">
              {loading ? (
                <div className="h-full flex items-center justify-center">
                  <LoaderIndicator text="Computing active logistics spatial join..." />
                </div>
              ) : activeTab === "map" && data ? (
                <InteractiveMap
                  shipments={data.sampleShipments}
                  threats={availableThreats}
                  selectedDisruptions={disruptions}
                />
              ) : activeTab === "actions" && data ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                    <span>Critical Shipments Mapped Inside Threat Zones (Score &gt; 70)</span>
                    <span>Displaying top 8 recommendations</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/5 text-[10px] font-mono text-slate-400 uppercase">
                          <th className="py-2.5">ID</th>
                          <th className="py-2.5">Priority</th>
                          <th className="py-2.5">Disruption Zone</th>
                          <th className="py-2.5">Carrier</th>
                          <th className="py-2.5">Asset Value</th>
                          <th className="py-2.5 text-right">Action Recommendation</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.criticalActions.slice(0, 8).map((action, idx) => (
                          <tr key={idx} className="border-b border-white/5 hover:bg-white/25 text-xs text-slate-300">
                            <td className="py-3 font-mono text-white">{action.shipmentId}</td>
                            <td className="py-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${getPriorityColor(action.priority)}`}>
                                {action.priority}
                              </span>
                            </td>
                            <td className="py-3 font-mono text-red-400">{action.disruption}</td>
                            <td className="py-3">{action.carrier}</td>
                            <td className="py-3 font-mono">${action.value.toLocaleString()}</td>
                            <td className="py-3 text-right">
                              <span className="text-emerald-400 font-medium font-mono text-[11px] bg-emerald-500/5 px-2 py-1 rounded border border-emerald-500/10">
                                {action.alternativeRoute}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : activeTab === "carriers" && data ? (
                <div className="space-y-6">
                  <div className="text-xs text-slate-400 font-mono">
                    NVIDIA RAPIDS real-time aggregations (Grouping millions of shipment records by carrier index in milliseconds)
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {data.aggregations.byCarrier.map((c, i) => (
                      <div key={i} className="glass-panel p-4 rounded-xl flex flex-col justify-between border-white/5">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-bold text-white font-display">{c.carrier}</span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                            c.disruptionRate > 20 ? "bg-red-500/10 text-red-400" : "bg-emerald-500/10 text-emerald-400"
                          }`}>
                            {c.disruptionRate}% Disrupted
                          </span>
                        </div>
                        <div className="space-y-1.5 text-xs font-mono text-slate-400 mt-2">
                          <div className="flex justify-between">
                            <span>Total Shipments:</span>
                            <span className="text-slate-200">{c.totalCount.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Disrupted Assets:</span>
                            <span className="text-slate-200">{c.disruptedCount.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Value on Hold:</span>
                            <span className="text-white font-bold">${Math.round(c.totalValue / 1000000)}M</span>
                          </div>
                        </div>
                        {/* Progress Bar */}
                        <div className="w-full bg-slate-950 h-1.5 rounded-full mt-3 overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${c.disruptionRate > 20 ? "bg-red-500" : "bg-emerald-500"}`}
                            style={{ width: `${c.disruptionRate}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-500">
                  Select config options and run pipeline.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (Gemini Enterprise Copilot Intelligence Desk) */}
        <div id="gemini-copilot-column" className="space-y-6 flex flex-col">
          {/* Active stats card */}
          <div id="active-summary-metrics-card" className="glass-panel p-5 rounded-2xl border-emerald-500/10 bg-slate-950/20">
            <h4 className="text-xs font-bold font-display text-white uppercase tracking-wider mb-3">Live Risk Assessment Metrics</h4>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-slate-900/60 p-3 rounded-xl border border-white/5">
                <span className="text-[9px] text-slate-500 uppercase tracking-wider font-mono block mb-1">Critical Risks Mapped</span>
                <span className="text-xl font-bold text-red-500 font-display">
                  {loading ? "-" : data ? data.criticalActions.length : "0"}
                </span>
              </div>
              <div className="bg-slate-900/60 p-3 rounded-xl border border-white/5">
                <span className="text-[9px] text-slate-500 uppercase tracking-wider font-mono block mb-1">Active Storm Layers</span>
                <span className="text-xl font-bold text-sky-400 font-display">{disruptions.length}</span>
              </div>
            </div>
          </div>

          {/* Copilot Component */}
          <div className="flex-1 flex flex-col">
            {data ? (
              <GeminiCopilot
                activeThreats={availableThreats.filter((t) => disruptions.includes(t.key))}
                totalRows={data.metadata.totalRows}
                highRiskCount={data.criticalActions.length}
                cpuTime={data.performance.cpu.timeMs}
                gpuTime={data.performance.gpu.timeMs}
                speedup={data.performance.gpu.speedup || 125}
              />
            ) : (
              <div className="flex-1 glass-panel p-8 rounded-2xl flex items-center justify-center">
                <LoaderIndicator text="Configuring intelligence chat desk..." />
              </div>
            )}
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-white/5 bg-slate-950 py-4 px-6 mt-12 text-center text-[11px] text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2">
          <span>LogiPulse™ © 2026. Built with Google Cloud & NVIDIA RAPIDS.</span>
          <div className="flex gap-4">
            <a href="https://rapids.ai/" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 transition-colors flex items-center gap-1">
              NVIDIA RAPIDS <ExternalLink className="w-3 h-3" />
            </a>
            <a href="https://cloud.google.com/bigquery" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 transition-colors flex items-center gap-1">
              Google Cloud BigQuery <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

interface LoaderIndicatorProps {
  text: string;
}

function LoaderIndicator({ text }: LoaderIndicatorProps) {
  return (
    <div className="flex flex-col items-center gap-3">
      <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin" />
      <span className="text-xs font-mono text-slate-400">{text}</span>
    </div>
  );
}
