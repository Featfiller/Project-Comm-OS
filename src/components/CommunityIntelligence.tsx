import React, { useState } from 'react';
import { Community } from '../types';
import {
  BarChart3,
  RefreshCw,
  Sparkles,
  Award,
  Calendar,
  CheckCircle2,
  TrendingUp,
  ShieldAlert,
  ArrowUpRight,
  Download,
} from 'lucide-react';

interface CommunityIntelligenceProps {
  community: Community;
}

export const CommunityIntelligence: React.FC<CommunityIntelligenceProps> = ({ community }) => {
  const [reportType, setReportType] = useState<string>('Weekly Community Recap');
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportData, setReportData] = useState<any>({
    reportType: 'Weekly Community Recap & Pulse',
    title: `${community.name} — Operational Synthesis`,
    period: 'Week of September 2026',
    summary: `Outstanding collaborative velocity observed across all active working groups. Creation-to-consumption ratio reached ${community.creationRatio}:11, reflecting rigorous focus on shipping deliverables with minimal alert fatigue.`,
    keyAccomplishments: [
      'Finalized zero-knowledge proof verification pipeline for distributed telemetry data.',
      'Published 3 collaborative whitepapers in the Community Knowledge Vault.',
      'Completed 18 peer-reviewed sprint tasks across 4 research working groups.',
      'Integrated automated passkey biometric authentication across all member devices.',
    ],
    upcomingPriorities: [
      'Deploy cross-regional latency optimization for real-time audio rooms.',
      'Launch community mentoring circles for incoming academic cohorts.',
      'Conduct monthly digital detox quiet hours cycle on Thursday evening.',
      'Initiate collective grant voting via quadratic governance protocol.',
    ],
    memberHighlights: [
      { name: 'Dr. Elena Rostova', achievement: 'Submitted quantum error mitigation algorithm', impact: 'Reduced circuit noise by 34%' },
      { name: 'Marcus Chen', achievement: 'Engineered peer-to-peer encrypted sync client', impact: 'Accelerated offline collaboration' },
      { name: 'Amara Diallo', achievement: 'Led 4 async cross-cultural translation workshops', impact: 'Onboarded 120 multilingual scholars' },
    ],
    healthMetrics: {
      creationRatio: `${community.creationRatio}% Creation / ${100 - community.creationRatio}% Consumption`,
      wellbeingIndex: '94/100 (Optimal Cognitive Balance)',
      deepWorkHours: 348,
      privacyAuditsPassed: 100,
    },
    actionableRecommendations: [
      'Schedule 2 protected deep-work blocks before Friday async review.',
      'Promote top 3 research papers to the public discovery feed.',
      'Ensure all new contributors have passkey device verification enabled.',
    ],
  });

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/ai/community-intelligence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportType,
          communityName: community.name,
          focusAreas: 'Creation over consumption, milestones, member highlights, cognitive health',
        }),
      });

      if (!res.ok) throw new Error('Failed to generate report');
      const data = await res.json();
      setReportData(data);
    } catch (err) {
      console.error('Report error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-53px)] overflow-y-auto bg-slate-950 p-6">
      <div className="max-w-6xl mx-auto w-full space-y-6">
        {/* Title Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-violet-400" />
              Community Intelligence & Autonomous Reports
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Automated synthesis of weekly recaps, roadmaps, monthly growth, and annual impact evaluations.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="bg-slate-900 border border-slate-800 text-xs text-slate-200 rounded-md px-3 py-1.5 focus:outline-none"
            >
              <option value="Weekly Community Recap">Weekly Community Recap</option>
              <option value="Weekly Roadmap & Critical Path">Weekly Roadmap & Critical Path</option>
              <option value="Monthly Growth & Engagement Report">Monthly Growth & Health Report</option>
              <option value="Annual Impact & Strategic Health Report">Annual Strategic Impact Report</option>
            </select>

            <button
              onClick={handleGenerateReport}
              disabled={isGenerating}
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              {isGenerating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>{isGenerating ? 'Synthesizing...' : 'Generate Live Report'}</span>
            </button>
          </div>
        </div>

        {/* Cognitive Health Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Creation Ratio
            </div>
            <div className="text-xl font-bold text-emerald-400 font-mono tabular-nums">
              {reportData.healthMetrics?.creationRatio || '89% Creation'}
            </div>
            <div className="text-[11px] text-slate-500">Target $\ge$ 80% creation vs browsing</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Wellbeing Index
            </div>
            <div className="text-xl font-bold text-indigo-400 font-mono tabular-nums">
              {reportData.healthMetrics?.wellbeingIndex || '94 / 100'}
            </div>
            <div className="text-[11px] text-slate-500">Low cognitive fatigue detected</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Collective Deep Work
            </div>
            <div className="text-xl font-bold text-amber-400 font-mono tabular-nums">
              {reportData.healthMetrics?.deepWorkHours || 348} Hours
            </div>
            <div className="text-[11px] text-slate-500">Protected flow time logged this cycle</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Zero-Knowledge Audits
            </div>
            <div className="text-xl font-bold text-teal-400 font-mono tabular-nums">
              {reportData.healthMetrics?.privacyAuditsPassed || 100}% Passed
            </div>
            <div className="text-[11px] text-slate-500">Zero metadata surveillance</div>
          </div>
        </div>

        {/* Detailed Intelligence Report Layout */}
        <div className="p-6 rounded-xl bg-slate-900/50 border border-slate-800 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-base font-bold text-white">{reportData.title}</h2>
              <div className="text-xs text-slate-400 mt-0.5">{reportData.period}</div>
            </div>
            <span className="text-xs text-indigo-400 font-mono">{reportData.reportType}</span>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Executive Synthesis
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-4 rounded-lg border border-slate-800">
              {reportData.summary}
            </p>
          </div>

          {/* Accomplishments & Priorities Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Key Accomplishments
              </h3>
              <ul className="space-y-2">
                {reportData.keyAccomplishments?.map((acc: string, idx: number) => (
                  <li key={idx} className="p-2.5 rounded bg-slate-950 border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
                    <span className="text-emerald-400 font-mono font-bold">0{idx + 1}.</span>
                    <span>{acc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                Upcoming Priorities & Deadlines
              </h3>
              <ul className="space-y-2">
                {reportData.upcomingPriorities?.map((pri: string, idx: number) => (
                  <li key={idx} className="p-2.5 rounded bg-slate-950 border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
                    <span className="text-indigo-400 font-mono font-bold">0{idx + 1}.</span>
                    <span>{pri}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Member Highlights Showcase */}
          {reportData.memberHighlights && (
            <div className="space-y-3 pt-3 border-t border-slate-800">
              <h3 className="text-xs font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <Award className="w-4 h-4" />
                Sovereign Contributor Highlights
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {reportData.memberHighlights.map((member: any, idx: number) => (
                  <div key={idx} className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1">
                    <div className="font-semibold text-white">{member.name}</div>
                    <div className="text-slate-300 text-[11px]">{member.achievement}</div>
                    <div className="text-indigo-400 text-[10px] font-mono mt-1">Impact: {member.impact}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actionable Recommendations */}
          {reportData.actionableRecommendations && (
            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-2">
              <div className="font-semibold text-slate-200">Autonomous Strategic Guidance:</div>
              <ul className="list-disc list-inside space-y-1 text-slate-400">
                {reportData.actionableRecommendations.map((rec: string, idx: number) => (
                  <li key={idx}>{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
