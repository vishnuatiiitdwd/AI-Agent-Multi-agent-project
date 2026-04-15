"use client";

import { useState, useEffect, useRef } from "react";
import { sendMessage, ChatResponse } from "@/lib/api";
import { Send, User, Bot, Loader2, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  metadata?: ChatResponse['metadata'];
}

export default function ChatInterface({ agentId, agentName }: { agentId: string, agentName: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [threadId, setThreadId] = useState<string | undefined>();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const response = await sendMessage(input, agentId, threadId);
      
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: response.response,
        sender: 'ai',
        metadata: response.metadata,
      };

      setMessages(prev => [...prev, aiMsg]);
      setThreadId(response.thread_id);
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: "Signal degradation detected. Connection to neural node failed.",
        sender: 'ai',
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-160px)] glass rounded-3xl overflow-hidden border-white/5 shadow-2xl">
      <header className="p-6 border-b border-white/5 bg-white/5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
            <Bot className="w-6 h-6 text-indigo-400" />
          </div>
          <div>
            <h3 className="font-bold text-white leading-none mb-1">{agentName}</h3>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Neural Link Active</span>
            </div>
          </div>
        </div>
        <button 
          onClick={() => { setMessages([]); setThreadId(undefined); }}
          className="text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-white transition-colors"
        >
          Reset Session
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center border border-white/10">
              <MessageSquare className="w-8 h-8 text-slate-600" />
            </div>
            <p className="text-slate-500 max-w-sm text-sm">
              Terminal initialized. Send a command to established neural link with <span className="text-indigo-400 font-semibold">{agentName}</span>.
            </p>
          </div>
        )}
        
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] space-y-2 ${msg.sender === 'user' ? 'flex flex-col items-end' : 'flex flex-col items-start'}`}>
                <div className={`px-5 py-3 rounded-2xl leading-relaxed text-[0.9375rem] border ${
                  msg.sender === 'user' 
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/10 rounded-br-none' 
                    : 'bg-slate-900/50 border-white/5 text-slate-200 rounded-bl-none'
                }`}>
                  {msg.text ? msg.text.split('\n').map((line, i) => (
                    <p key={i} className={i > 0 ? "mt-2" : ""}>{line}</p>
                  )) : (
                    <p className="italic text-slate-500">Node response was empty or corrupted.</p>
                  )}
                </div>

                {msg.metadata && (
                  <div className="flex gap-2">
                    {msg.metadata.intent && (
                      <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest rounded bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                        Intent: {msg.metadata.intent} ({Math.round((msg.metadata.intent_confidence || 0) * 100)}%)
                      </span>
                    )}
                    {msg.metadata.handler && (
                      <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        Agent: {msg.metadata.handler}
                      </span>
                    )}
                  </div>
                )}
                
                <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">
                  {msg.sender === 'user' ? 'Local Operator' : 'Neural Response'}
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="bg-slate-900/50 border border-white/5 rounded-2xl rounded-bl-none px-5 py-3 flex gap-1.5 items-center">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-[bounce_1s_infinite_0ms]" />
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-[bounce_1s_infinite_200ms]" />
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-[bounce_1s_infinite_400ms]" />
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <footer className="p-6 bg-slate-900/30 border-t border-white/5">
        <div className="relative flex items-center">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={`Command ${agentName}...`}
            className="w-full bg-slate-900/50 border border-white/10 rounded-2xl px-6 py-4 pr-16 focus:outline-none focus:border-indigo-500/50 transition-colors resize-none text-[0.9375rem]"
            rows={1}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="absolute right-3 p-2 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/20"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </div>
      </footer>
    </div>
  );
}

function MessageSquare({ className }: { className?: string }) {
  return (
    <svg 
      className={className} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}
