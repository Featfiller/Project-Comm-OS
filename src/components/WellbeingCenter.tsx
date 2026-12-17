/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { WellbeingMetric } from '../types';
import { wellbeingEngine, BurnoutAssessment } from '../services/wellbeingService';
import {
  Heart,
  Zap,
  Moon,
  Clock,
  BatteryCharging,
  ShieldCheck,
  AlertTriangle,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Bell,
  CheckCircle2,
} from 'lucide-react';

interface WellbeingCenterProps {
  stats: WellbeingMetric[];
  focusModeActive: boolean;
  onToggleFocusMode: () => void;
}

export const WellbeingCenter: React.FC<WellbeingCenterProps> = ({
  stats,
  focusModeActive,
  onToggleFocusMode,
}) => {
  const [activeMode, setActiveMode] = useState<'Normal' | 'Focus' | 'Deep Work' | 'Creativity' | 'Reflection'>('Deep Work');

  // Deep work countdown timer state
  const [timerSeconds, setTimerSeconds] = useState(2700); // 45 minutes
  const [timerActive, setTimerActive] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState(45);

  // Web Audio focus soundscape
  const [binauralAudioEnabled, setBinauralAudioEnabled] = useState(false);

  // Quiet hours settings
  const [quietHoursStart, setQuietHoursStart] = useState('21:00');
  const [quietHoursEnd, setQuietHoursEnd] = useState('08:00');
  const [quietHoursEnabled, setQuietHoursEnabled] = useState(true);
  const [quietHoursStatus, setQuietHoursStatus] = useState<{
    isActive: boolean;
    currentTimeStr: string;
    message: string;
  }>({ isActive: false, currentTimeStr: '', message: '' });

  // Live session telemetry
  const [liveTelemetry, setLiveTelemetry] = useState(wellbeingEngine.getTelemetry());
  const [liveRatio, setLiveRatio] = useState(wellbeingEngine.getCreationRatio());
  const [burnoutEval, setBurnoutEval] = useState<BurnoutAssessment>(wellbeingEngine.evaluateBurnoutRisk());

  // Heartbeat to update live telemetry and quiet hours status
  useEffect(() => {
    const update = () => {
      setLiveTelemetry(wellbeingEngine.getTelemetry());
      setLiveRatio(wellbeingEngine.getCreationRatio());
      setQuietHoursStatus(wellbeingEngine.isQuietHoursActive(quietHoursStart, quietHoursEnd));
      setBurnoutEval(wellbeingEngine.evaluateBurnoutRisk());
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [quietHoursStart, quietHoursEnd]);

  // Deep work timer effect
  useEffect(() => {
    let interval: any;
    if (timerActive && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && timerActive) {
      setTimerActive(false);
      wellbeingEngine.playGentleChime();
      if (binauralAudioEnabled) {
        wellbeingEngine.toggleFocusAudio(false);
        setBinauralAudioEnabled(false);
      }
    }
    return () => clearInterval(interval);
  }, [timerActive, timerSeconds, binauralAudioEnabled]);

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
  };

  const handleSelectDuration = (mins: number) => {
    setSelectedDuration(mins);
    setTimerSeconds(mins * 60);
    setTimerActive(false);
  };

  const handleToggleTimer = () => {
    const nextState = !timerActive;
    setTimerActive(nextState);

    // If starting deep work, ensure focus mode is activated
    if (nextState && !focusModeActive) {
      onToggleFocusMode();
    }

    // Toggle binaural soundscape if enabled
    if (binauralAudioEnabled) {
      wellbeingEngine.toggleFocusAudio(nextState);
    }
  };

  const handleToggleBinaural = () => {
    const next = !binauralAudioEnabled;
    setBinauralAudioEnabled(next);
    if (timerActive) {
      wellbeingEngine.toggleFocusAudio(next);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-53px)] overflow-y-auto bg-slate-950 p-6">
      <div className="max-w-6xl mx-auto w-full space-y-6">
        {/* Header */}
        <div className="border-b border-slate-800/80 pb-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Heart className="w-5 h-5 text-rose-400" />
              Wellbeing & Cognitive Sanctuary
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Real-time anti-addiction telemetry, Web Audio binaural synthesis, circadian quiet hours enforcement, and burnout heuristics.
            </p>
          </div>

          {/* Active Quiet Hours Badge */}
          {quietHoursEnabled && quietHoursStatus.isActive && (
            <div className="flex items-center gap-2 text-xs font-mono text-indigo-300 bg-indigo-950/60 border border-indigo-700/60 px-3 py-1.5 rounded-lg">
              <Moon className="w-3.5 h-3.5 text-indigo-400" />
              <span>Quiet Hours Active ({quietHoursStatus.currentTimeStr}) · Notifications Queued</span>
            </div>
          )}
        </div>

        {/* Cognitive Mode Selector */}
        <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Active Cognitive Operating Mode
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { mode: 'Normal', label: 'Balanced Async', desc: 'Standard non-intrusive pings' },
              { mode: 'Focus', label: 'Focus Mode', desc: 'Mutes feeds & non-essential channels' },
              { mode: 'Deep Work', label: 'Deep Work Sentry', desc: 'Enforces flow timer & quiet shield' },
              { mode: 'Creativity', label: 'Creative Flow', desc: 'Directs focus to Creator Studio' },
              { mode: 'Reflection', label: 'Daily Retrospective', desc: 'Evening mindful check-in' },
            ].map((item) => (
              <button
                key={item.mode}
                onClick={() => {
                  setActiveMode(item.mode as any);
                  if (item.mode === 'Focus' || item.mode === 'Deep Work') {
                    if (!focusModeActive) onToggleFocusMode();
                  }
                }}
                className={`p-3 rounded-lg border text-left transition-all text-xs space-y-1 ${
                  activeMode === item.mode
                    ? 'border-indigo-500 bg-indigo-600/20 text-white'
                    : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="font-semibold text-slate-200">{item.label}</div>
                <div className="text-[10px] text-slate-500 leading-tight">{item.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Deep Work Timer Station & Burnout Sentry */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Deep Work Timer */}
          <div className="lg:col-span-6 p-6 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-400" />
                  Deep Work Flow State Timer
                </span>
                <div className="flex gap-1">
                  {[25, 45, 90].map((m) => (
                    <button
                      key={m}
                      onClick={() => handleSelectDuration(m)}
                      className={`px-2.5 py-1 rounded text-xs font-mono tabular-nums transition-colors ${
                        selectedDuration === m
                          ? 'bg-indigo-600 text-white font-medium'
                          : 'bg-slate-950 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
              </div>

              {/* Big Timer Display */}
              <div className="my-8 text-center">
                <div className="text-6xl font-mono font-bold tracking-tight text-white tabular-nums">
                  {formatTimer(timerSeconds)}
                </div>
                <div className="text-xs text-slate-400 mt-2">
                  {timerActive ? 'Deep Work in Session · Feeds & Non-Urgent Pings Blocked' : 'Ready to Enter Flow'}
                </div>
              </div>

              {/* Real Web Audio Binaural Beat Toggle */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 mb-4">
                <div className="flex items-center gap-2">
                  {binauralAudioEnabled ? (
                    <Volume2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-slate-500" />
                  )}
                  <div>
                    <div className="font-medium text-white">432Hz / 4Hz Theta Harmonic Soundscape</div>
                    <div className="text-[10px] text-slate-400">Synthesized locally via browser Web Audio API</div>
                  </div>
                </div>
                <button
                  onClick={handleToggleBinaural}
                  className={`px-2.5 py-1 rounded text-xs transition-colors ${
                    binauralAudioEnabled
                      ? 'bg-emerald-600 text-white font-medium'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {binauralAudioEnabled ? 'Audio Active' : 'Enable Audio'}
                </button>
              </div>
            </div>

            {/* Timer Controls */}
            <div className="flex items-center justify-center gap-3 pt-4 border-t border-slate-800">
              <button
                onClick={handleToggleTimer}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium flex items-center gap-2 transition-colors"
              >
                {timerActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{timerActive ? 'Pause Session' : 'Start Deep Work'}</span>
              </button>
              <button
                onClick={() => {
                  setTimerActive(false);
                  setTimerSeconds(selectedDuration * 60);
                  if (binauralAudioEnabled) {
                    wellbeingEngine.toggleFocusAudio(false);
                  }
                }}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                title="Reset Timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Attention Telemetry & Quiet Hours */}
          <div className="lg:col-span-6 space-y-6">
            {/* Live Session Telemetry Card */}
            <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <BatteryCharging className="w-4 h-4 text-emerald-400" />
                  Live Session Activity & Keystroke Telemetry
                </span>
                <span className="text-xs text-emerald-400 font-mono tabular-nums">
                  {liveRatio}% Creation Ratio
                </span>
              </div>

              {/* Real Measured Live Counters */}
              <div className="grid grid-cols-3 gap-3 font-mono text-[11px] text-center">
                <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
                  <div className="text-slate-500 text-[10px]">Active Creation</div>
                  <div className="text-indigo-400 font-bold text-sm">
                    {Math.floor(liveTelemetry.activeCreationSeconds / 60)}m {liveTelemetry.activeCreationSeconds % 60}s
                  </div>
                  <div className="text-[9px] text-slate-400">Typing & building</div>
                </div>

                <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
                  <div className="text-slate-500 text-[10px]">Passive Reading</div>
                  <div className="text-slate-300 font-bold text-sm">
                    {Math.floor(liveTelemetry.passiveConsumptionSeconds / 60)}m {liveTelemetry.passiveConsumptionSeconds % 60}s
                  </div>
                  <div className="text-[9px] text-slate-400">Browsing / idling</div>
                </div>

                <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
                  <div className="text-slate-500 text-[10px]">Live Keystrokes</div>
                  <div className="text-emerald-400 font-bold text-sm">
                    {liveTelemetry.totalKeystrokes.toLocaleString()}
                  </div>
                  <div className="text-[9px] text-slate-400">Tracked in DOM</div>
                </div>
              </div>

              {/* Live Ratio Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                  <span>Creation: {liveRatio}%</span>
                  <span>Consumption: {100 - liveRatio}%</span>
                </div>
                <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden flex">
                  <div
                    className="bg-indigo-500 h-full transition-all duration-300"
                    style={{ width: `${liveRatio}%` }}
                  />
                  <div
                    className="bg-rose-500/50 h-full transition-all duration-300"
                    style={{ width: `${100 - liveRatio}%` }}
                  />
                </div>
              </div>

              {/* Weekly Historical Bar Chart */}
              <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-400">7-Day Aggregated Trend:</div>
                {stats.slice(0, 4).map((s) => (
                  <div key={s.date} className="flex items-center gap-3 text-xs">
                    <span className="w-8 font-mono text-slate-400 text-[10px]">{s.date}</span>
                    <div className="flex-1 bg-slate-950 h-2 rounded-full flex overflow-hidden">
                      <div
                        className="bg-indigo-500 h-full"
                        style={{ width: `${(s.creationHours / (s.creationHours + s.consumptionHours)) * 100}%` }}
                      />
                      <div
                        className="bg-rose-500/50 h-full"
                        style={{ width: `${(s.consumptionHours / (s.creationHours + s.consumptionHours)) * 100}%` }}
                      />
                    </div>
                    <span className="text-right font-mono text-[10px] text-slate-400 tabular-nums">
                      {s.creationHours}h create
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Real Burnout Risk Assessment & Quiet Hours */}
            <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Moon className="w-4 h-4 text-indigo-400" />
                  Circadian Quiet Hours & Burnout Heuristics
                </span>
                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={quietHoursEnabled}
                    onChange={(e) => setQuietHoursEnabled(e.target.checked)}
                    className="rounded bg-slate-950 border-slate-700 text-indigo-600 focus:ring-0"
                  />
                  <span>Enforce Quiet Hours</span>
                </label>
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">Current Burnout Risk Level:</span>
                  <span
                    className={`font-mono text-xs px-2 py-0.5 rounded ${
                      burnoutEval.riskLevel === 'Elevated'
                        ? 'bg-rose-950 text-rose-300 border border-rose-800'
                        : burnoutEval.riskLevel === 'Moderate'
                        ? 'bg-amber-950 text-amber-300 border border-amber-800'
                        : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    }`}
                  >
                    {burnoutEval.riskLevel} (Score: {burnoutEval.score}/100)
                  </span>
                </div>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  {burnoutEval.recommendation}
                </p>
                <div className="text-[10px] text-slate-500 font-mono">
                  Factors evaluated: {burnoutEval.factors.join(' · ')}
                </div>
              </div>

              {/* Time Configuration */}
              <div className="flex items-center gap-4 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Begins At:</label>
                  <input
                    type="time"
                    value={quietHoursStart}
                    onChange={(e) => setQuietHoursStart(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Ends At:</label>
                  <input
                    type="time"
                    value={quietHoursEnd}
                    onChange={(e) => setQuietHoursEnd(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-slate-200"
                  />
                </div>
                <div className="pt-4 text-slate-400 text-xs">
                  <span>Current: {quietHoursStatus.currentTimeStr}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
