import React, { useState } from 'react';
import { Community } from '../types';
import {
  Briefcase,
  CheckCircle2,
  Award,
  Users,
  DollarSign,
  HeartHandshake,
  ExternalLink,
  GitBranch,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface ProfessionalMarketplaceProps {
  community: Community;
}

export const ProfessionalMarketplace: React.FC<ProfessionalMarketplaceProps> = ({ community }) => {
  const [activeTab, setActiveTab] = useState<'talent' | 'bounties' | 'mentorship' | 'monetization'>('talent');

  const verifiedTalent = [
    {
      id: 't-1',
      name: 'Dr. Elena Rostova',
      role: 'Lead Quantum Architect',
      skills: ['Quantum Noise Mitigation', 'Rust', 'Qiskit', 'Zero-Knowledge Proofs'],
      commitsVerified: 1420,
      endorsementsCount: 84,
      availability: 'Available for Advisory & Colloquiums',
      hourlyRate: '$180 / hr',
    },
    {
      id: 't-2',
      name: 'Julian Vance',
      role: 'Creative Director & AI Filmmaker',
      skills: ['25-Slide Reel Storyboarding', 'Lo-Fi Sound Design', 'Blender 3D', 'Multilingual Narration'],
      commitsVerified: 680,
      endorsementsCount: 112,
      availability: 'Open for Creative Commissions',
      hourlyRate: '$120 / hr',
    },
    {
      id: 't-3',
      name: 'Marcus Chen',
      role: 'Distributed Systems & SRE Lead',
      skills: ['Go', 'Signal Double Ratchet', 'WebRTC SFU', 'Edge WebSocket Relays'],
      commitsVerified: 2150,
      endorsementsCount: 96,
      availability: 'Sprint Contract Ready',
      hourlyRate: '$165 / hr',
    },
  ];

  const bounties = [
    {
      id: 'b-1',
      title: 'Formal Rust Implementation of Double Ratchet Post-Compromise Security',
      reward: '$4,500 USDC',
      deadline: 'Oct 25, 2026',
      applicants: 6,
      fundedBy: 'Stanford Quantum Working Group',
    },
    {
      id: 'b-2',
      title: '25-Slide Interactive Storyboard on Ethical AI for High Schools',
      reward: '$2,000 USDC',
      deadline: 'Nov 02, 2026',
      applicants: 12,
      fundedBy: 'CivicPulse Foundation',
    },
    {
      id: 'b-3',
      title: 'Multilingual Dialect Oral History Translation Engine (Arabic & Swahili)',
      reward: '$3,800 USDC',
      deadline: 'Nov 15, 2026',
      applicants: 4,
      fundedBy: 'Diaspora Heritage Circle',
    },
  ];

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-53px)] overflow-y-auto bg-slate-950 p-6">
      <div className="max-w-6xl mx-auto w-full space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-blue-400" />
              Professional Network, Mentorship & Bounties
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Verifiable skill attestations, peer mentorship matching, open bounties, and zero-cut creator monetization.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-slate-800 text-xs">
            <button
              onClick={() => setActiveTab('talent')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                activeTab === 'talent' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Verified Talent
            </button>
            <button
              onClick={() => setActiveTab('bounties')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                activeTab === 'bounties' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Funded Bounties
            </button>
            <button
              onClick={() => setActiveTab('mentorship')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                activeTab === 'mentorship' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Mentorship Circles
            </button>
            <button
              onClick={() => setActiveTab('monetization')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                activeTab === 'monetization' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              0% Platform Fee Model
            </button>
          </div>
        </div>

        {/* Tab 1: Verified Talent Graph */}
        {activeTab === 'talent' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center text-xs text-slate-400">
              <span>Cryptographically verified Git commits & peer reviews (No resume fluff)</span>
              <span className="font-mono text-emerald-400">Recruiter AI Matched</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {verifiedTalent.map((talent) => (
                <div key={talent.id} className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-bold text-white text-sm flex items-center gap-1.5">
                        {talent.name}
                        <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">{talent.role}</div>
                    </div>
                    <span className="text-xs font-mono text-emerald-400">{talent.hourlyRate}</span>
                  </div>

                  {/* Verified Skills */}
                  <div>
                    <div className="text-[11px] text-slate-400 mb-1.5 font-medium">Attested Competencies:</div>
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      {talent.skills.map((s, idx) => (
                        <span key={idx} className="text-slate-300">
                          {idx > 0 && <span className="text-slate-600 mr-1.5">/</span>}
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Verification Stats */}
                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span className="flex items-center gap-1">
                      <GitBranch className="w-3 h-3 text-indigo-400" />
                      {talent.commitsVerified} Verified Commits
                    </span>
                    <span>{talent.endorsementsCount} Endorsements</span>
                  </div>

                  <button className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium transition-colors">
                    Request Peer Collaboration
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: Funded Bounties */}
        {activeTab === 'bounties' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center text-xs text-slate-400">
              <span>Open community bounties escrowed in sovereign smart contracts</span>
              <span className="font-mono text-indigo-400">3 Active Escrows</span>
            </div>

            <div className="space-y-3">
              {bounties.map((bounty) => (
                <div key={bounty.id} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1 max-w-xl">
                    <h3 className="text-sm font-semibold text-white">{bounty.title}</h3>
                    <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                      <span>Funded by {bounty.fundedBy}</span>
                      <span aria-hidden="true">·</span>
                      <span>Deadline: {bounty.deadline}</span>
                      <span aria-hidden="true">·</span>
                      <span>{bounty.applicants} proposals submitted</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-sm font-bold text-emerald-400 font-mono">{bounty.reward}</div>
                      <div className="text-[10px] text-slate-500">Escrow Locked</div>
                    </div>
                    <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium transition-colors">
                      Submit Solution
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Mentorship Circles */}
        {activeTab === 'mentorship' && (
          <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-400" />
              Decentralized Peer Mentorship Circles
            </h3>
            <p className="text-xs text-slate-400">
              Community OS matches senior researchers, studio founders, and engineers with emerging contributors in 4-week structured sprint circles with zero financial gatekeeping.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2 text-xs">
                <div className="font-semibold text-white">Quantum Computing Research Mentorship</div>
                <div className="text-slate-400">Lead Mentor: Dr. Elena Rostova · 4 Mentees · 2 weeks remaining</div>
                <div className="text-indigo-400 font-mono">Focus: Noise Mitigation & Circuit Compilation</div>
              </div>
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2 text-xs">
                <div className="font-semibold text-white">AI Creator Studio & Visual Narrative Mentorship</div>
                <div className="text-slate-400">Lead Mentor: Julian Vance · 6 Mentees · In Session</div>
                <div className="text-indigo-400 font-mono">Focus: 25-Slide Storyboarding & Sound Design</div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Monetization Strategy */}
        {activeTab === 'monetization' && (
          <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-400" />
              <h3 className="text-base font-semibold text-white">Ethical 0% Platform Fee Philosophy</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
              Unlike legacy creator platforms that extract 30% to 50% of creator income and sell surveillance advertising, Community OS operates on an aligned utility subscription model:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                <div className="font-bold text-emerald-400 text-sm">0% Take Rate</div>
                <div className="text-slate-200 font-medium">Direct Peer Tips & Subscriptions</div>
                <div className="text-slate-400 text-[11px]">100% of member support goes straight to creator crypto or fiat accounts.</div>
              </div>
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                <div className="font-bold text-indigo-400 text-sm">Quadratic Funding</div>
                <div className="text-slate-200 font-medium">Community Matching Pools</div>
                <div className="text-slate-400 text-[11px]">Sponsors fund collective pools matched quadratically based on unique contributor votes.</div>
              </div>
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                <div className="font-bold text-amber-400 text-sm">Zero Ad Tracking</div>
                <div className="text-slate-200 font-medium">Sovereign Utility SaaS</div>
                <div className="text-slate-400 text-[11px]">Revenue is driven solely by enterprise BYOC licensing and Pro Creator tooling.</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
