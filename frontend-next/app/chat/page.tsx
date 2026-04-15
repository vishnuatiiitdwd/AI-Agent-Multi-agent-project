"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { fetchAgents, Agent } from "@/lib/api";
import ChatInterface from "@/components/ChatInterface";
import { motion } from "framer-motion";

function ChatContent() {
  const searchParams = useSearchParams();
  const initialAgentId = searchParams.get('agent');
  
  const [agents, setAgents] = useState<Record<string, Agent>>({});
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(initialAgentId);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAgents = async () => {
      try {
        const data = await fetchAgents();
        setAgents(data);
        if (!initialAgentId && Object.keys(data).length > 0) {
          setSelectedAgentId(Object.keys(data)[0]);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadAgents();
  }, [initialAgentId]);

  if (loading) {
    return <div className="h-[calc(100vh-160px)] glass rounded-3xl animate-pulse" />;
  }

  return (
    <div className="flex gap-8">
      <div className="flex-1">
        {selectedAgentId && agents[selectedAgentId] ? (
          <ChatInterface 
            agentId={selectedAgentId} 
            agentName={agents[selectedAgentId].name} 
          />
        ) : (
          <div className="h-[calc(100vh-160px)] glass rounded-3xl flex items-center justify-center">
            <p className="text-slate-500 italic">Select a neural node to establish link</p>
          </div>
        )}
      </div>

      <aside className="w-80 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-6">Available Nodes</h3>
        <div className="space-y-2">
          {Object.entries(agents).map(([id, agent]) => (
            <button
              key={id}
              onClick={() => setSelectedAgentId(id)}
              className={`w-full text-left p-4 rounded-2xl border transition-all ${
                selectedAgentId === id 
                  ? "bg-indigo-500/10 border-indigo-500/30 ring-1 ring-indigo-500/20" 
                  : "bg-white/5 border-white/5 hover:bg-white/10"
              }`}
            >
              <div className="font-bold text-sm mb-1">{agent.name}</div>
              <div className="flex items-center gap-2">
                <div className={`w-1 h-1 rounded-full ${agent.compiled ? "bg-emerald-500" : "bg-slate-600"}`} />
                <span className="text-[10px] uppercase font-bold text-slate-500">{agent.compiled ? "Online" : "Idle"}</span>
              </div>
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}

export default function ChatPage() {
  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-3xl font-extrabold tracking-tight text-white mb-2">Chat Lab</h2>
        <p className="text-slate-400">Direct neural interface to specialized AI agents</p>
      </header>

      <Suspense fallback={<div className="h-[calc(100vh-160px)] glass rounded-3xl animate-pulse" />}>
        <ChatContent />
      </Suspense>
    </div>
  );
}
