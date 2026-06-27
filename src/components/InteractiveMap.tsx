import React, { useState } from "react";
import { Shipment, WeatherZone } from "../types";
import { MapPin, AlertTriangle, Ship, ThermometerSnowflake, Compass, Navigation } from "lucide-react";

interface InteractiveMapProps {
  shipments: Shipment[];
  threats: WeatherZone[];
  selectedDisruptions: string[];
}

export default function InteractiveMap({ shipments, threats, selectedDisruptions }: InteractiveMapProps) {
  const [hoveredHub, setHoveredHub] = useState<any>(null);
  const [hoveredShipment, setHoveredShipment] = useState<Shipment | null>(null);

  // US geographical hubs mapping
  const HUBS = [
    { name: "Seattle", lat: 47.6062, lng: -122.3321, type: "major" },
    { name: "San Francisco", lat: 37.7749, lng: -122.4194, type: "major" },
    { name: "Los Angeles", lat: 34.0522, lng: -118.2437, type: "major" },
    { name: "Denver", lat: 39.7392, lng: -104.9903, type: "inland" },
    { name: "Dallas", lat: 32.7767, lng: -96.7970, type: "inland" },
    { name: "Chicago", lat: 41.8781, lng: -87.6298, type: "major" },
    { name: "New York", lat: 40.7128, lng: -74.0060, type: "major" },
    { name: "Atlanta", lat: 33.7490, lng: -84.3880, type: "inland" },
    { name: "Miami", lat: 25.7617, lng: -80.1918, type: "major" },
    { name: "Houston", lat: 29.7604, lng: -95.3698, type: "major" },
    { name: "Boston", lat: 42.3601, lng: -71.0589, type: "major" },
    { name: "Detroit", lat: 42.3314, lng: -83.0458, type: "inland" },
  ];

  // Map projection coordinates: Lng ranges from -125 to -67, Lat ranges from 24 to 50
  const projectLng = (lng: number) => {
    return ((lng - (-125)) / (-67 - (-125))) * 100; // returns % width
  };

  const projectLat = (lat: number) => {
    // Invert Y axis for SVG rendering
    return 100 - ((lat - 24) / (50 - 24)) * 100; // returns % height
  };

  // Pre-calculate line connections between hubs with high shipment volume
  const NETWORK_CORRIDORS = [
    { from: "Seattle", to: "Chicago" },
    { from: "Seattle", to: "Denver" },
    { from: "San Francisco", to: "Denver" },
    { from: "Los Angeles", to: "Dallas" },
    { from: "Los Angeles", to: "Denver" },
    { from: "Dallas", to: "Houston" },
    { from: "Dallas", to: "Atlanta" },
    { from: "Chicago", to: "Detroit" },
    { from: "Chicago", to: "New York" },
    { from: "Detroit", to: "Boston" },
    { from: "Atlanta", to: "Miami" },
    { from: "Atlanta", to: "New York" },
    { from: "Houston", to: "Atlanta" },
    { from: "New York", to: "Boston" },
  ];

  // Group shipments passing through hubs to calculate metrics
  const getHubStats = (cityName: string) => {
    const outgoing = shipments.filter(s => s.origin === cityName);
    const incoming = shipments.filter(s => s.destination === cityName);
    const delayed = [...outgoing, ...incoming].filter(s => s.riskScore > 60).length;
    const totalCount = outgoing.length + incoming.length;
    const totalValue = [...outgoing, ...incoming].reduce((acc, s) => acc + s.value, 0);

    return {
      name: cityName,
      outgoingCount: outgoing.length,
      incomingCount: incoming.length,
      totalCount,
      delayedCount: delayed,
      disruptionPercent: totalCount > 0 ? Math.round((delayed / totalCount) * 100) : 0,
      totalValue: Math.round(totalValue / 1000000), // Millions
    };
  };

  return (
    <div id="interactive-map-panel" className="glass-panel p-6 rounded-2xl flex flex-col justify-between h-[480px] relative overflow-hidden">
      {/* Map Control Title */}
      <div className="flex items-center justify-between mb-4 z-10">
        <div>
          <h4 className="text-base font-semibold font-display text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-emerald-400 animate-spin-slow" /> Real-Time Spatial Risk Network
          </h4>
          <p className="text-xs text-slate-400">Pulsing nodes indicate active shipment vectors mapped over threat zones</p>
        </div>
        <div className="flex items-center gap-4 text-[10px] font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block shadow-emerald-500/50 shadow"></span>
            <span className="text-slate-400">Normal</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block shadow-amber-500/50 shadow"></span>
            <span className="text-slate-400">Risk Warning</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block shadow-red-500/50 shadow animate-ping"></span>
            <span className="text-slate-400">Critical Threat</span>
          </div>
        </div>
      </div>

      {/* SVG Canvas Map */}
      <div id="svg-map-canvas" className="relative w-full flex-1 bg-slate-950/40 rounded-xl border border-white/5 overflow-hidden">
        {/* US Outline Silhouette Mockup (Simplistic aesthetic grids) */}
        <div className="absolute inset-0 grid grid-cols-12 grid-rows-6 opacity-10 pointer-events-none">
          {Array.from({ length: 72 }).map((_, i) => (
            <div key={i} className="border-t border-l border-slate-500 text-[8px] font-mono p-1">
              {i % 8 === 0 ? `ZONE-${i}` : ""}
            </div>
          ))}
        </div>

        <svg className="w-full h-full min-h-[300px]" viewBox="0 0 100 100" preserveAspectRatio="none">
          {/* 1. Draw Network Corridors (Legs) */}
          <g id="svg-legs">
            {NETWORK_CORRIDORS.map((corridor, idx) => {
              const fromHub = HUBS.find(h => h.name === corridor.from);
              const toHub = HUBS.find(h => h.name === corridor.to);
              if (!fromHub || !toHub) return null;

              const x1 = projectLng(fromHub.lng);
              const y1 = projectLat(fromHub.lat);
              const x2 = projectLng(toHub.lng);
              const y2 = projectLat(toHub.lat);

              // Check if corridor passes through any active weather zones to color it warning/danger
              let isDisrupted = false;
              let isCritical = false;

              threats.forEach(t => {
                const threatActive = selectedDisruptions.includes(t.key);
                if (!threatActive) return;

                // Midpoint approximation for disruption
                const midLat = (fromHub.lat + toHub.lat) / 2;
                const midLng = (fromHub.lng + toHub.lng) / 2;
                const distToThreat = Math.sqrt(Math.pow(midLat - t.centerLat, 2) + Math.pow(midLng - t.centerLng, 2)) * 111; // Approx km

                if (distToThreat <= t.radiusKm) {
                  isDisrupted = true;
                  if (t.severity === "Extreme") isCritical = true;
                }
              });

              let strokeColor = "rgba(255, 255, 255, 0.08)";
              if (isCritical) strokeColor = "rgba(239, 68, 68, 0.25)";
              else if (isDisrupted) strokeColor = "rgba(245, 158, 11, 0.25)";

              return (
                <line
                  key={`corridor-${idx}`}
                  x1={`${x1}%`}
                  y1={`${y1}%`}
                  x2={`${x2}%`}
                  y2={`${y2}%`}
                  stroke={strokeColor}
                  strokeWidth="0.3"
                  strokeDasharray={isDisrupted ? "1 1" : ""}
                />
              );
            })}
          </g>

          {/* 2. Draw Active Disruption Weather Threat Circles */}
          <g id="svg-disruption-zones">
            {threats.map((threat) => {
              const isActive = selectedDisruptions.includes(threat.key);
              if (!isActive) return null;

              const cx = projectLng(threat.centerLng);
              const cy = projectLat(threat.centerLat);
              
              // Scale radius mathematically relative to coordinate space
              const r = (threat.radiusKm / 111) * 1.5; // conversion approximation

              const fillColor = threat.type === "Hurricane" 
                ? "rgba(239, 68, 68, 0.15)" 
                : threat.type === "Blizzard"
                ? "rgba(56, 189, 248, 0.15)"
                : "rgba(245, 158, 11, 0.15)";

              const strokeColor = threat.type === "Hurricane"
                ? "rgba(239, 68, 68, 0.4)"
                : threat.type === "Blizzard"
                ? "rgba(56, 189, 248, 0.4)"
                : "rgba(245, 158, 11, 0.4)";

              return (
                <g key={`threat-g-${threat.id}`}>
                  {/* Outer pulsing ring */}
                  <circle
                    cx={`${cx}%`}
                    cy={`${cy}%`}
                    r={`${r}%`}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="0.25"
                    className="animate-pulse"
                  />
                  {/* Filled threat area */}
                  <circle
                    cx={`${cx}%`}
                    cy={`${cy}%`}
                    r={`${r * 0.85}%`}
                    fill={fillColor}
                    stroke="none"
                  />
                  {/* Alert Icon at center */}
                  <foreignObject
                    x={`calc(${cx}% - 8px)`}
                    y={`calc(${cy}% - 8px)`}
                    width="16"
                    height="16"
                  >
                    <div className="flex items-center justify-center w-full h-full bg-slate-900/90 rounded-full border border-red-500/50 shadow shadow-red-500/20">
                      {threat.type === "Blizzard" ? (
                        <ThermometerSnowflake className="w-2.5 h-2.5 text-sky-400" />
                      ) : threat.type === "PortStrike" ? (
                        <Ship className="w-2.5 h-2.5 text-amber-500" />
                      ) : (
                        <AlertTriangle className="w-2.5 h-2.5 text-red-500" />
                      )}
                    </div>
                  </foreignObject>
                </g>
              );
            })}
          </g>

          {/* 3. Draw Selected Shipment Nodes (Max 70 sampled points for clean, non-laggy UI) */}
          <g id="svg-shipments">
            {shipments.slice(0, 75).map((s) => {
              const cx = projectLng(s.currentLng);
              const cy = projectLat(s.currentLat);

              let fillColor = "#10b981"; // Low risk
              let r = "0.45";

              if (s.riskScore > 75) {
                fillColor = "#ef4444"; // High risk
                r = "0.75";
              } else if (s.riskScore > 40) {
                fillColor = "#f59e1b"; // Mid risk
                r = "0.6";
              }

              return (
                <circle
                  key={`shipment-dot-${s.id}`}
                  cx={`${cx}%`}
                  cy={`${cy}%`}
                  r={`${r}%`}
                  fill={fillColor}
                  stroke="#0b0f19"
                  strokeWidth="0.15"
                  className={s.riskScore > 75 ? "animate-pulse cursor-pointer" : "cursor-pointer"}
                  onMouseEnter={() => setHoveredShipment(s)}
                  onMouseLeave={() => setHoveredShipment(null)}
                />
              );
            })}
          </g>

          {/* 4. Draw Major Logistics Cities (Hubs) */}
          <g id="svg-hubs">
            {HUBS.map((hub) => {
              const cx = projectLng(hub.lng);
              const cy = projectLat(hub.lat);

              const stats = getHubStats(hub.name);
              const hasCriticalDelay = stats.disruptionPercent > 35;

              return (
                <g 
                  key={`hub-g-${hub.name}`}
                  onMouseEnter={() => setHoveredHub(stats)}
                  onMouseLeave={() => setHoveredHub(null)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={`${cx}%`}
                    cy={`${cy}%`}
                    r="0.9%"
                    fill="#1e293b"
                    stroke={hasCriticalDelay ? "#ef4444" : "#10b981"}
                    strokeWidth="0.35"
                  />
                  <circle
                    cx={`${cx}%`}
                    cy={`${cy}%`}
                    r="0.4%"
                    fill={hasCriticalDelay ? "#ef4444" : "#10b981"}
                  />
                </g>
              );
            })}
          </g>
        </svg>

        {/* --- MAP TOOLTIPS --- */}

        {/* Shipment Hover Tooltip */}
        {hoveredShipment && (
          <div 
            className="absolute z-20 glass-panel p-3 rounded-lg text-[11px] max-w-[200px] pointer-events-none border-slate-500/30 shadow-lg shadow-black/80"
            style={{ 
              left: `calc(${projectLng(hoveredShipment.currentLng)}% - 100px)`, 
              top: `calc(${projectLat(hoveredShipment.currentLat)}% - 110px)` 
            }}
          >
            <div className="flex justify-between font-mono font-bold text-white mb-1">
              <span>{hoveredShipment.id}</span>
              <span className={hoveredShipment.riskScore > 75 ? "text-red-400" : hoveredShipment.riskScore > 40 ? "text-amber-400" : "text-emerald-400"}>
                Risk: {hoveredShipment.riskScore}%
              </span>
            </div>
            <div className="text-slate-400">
              <p>Carrier: <span className="text-slate-200">{hoveredShipment.carrier}</span></p>
              <p>Val: <span className="text-slate-200">${hoveredShipment.value.toLocaleString()}</span></p>
              <p>Origin: <span className="text-slate-200">{hoveredShipment.origin}</span></p>
              <p>Dest: <span className="text-slate-200">{hoveredShipment.destination}</span></p>
              {hoveredShipment.threatName !== "None" && (
                <p className="text-red-400 font-semibold mt-1">⚠️ {hoveredShipment.threatName}</p>
              )}
            </div>
          </div>
        )}

        {/* Hub City Hover Tooltip */}
        {hoveredHub && (
          <div 
            className="absolute z-20 glass-panel p-4 rounded-xl text-xs max-w-[240px] pointer-events-none border-emerald-500/30 shadow-2xl shadow-black/90"
            style={{ 
              left: `calc(${projectLng(HUBS.find(h => h.name === hoveredHub.name)!.lng)}% - 120px)`, 
              top: `calc(${projectLat(HUBS.find(h => h.name === hoveredHub.name)!.lat)}% - 160px)` 
            }}
          >
            <div className="flex justify-between items-center border-b border-white/5 pb-1.5 mb-2">
              <span className="font-display font-bold text-white flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" /> {hoveredHub.name} Hub
              </span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                hoveredHub.disruptionPercent > 35 ? "bg-red-500/25 text-red-400 border border-red-500/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/10"
              }`}>
                {hoveredHub.disruptionPercent}% Disrupted
              </span>
            </div>
            <div className="space-y-1 text-slate-400 font-mono text-[11px]">
              <div className="flex justify-between">
                <span>Active Outgoing:</span>
                <span className="text-slate-200">{hoveredHub.outgoingCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Active Incoming:</span>
                <span className="text-slate-200">{hoveredHub.incomingCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Value at Risk:</span>
                <span className="text-slate-100 font-semibold">${hoveredHub.totalValue}M</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Disrupted Shipments:</span>
                <span className="text-amber-400 font-bold">{hoveredHub.delayedCount}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Map Legend Footer */}
      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/5 pt-3 text-[10px] text-slate-400">
        <div>
          <span className="text-slate-300 font-semibold block">Inland Logistics:</span>
          Atlanta, Denver, Detroit, Dallas.
        </div>
        <div>
          <span className="text-slate-300 font-semibold block">Gateway Ports:</span>
          LA, NY, Seattle, Boston, San Francisco.
        </div>
        <div>
          <span className="text-slate-300 font-semibold block">Risk Aggregation:</span>
          Nodes computed by merging weather distances with supplier tiers.
        </div>
      </div>
    </div>
  );
}
