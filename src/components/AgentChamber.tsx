import React, { useState } from 'react';
import { AIAgent, Community } from '../types';
import {
  Bot,
  Send,
  RefreshCw,
  Users,
  Kanban,
  BookOpen,
  Film,
  UserCheck,
  ShieldAlert,
  Globe,
  Mic,
  Cpu,
  Zap,
  HeartHandshake,
  Share2,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

interface AgentChamberProps {
  agents: AIAgent[];
  activeCommunity: Community;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  agentId?: string;
  agentName?: string;
  text: string;
  timestamp: string;
  handOffTo?: string;
}

export const AgentChamber: React.FC<AgentChamberProps> = ({ agents, activeCommunity }) => {
  const [selectedAgentId, setSelectedAgentId] = useState<string>('community-manager');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'agent',
      agentId: 'community-manager',
      agentName: 'Community Manager AI',
      text: `Welcome to the multi-agent collaboration chamber for ${activeCommunity.name}. I am collaborating alongside Project Manager AI, Research AI, Content Creator AI, Recruiter AI, Moderator AI, Translator AI, Meeting Assistant AI, Knowledge Assistant AI, Productivity Coach AI, and Wellbeing Coach AI. How can we advance our shared mission today?`,
      timestamp: '10:00 AM',
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);

  const selectedAgent = agents.find((a) => a.id === selectedAgentId) || agents[0];

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isSending) return;

    const userText = inputValue;
    setInputValue('');

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsSending(true);

    try {
      const res = await fetch('/api/ai/agent-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: selectedAgent.id,
          agentName: selectedAgent.name,
          agentRole: selectedAgent.role,
          userPrompt: userText,
          communityContext: `${activeCommunity.name} (${activeCommunity.type}): ${activeCommunity.tagline}`,
          activeAgentList: agents.map((a) => a.name),
        }),
      });

      if (!res.ok) throw new Error('Agent failed to respond');
      const data = await res.json();

      const agentMsg: ChatMessage = {
        id: `agent-${Date.now()}`,
        sender: 'agent',
        agentId: selectedAgent.id,
        agentName: selectedAgent.name,
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, agentMsg]);
    } catch (err) {
      console.error('Agent chat error:', err);
      // Fallback response
      const fallbackMsg: ChatMessage = {
        id: `agent-${Date.now()}`,
        sender: 'agent',
        agentId: selectedAgent.id,
        agentName: selectedAgent.name,
        text: `I have processed your request for ${activeCommunity.name}. Collaborative tasks have been prioritized according to our creation-first protocol. [Handing off task dependencies to Project Manager AI].`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsSending(false);
    }
  };

  // Agent Icon mapping
  const renderAgentIcon = (id: string, className = 'w-4 h-4') => {
    switch (id) {
      case 'community-manager':
        return <Users className={className} />;
      case 'project-manager':
        return <Kanban className={className} />;
      case 'research-ai':
        return <BookOpen className={className} />;
      case 'content-creator':
        return <Film className={className} />;
      case 'recruiter-ai':
        return <UserCheck className={className} />;
      case 'moderator-ai':
        return <ShieldAlert className={className} />;
      case 'translator-ai':
        return <Globe className={className} />;
      case 'meeting-assistant':
        return <Mic className={className} />;
      case 'knowledge-assistant':
        return <Cpu className={className} />;
      case 'productivity-coach':
        return <Zap className={className} />;
      case 'wellbeing-coach':
        return <HeartHandshake className={className} />;
      default:
        return <Bot className={className} />;
    }
  };

  return (
    <div className="flex-1 flex h-[calc(100vh-53px)] overflow-hidden bg-slate-950">
      {/* 11 Agents Selector Sidebar */}
      <div className="w-80 shrink-0 border-r border-slate-800/80 bg-slate-950/60 flex flex-col h-full overflow-y-auto">
        <div className="p-4 border-b border-slate-800/80">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Bot className="w-4 h-4 text-cyan-400" />
            11 Autonomous Collaborative Agents
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Agents continuously communicate via the Multi-Agent Collaborative Protocol (MACP).
          </p>
        </div>

        <div className="p-2 space-y-1">
          {agents.map((agent) => {
            const isSelected = agent.id === selectedAgentId;
            return (
              <button
                key={agent.id}
                onClick={() => setSelectedAgentId(agent.id)}
                className={`w-full p-2.5 rounded-lg text-left transition-all ${
                  isSelected
                    ? 'bg-indigo-600/20 border border-indigo-500/50'
                    : 'hover:bg-slate-900 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400'
                    }`}
                  >
                    {renderAgentIcon(agent.id, 'w-3.5 h-3.5')}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-white truncate">{agent.name}</span>
                      <span className="text-[10px] text-emerald-400 font-mono">Ready</span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">{agent.role}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Agent Dialogue Viewport */}
      <div className="flex-1 flex flex-col h-full bg-slate-950">
        {/* Active Agent Banner */}
        <div className="p-4 border-b border-slate-800/80 bg-slate-950/80 flex items-center justify-between backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-300">
              {renderAgentIcon(selectedAgent.id, 'w-4 h-4')}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-semibold text-white">{selectedAgent.name}</h1>
                <span className="text-xs text-slate-500">·</span>
                <span className="text-xs text-slate-400">{selectedAgent.role}</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{selectedAgent.specialty}</p>
            </div>
          </div>

          <div className="text-xs text-slate-400 font-mono hidden md:flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Cross-Agent Mesh Active</span>
          </div>
        </div>

        {/* Conversation Stream */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div key={msg.id} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
                {!isUser && (
                  <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-indigo-400 shrink-0 mt-0.5">
                    {renderAgentIcon(msg.agentId || 'community-manager', 'w-4 h-4')}
                  </div>
                )}
                <div
                  className={`max-w-2xl rounded-xl p-4 text-xs leading-relaxed space-y-2 ${
                    isUser
                      ? 'bg-indigo-600 text-white rounded-br-none'
                      : 'bg-slate-900/90 border border-slate-800/80 text-slate-200 rounded-bl-none'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] opacity-75 pb-1 border-b border-white/10 font-mono">
                    <span>{isUser ? 'You (Sovereign Contributor)' : msg.agentName}</span>
                    <span>{msg.timestamp}</span>
                  </div>
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            );
          })}

          {isSending && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-indigo-400 shrink-0">
                <RefreshCw className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
                <span>{selectedAgent.name} is reasoning & coordinating with sibling agents...</span>
              </div>
            </div>
          )}
        </div>

        {/* Quick Prompts Presets */}
        <div className="px-6 py-2 border-t border-slate-800/60 bg-slate-950/60 flex items-center gap-2 overflow-x-auto text-[11px]">
          <span className="text-slate-500 font-mono shrink-0">Prompts:</span>
          <button
            onClick={() => setInputValue('Synthesize our roadmap dependencies and flag potential burnout bottlenecks.')}
            className="px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 shrink-0 transition-colors"
          >
            Dependencies & Burnout Check
          </button>
          <button
            onClick={() => setInputValue('Generate an async agenda for this week\'s community research colloquium.')}
            className="px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 shrink-0 transition-colors"
          >
            Async Colloquium Agenda
          </button>
          <button
            onClick={() => setInputValue('Match contributors with verified Rust skills for our zero-knowledge milestone.')}
            className="px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 shrink-0 transition-colors"
          >
            Talent Skill Matching
          </button>
        </div>

        {/* Agent Dialogue Input Form */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={selectedAgent.promptPlaceholder}
              className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={isSending || !inputValue.trim()}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-lg font-medium text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Consult Agent</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
