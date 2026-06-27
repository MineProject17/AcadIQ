import React, { useState, useRef, useEffect } from "react";
import { ChatMessage, WeatherZone } from "../types";
import { Bot, User, Send, Sparkles, Loader2, Clipboard, Check } from "lucide-react";

interface GeminiCopilotProps {
  activeThreats: WeatherZone[];
  totalRows: number;
  highRiskCount: number;
  cpuTime: number;
  gpuTime: number;
  speedup: number;
}

export default function GeminiCopilot({
  activeThreats,
  totalRows,
  highRiskCount,
  cpuTime,
  gpuTime,
  speedup,
}: GeminiCopilotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init",
      sender: "copilot",
      text: "Greetings. I am your GPU-Accelerated Logistics Intelligence Copilot.\n\nOur current risk pipeline is online, tracking **" +
        totalRows.toLocaleString() + "** shipment records. Standard spatial CPU queries take substantial time, but our **NVIDIA cuDF** pipeline reduces this latency by **" +
        speedup + "x**.\n\nAsk me to draft alerts for carriers, pinpoint critical bottlenecks in active threat zones, or model alternative logistics corridors.",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMessage: ChatMessage = {
      id: Math.random().toString(),
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          dashboardState: {
            totalRows,
            highRiskCount,
            cpuTime,
            gpuTime,
            speedup,
            activeThreats: activeThreats.map((t) => ({ name: t.name, severity: t.severity })),
          },
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: Math.random().toString(),
            sender: "copilot",
            text: data.reply,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
      } else {
        throw new Error(data.error || "Copilot offline");
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: Math.random().toString(),
          sender: "copilot",
          text: "⚠️ Operation failed. The local API key is either missing or has expired. Please verify your GEMINI_API_KEY inside the secrets panel.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, msgId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(msgId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Basic regex markdown line converter for visual formatting of headers, bold, bullets, and blocks
  const renderMessageContent = (text: string) => {
    return text.split("\n").map((line, i) => {
      // Code blocks
      if (line.startsWith("```")) {
        return null; // hide codeblock markers
      }
      // Headers
      if (line.startsWith("### ")) {
        return <h5 key={i} className="text-sm font-bold font-display text-white mt-3 mb-1">{line.replace("### ", "")}</h5>;
      }
      if (line.startsWith("## ")) {
        return <h4 key={i} className="text-base font-bold font-display text-emerald-400 mt-4 mb-2">{line.replace("## ", "")}</h4>;
      }
      if (line.startsWith("# ")) {
        return <h3 key={i} className="text-lg font-bold font-display text-white mt-4 mb-2">{line.replace("# ", "")}</h3>;
      }
      // Bullet items
      if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
        const content = line.trim().substring(2);
        return (
          <li key={i} className="ml-4 list-disc text-slate-300 text-xs leading-relaxed mb-1">
            {formatBoldText(content)}
          </li>
        );
      }
      // Number items
      if (/^\d+\.\s/.test(line.trim())) {
        const content = line.trim().replace(/^\d+\.\s/, "");
        return (
          <li key={i} className="ml-4 list-decimal text-slate-300 text-xs leading-relaxed mb-1">
            {formatBoldText(content)}
          </li>
        );
      }
      // Regular line
      return line.trim() === "" ? (
        <div key={i} className="h-2"></div>
      ) : (
        <p key={i} className="text-slate-300 text-xs leading-relaxed mb-2">
          {formatBoldText(line)}
        </p>
      );
    });
  };

  // Helper to format bold text: **text** -> <strong>text</strong>
  const formatBoldText = (text: string) => {
    const parts = text.split(/\*\*([\s\S]*?)\*\*/g);
    return parts.map((part, idx) => {
      if (idx % 2 === 1) {
        return <strong key={idx} className="font-semibold text-emerald-400">{part}</strong>;
      }
      return part;
    });
  };

  const QUICK_PROMPTS = [
    { label: "Draft Reroute Notification", prompt: "Draft an urgent rerouting alert to Swift Wing Carriers bypassing the Mid-Atlantic weather system." },
    { label: "Analyze Port-Strike Risk", prompt: "Summarize the financial risk and supplier parts impacted by the current Port of NY strike." },
    { label: "Recommend Rerouting", prompt: "Which alternate logistics hubs can we use to bypass the Chicago Blizzard for high-priority shipments?" },
  ];

  return (
    <div id="gemini-copilot-panel" className="glass-panel rounded-2xl flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-white/5 bg-slate-900/60 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
            <Bot className="w-4.5 h-4.5 text-emerald-400" />
          </div>
          <div>
            <h4 className="text-xs font-bold font-display text-white uppercase tracking-wider flex items-center gap-1.5">
              Operations Copilot <Sparkles className="w-3 h-3 text-emerald-400" />
            </h4>
            <p className="text-[10px] text-slate-400">Gemini-3.5-Flash Active</p>
          </div>
        </div>
      </div>

      {/* Messages Scrolling Grid */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[300px]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
          >
            <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono mb-1">
              {msg.sender === "user" ? (
                <>
                  <span>You</span> <User className="w-3 h-3" />
                </>
              ) : (
                <>
                  <Bot className="w-3 h-3 text-emerald-400" /> <span>LogiPulse Agent</span>
                </>
              )}
              <span>• {msg.timestamp}</span>
            </div>

            <div
              className={`max-w-[90%] p-3.5 rounded-2xl relative group ${
                msg.sender === "user"
                  ? "bg-emerald-500/10 border border-emerald-500/30 text-white rounded-tr-none"
                  : "bg-slate-900/80 border border-white/5 rounded-tl-none text-slate-200"
              }`}
            >
              {msg.sender === "copilot" && (
                <button
                  onClick={() => copyToClipboard(msg.text, msg.id)}
                  className="absolute right-2 top-2 p-1 bg-slate-800 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-700 text-slate-400"
                  title="Copy to clipboard"
                >
                  {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Clipboard className="w-3.5 h-3.5" />}
                </button>
              )}
              {renderMessageContent(msg.text)}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex flex-col items-start">
            <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono mb-1">
              <Bot className="w-3 h-3 text-emerald-400" /> <span>LogiPulse Agent is analyzing...</span>
            </div>
            <div className="max-w-[70%] p-4 bg-slate-900/80 border border-white/5 rounded-2xl rounded-tl-none flex items-center gap-3">
              <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />
              <span className="text-xs text-slate-400 font-mono">Running GPU analytics...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Quick Prompts Suggestions */}
      {messages.length === 1 && (
        <div className="px-4 pb-2 pt-1 border-t border-white/5 bg-slate-900/30">
          <div className="text-[9px] text-slate-500 font-mono uppercase mb-2">Operational Actions Suggestions</div>
          <div className="flex flex-col gap-1.5">
            {QUICK_PROMPTS.map((qp, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(qp.prompt)}
                className="w-full text-left text-[11px] px-2.5 py-1.5 rounded bg-slate-850 hover:bg-slate-800 border border-white/5 text-slate-300 hover:text-white transition-colors overflow-hidden text-ellipsis whitespace-nowrap font-sans"
              >
                💡 {qp.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Field Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(input);
        }}
        className="p-3 border-t border-white/5 bg-slate-900/60 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Copilot about risk mitigation or carrier text alerts..."
          className="flex-1 bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/40 transition-colors"
          disabled={loading}
        />
        <button
          type="submit"
          className="w-8 h-8 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center hover:bg-emerald-400 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!input.trim() || loading}
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
