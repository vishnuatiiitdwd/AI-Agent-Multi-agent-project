"use client";

import { Agent } from "@/lib/api";
import { Brain, Utensils, Database, Files, CloudSun, Bot, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

const iconMap: Record<string, any> = {
  brain: Brain,
  utensils: Utensils,
  database: Database,
  files: Files,
  'cloud-sun': CloudSun,
  robot: Bot,
};

interface AgentCardProps {
  id: string;
  agent: Agent;
}

export default function AgentCard({ id, agent }: AgentCardProps) {
  const Icon = iconMap[agent.icon] || Bot;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className="group relative p-6 rounded-2xl glass border-white/5 hover:border-indigo-500/30 transition-colors"
    >
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-t-2xl" />
      
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl bg-slate-800/80 border border-white/5 text-indigo-400 group-hover:text-indigo-300 group-hover:border-indigo-500/20 transition-all`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/50 border border-white/5">
          <div className={`w-1.5 h-1.5 rounded-full ${agent.compiled ? "bg-emerald-500" : "bg-slate-600"}`} />
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {agent.compiled ? "Compiled" : "Idle"}
          </span>
        </div>
      </div>

      <h3 className="text-lg font-bold mb-2 group-hover:text-indigo-300 transition-colors">{agent.name}</h3>
      <p className="text-sm text-slate-400 line-clamp-2 mb-6 leading-relaxed">
        {agent.description}
      </p>

      <div className="flex flex-wrap gap-2 mb-8">
        {agent.capabilities.map((cap) => (
          <span key={cap} className="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-white/5 text-slate-400 border border-white/5">
            {cap}
          </span>
        ))}
      </div>

      <Link 
        href={`/chat?agent=${id}`}
        className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-indigo-500 text-white font-bold text-sm hover:bg-indigo-600 transition-colors shadow-lg shadow-indigo-500/20"
      >
        Connect Neural Link
        <ArrowUpRight className="w-4 h-4" />
      </Link>
    </motion.div>
  );
}
