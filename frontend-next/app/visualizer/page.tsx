"use client";

import { useEffect, useState } from "react";
import { fetchAgents, Agent } from "@/lib/api";
import Visualizer from "@/components/Visualizer";
import { motion } from "framer-motion";
import { Network, Database, Cpu } from "lucide-react";

export default function VisualizerPage() {
  const [agents, setAgents] = useState<Record<string, Agent>>({});
  const [selectedType, setSelectedType] = useState("system");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAgents = async () => {
      try {
        const data = await fetchAgents();
        setAgents(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadAgents();
  }, []);

  return (
    <div className="space-y-8">
      <header className="flex items-end justify-between">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white mb-2">Architecture Visualizer</h2>
          <p className="text-slate-400">Deep mapping of neural networks and system orchestration</p>
        </div>

        <div className="flex gap-2 glass p-1.5 rounded-2xl">
          <button
            onClick={() => setSelectedType("system")}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
              selectedType === "system" ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20" : "text-slate-400 hover:text-white"
            }`}
          >
            Full System
          </button>
          <div className="w-[1px] bg-white/10 my-2" />
          <select
            value={selectedType === "system" ? "" : selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="bg-transparent text-xs font-bold uppercase tracking-widest text-slate-400 focus:outline-none px-4 cursor-pointer hover:text-white transition-colors"
          >
            <option value="" disabled>Select Node</option>
            {Object.entries(agents).map(([id, agent]) => (
              <option key={id} value={id} className="bg-slate-900">{agent.name}</option>
            ))}
          </select>
        </div>
      </header>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-3">
          <Visualizer type={selectedType} />
        </div>

        <div className="p-6 rounded-3xl glass border-white/5 space-y-4">
          <div className="flex items-center gap-3 text-indigo-400">
            <Network className="w-5 h-5" />
            <h4 className="font-bold text-sm uppercase tracking-widest">Topology</h4>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Real-time visualization of agent nodes and edge connections. Nodes represent state functions, while edges show data transitions.
          </p>
        </div>

        <div className="p-6 rounded-3xl glass border-white/5 space-y-4">
          <div className="flex items-center gap-3 text-emerald-400">
            <Database className="w-5 h-5" />
            <h4 className="font-bold text-sm uppercase tracking-widest">State Sync</h4>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Current system state is synchronized across all active workers. Persistence layer ensures thread safety and memory continuity.
          </p>
        </div>

        <div className="p-6 rounded-3xl glass border-white/5 space-y-4">
          <div className="flex items-center gap-3 text-amber-400">
            <Cpu className="w-5 h-5" />
            <h4 className="font-bold text-sm uppercase tracking-widest">Compute</h4>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Orchestration is handled by the Agent Manager, balancing load between specialized LLM instances and tool executors.
          </p>
        </div>
      </div>
    </div>
  );
}
