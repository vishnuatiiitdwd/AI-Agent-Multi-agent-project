"use client";

import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";
import { fetchGraph } from "@/lib/api";
import { Loader2, Download, Maximize2 } from "lucide-react";
import { motion } from "framer-motion";

export default function Visualizer({ type }: { type: string }) {
  const [svg, setSvg] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'dark',
      securityLevel: 'loose',
      fontFamily: 'Inter',
      flowchart: {
        useMaxWidth: true,
        htmlLabels: true,
        curve: 'basis'
      }
    });
  }, []);

  useEffect(() => {
    const renderGraph = async () => {
      setLoading(true);
      setError(null);
      try {
        const mermaidString = await fetchGraph(type);
        const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
        const { svg } = await mermaid.render(id, mermaidString);
        setSvg(svg);
      } catch (err) {
        console.error(err);
        setError("Neural mapping failed. Unable to decode architecture.");
      } finally {
        setLoading(false);
      }
    };

    renderGraph();
  }, [type]);

  return (
    <div className="relative flex flex-col h-[calc(100vh-280px)] glass rounded-3xl overflow-hidden border-white/5 bg-slate-900/20">
      {loading && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/40 backdrop-blur-sm">
          <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
          <p className="text-sm font-bold uppercase tracking-widest text-slate-400">Decoding Architecture...</p>
        </div>
      )}

      {error ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
          <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/20 mb-4">
            <span className="text-red-500 text-2xl font-bold">!</span>
          </div>
          <p className="text-red-400 font-medium">{error}</p>
        </div>
      ) : (
        <div className="flex-1 overflow-auto p-12 flex items-center justify-center">
          <div 
            ref={containerRef}
            className="w-full h-full flex items-center justify-center"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        </div>
      )}

      <footer className="p-4 border-t border-white/5 bg-white/5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Real-time Visualization</span>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors">
            <Download className="w-4 h-4" />
          </button>
          <button className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors">
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </footer>
    </div>
  );
}
