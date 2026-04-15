const API_BASE_URL = 'http://localhost:8000';

export interface Agent {
  name: string;
  description: string;
  capabilities: string[];
  icon: string;
  compiled: boolean;
  memory_enabled: boolean;
  system_prompt: string;
}

export interface AgentsResponse {
  agents: Record<string, Agent>;
}

export interface ChatResponse {
  response: string;
  thread_id: string;
  agent_type: string;
  metadata?: {
    intent?: string;
    intent_confidence?: number;
    reasoning?: string;
    handler?: string;
  };
}

export interface GraphResponse {
  mermaid: string;
}

export const fetchAgents = async (): Promise<Record<string, Agent>> => {
  const res = await fetch(`${API_BASE_URL}/agents`);
  const data: AgentsResponse = await res.json();
  return data.agents;
};

export const sendMessage = async (
  message: string,
  agentType: string,
  threadId?: string
): Promise<ChatResponse> => {
  const res = await fetch(`${API_BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      agent_type: agentType,
      thread_id: threadId,
    }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(errorData.detail || 'Failed to send message');
  }

  return res.json();
};

export const fetchGraph = async (type: string): Promise<string> => {
  const url = type === 'system' 
    ? `${API_BASE_URL}/system/architecture`
    : `${API_BASE_URL}/agents/${type}/graph`;
  const res = await fetch(url);
  const data: GraphResponse = await res.json();
  return data.mermaid;
};
