/**
 * AgenticNode - Multi-Agent UI Logic
 */

const API_BASE_URL = 'http://localhost:8000';

class AgenticApp {
    constructor() {
        this.currentView = 'dashboard';
        this.currentAgentId = null;
        this.threadId = this.generateUUID();
        this.agents = {};
        
        // DOM Elements
        this.views = {
            dashboard: document.getElementById('view-dashboard'),
            visualizer: document.getElementById('view-visualizer'),
            chat: document.getElementById('view-chat')
        };
        this.navItems = {
            dashboard: document.getElementById('nav-dashboard'),
            visualizer: document.getElementById('nav-visualizer'),
            chat: document.getElementById('nav-chat')
        };
        
        this.agentGrid = document.getElementById('agent-grid-container');
        this.sideAgentList = document.getElementById('side-agent-list');
        this.graphSelector = document.getElementById('graph-selector');
        this.activeAgentBadge = document.getElementById('active-agent-badge');
        this.messageContainer = document.getElementById('chat-messages');
        this.inputField = document.getElementById('user-input');
        
        this.headerTitle = document.querySelector('#header-title h2');
        this.headerSubtitle = document.getElementById('header-subtitle');
        
        this.init();
    }

    async init() {
        // Initialize Mermaid
        mermaid.initialize({ 
            startOnLoad: false,
            theme: 'dark',
            securityLevel: 'loose',
            flowchart: { useMaxWidth: true, htmlLabels: true }
        });

        // Event Listeners
        this.inputField.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.handleSendMessage();
            }
        });

        // Initial Data Fetch
        await this.refreshSystem();
    }

    generateUUID() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }

    async refreshSystem() {
        try {
            const response = await fetch(`${API_BASE_URL}/agents`);
            const data = await response.json();
            this.agents = data.agents;
            this.renderDashboard();
            this.updateGraphSelector();
            console.log('System nodes refreshed');
        } catch (error) {
            console.error('Error refreshing system:', error);
        }
    }

    switchView(viewId) {
        // Update UI
        Object.keys(this.views).forEach(v => {
            this.views[v].classList.toggle('active', v === viewId);
            this.navItems[v].classList.toggle('active', v === viewId);
        });
        
        this.currentView = viewId;
        
        // Update Header
        switch(viewId) {
            case 'dashboard':
                this.headerTitle.innerText = 'System Dashboard';
                this.headerSubtitle.innerText = 'Monitoring all active nodes';
                break;
            case 'visualizer':
                this.headerTitle.innerText = 'Architecture Visualizer';
                this.headerSubtitle.innerText = 'Real-time graph analysis';
                this.loadGraph('system');
                break;
            case 'chat':
                this.headerTitle.innerText = 'Chat Lab';
                this.headerSubtitle.innerText = 'Secure neural interface';
                break;
        }
    }

    renderDashboard() {
        this.agentGrid.innerHTML = '';
        this.sideAgentList.innerHTML = '';

        Object.entries(this.agents).forEach(([id, agent]) => {
            // Grid Card
            const card = document.createElement('div');
            card.className = 'agent-card';
            card.innerHTML = `
                <div class="agent-card-header">
                    <div class="agent-icon-wrapper">
                        <i class="icon-${agent.icon}">${this.getAgentIcon(agent.icon)}</i>
                    </div>
                    <div>
                        <div class="agent-name">${agent.name}</div>
                        <div style="display: flex; align-items: center; gap: 6px; font-size: 0.75rem; color: var(--text-muted);">
                            <div class="agent-status-dot ${agent.compiled ? 'online' : ''}"></div>
                            ${agent.compiled ? 'Compiled & Ready' : 'Idle'}
                        </div>
                    </div>
                </div>
                <div class="agent-desc">${agent.description}</div>
                <div class="capability-tags">
                    ${agent.capabilities.map(cap => `<span class="tag">${cap}</span>`).join('')}
                </div>
                <button class="glass-btn" style="width: 100%; margin-top: 8px;">Connect</button>
            `;
            card.onclick = () => this.selectAgent(id);
            this.agentGrid.appendChild(card);

            // Sidebar Item
            const sideItem = document.createElement('div');
            sideItem.className = `nav-item ${this.currentAgentId === id ? 'active' : ''}`;
            sideItem.style.padding = '8px 12px';
            sideItem.innerHTML = `
                <div class="agent-status-dot ${agent.compiled ? 'online' : ''}" style="width: 6px; height: 6px;"></div>
                <span style="font-size: 0.875rem;">${agent.name}</span>
            `;
            sideItem.onclick = () => this.selectAgent(id);
            this.sideAgentList.appendChild(sideItem);
        });
    }

    getAgentIcon(icon) {
        const icons = {
            brain: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.5 2A5 5 0 0 1 12 7v5l-2 2"></path><path d="M12 2a5 5 0 0 1 2.5 5v5l2 2"></path><path d="M12 22s-4-1-4-5V7"></path><path d="M12 22s4-1 4-5V7"></path></svg>`,
            utensils: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"></path><path d="M7 2v20"></path><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"></path></svg>`,
            database: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>`,
            files: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path><polyline points="13 2 13 9 20 9"></polyline></svg>`,
            'cloud-sun': `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="M20 12h2"></path><path d="m19.07 4.93-1.41 1.41"></path><path d="M15.947 12.65a4 4 0 0 0-5.925-4.128"></path><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"></path></svg>`,
            robot: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="10" rx="2"></rect><circle cx="12" cy="5" r="2"></circle><path d="M12 7v4"></path><line x1="8" y1="16" x2="8" y2="16"></line><line x1="16" y1="16" x2="16" y2="16"></line></svg>`
        };
        return icons[icon] || icons.robot;
    }

    updateGraphSelector() {
        // Keep "System" and add all agents
        this.graphSelector.innerHTML = '<option value="system">Full System</option>';
        Object.entries(this.agents).forEach(([id, agent]) => {
            const opt = document.createElement('option');
            opt.value = id;
            opt.innerText = `Agent: ${agent.name}`;
            this.graphSelector.appendChild(opt);
        });
    }

    async loadGraph(type) {
        const renderDiv = document.getElementById('mermaid-render');
        renderDiv.innerHTML = 'Generating graph visualization...';
        
        try {
            let url = (type === 'system') 
                ? `${API_BASE_URL}/system/architecture`
                : `${API_BASE_URL}/agents/${type}/graph`;
                
            const response = await fetch(url);
            const data = await response.json();
            
            // Render Mermaid
            const { svg } = await mermaid.render('graph-svg', data.mermaid);
            renderDiv.innerHTML = svg;
        } catch (error) {
            console.error('Error loading graph:', error);
            renderDiv.innerHTML = '<div style="color:#ef4444">Failed to render architecture graph.</div>';
        }
    }

    selectAgent(agentId) {
        this.currentAgentId = agentId;
        this.activeAgentBadge.innerText = this.agents[agentId].name;
        this.threadId = this.generateUUID(); // New thread for clean start
        
        // Update sidebar highlight
        this.renderDashboard();
        
        // Switch to chat view
        this.switchView('chat');
        
        // Add welcome message
        this.messageContainer.innerHTML = `
            <div class="message ai fadeIn">
                <div class="bubble">
                    Neural link established with <strong>${this.agents[agentId].name}</strong>.<br>
                    <span style="font-size: 0.8rem; opacity: 0.7;">System prompt and capabilities loaded. How can I assist?</span>
                </div>
            </div>
        `;
    }

    async handleSendMessage() {
        if (!this.currentAgentId) {
            alert('Please select an agent from the Dashboard first.');
            this.switchView('dashboard');
            return;
        }

        const message = this.inputField.value.trim();
        if (!message) return;

        this.inputField.value = '';
        this.inputField.style.height = '';

        this.addMessage(message, 'user');
        const thinkingId = this.showThinking();

        try {
            const response = await fetch(`${API_BASE_URL}/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: message,
                    agent_type: this.currentAgentId,
                    thread_id: this.threadId
                })
            });

            const data = await response.json();
            this.removeThinking(thinkingId);
            this.addMessage(data.response, 'ai', data.metadata);
        } catch (error) {
            this.removeThinking(thinkingId);
            this.addMessage('Connection failed. Please ensure the backend is active at port 8000.', 'ai');
        }
    }

    addMessage(text, side, metadata = null) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${side} fadeIn`;
        
        let metadataHtml = '';
        if (metadata && metadata.intent_confidence) {
            metadataHtml = `<div class="tag" style="font-size: 0.65rem; margin-top: 4px; border-color: var(--primary); color: var(--primary)">
                Intent: ${metadata.intent} (${Math.round(metadata.intent_confidence * 100)}%)
            </div>`;
        }

        // Simple markdown-ish line break handling
        const formattedText = text.replace(/\n/g, '<br>');

        msgDiv.innerHTML = `
            <div class="bubble">${formattedText}</div>
            ${metadataHtml}
            <div class="message-meta">${side === 'user' ? 'Local Terminal' : 'Remote Agent'} • Just now</div>
        `;
        
        this.messageContainer.appendChild(msgDiv);
        this.scrollToBottom();
    }

    showThinking() {
        const id = 'thinking-' + Date.now();
        const msgDiv = document.createElement('div');
        msgDiv.id = id;
        msgDiv.className = 'message ai fadeIn';
        msgDiv.innerHTML = `
            <div class="bubble thinking">
                <div class="dot"></div>
                <div class="dot"></div>
                <div class="dot"></div>
            </div>
        `;
        this.messageContainer.appendChild(msgDiv);
        this.scrollToBottom();
        return id;
    }

    removeThinking(id) {
        const el = document.getElementById(id);
        if (el) el.remove();
    }

    scrollToBottom() {
        this.messageContainer.scrollTop = this.messageContainer.scrollHeight;
    }
}

// Start App
window.app = new AgenticApp();
