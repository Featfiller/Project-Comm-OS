import React, { useState } from 'react';
import { GeneratedReel, ReelSlide } from '../types';
import {
  Sparkles,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Music,
  Mic,
  Languages,
  Film,
  Layers,
  Download,
  Share2,
  RefreshCw,
  Sliders,
  Volume2,
} from 'lucide-react';

interface CreatorStudioProps {
  onPublishReelToWorkspace: (reel: GeneratedReel) => void;
}

export const CreatorStudio: React.FC<CreatorStudioProps> = ({ onPublishReelToWorkspace }) => {
  // Input parameters
  const [prompt, setPrompt] = useState('Democratizing Quantum Physics & Open Science for Next-Gen Builders');
  const [slideCount, setSlideCount] = useState<number>(14);
  const [soundtrackGenre, setSoundtrackGenre] = useState('Atmospheric Lo-Fi Synthwave');
  const [tone, setTone] = useState('Inspirational & Educational');
  const [isGenerating, setIsGenerating] = useState(false);

  // Active generated Reel
  const [reel, setReel] = useState<GeneratedReel | null>(null);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeTab, setActiveTab] = useState<'slides' | 'soundtrack' | 'narration' | 'translations'>('slides');

  // Trigger Reel Generation via Server-Side Gemini API
  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim()) return;

    setIsGenerating(true);
    try {
      const res = await fetch('/api/ai/creator-reel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          slideCount,
          tone,
          genre: soundtrackGenre,
        }),
      });

      if (!res.ok) throw new Error('Generation failed');
      const data: GeneratedReel = await res.json();
      setReel(data);
      setActiveSlideIndex(0);
    } catch (err) {
      console.error('Reel generation failed:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  // Playback timer simulation
  React.useEffect(() => {
    let timer: any;
    if (isPlaying && reel && reel.slides.length > 0) {
      timer = setInterval(() => {
        setActiveSlideIndex((prev) => {
          if (prev >= reel.slides.length - 1) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 3500);
    }
    return () => clearInterval(timer);
  }, [isPlaying, reel]);

  const activeSlide = reel?.slides[activeSlideIndex] || null;

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-53px)] overflow-y-auto bg-slate-950 p-6">
      <div className="max-w-6xl mx-auto w-full space-y-6">
        {/* Studio Title Header */}
        <div className="border-b border-slate-800/80 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2.5">
                <Sparkles className="w-5 h-5 text-amber-400" />
                AI Creator Studio & 25-Slide Reel Director
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Generates high-impact visual storyboards, synchronized soundtracks, lyrics, multilingual narration scripts, and transitions.
              </p>
            </div>
            <div className="text-xs font-mono text-slate-500 tabular-nums">
              Up to 25 Slides Supported · Zero Clickbait Focus
            </div>
          </div>
        </div>

        {/* Studio Controls Form */}
        <form onSubmit={handleGenerate} className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Reel Thesis, Message or Educational Concept
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Enter any thesis (e.g. Sustainable Microgrids, The Cognitive Cost of Social Feeds, Intro to Rust)..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={isGenerating || !prompt.trim()}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-lg font-medium text-xs flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-amber-300" />}
                <span>{isGenerating ? 'Synthesizing 25-Slide Reel...' : 'Generate Complete Reel'}</span>
              </button>
            </div>
          </div>

          {/* Granular Parameters Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-800/60 text-xs">
            <div>
              <div className="flex justify-between items-center text-slate-300 mb-1 font-medium">
                <span>Slide Count:</span>
                <span className="font-mono text-indigo-400">{slideCount} Slides</span>
              </div>
              <input
                type="range"
                min={5}
                max={25}
                step={1}
                value={slideCount}
                onChange={(e) => setSlideCount(Number(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                <span>5 slides (Teaser)</span>
                <span>25 slides (Master Blueprint)</span>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-medium">Soundtrack Genre & Mood</label>
              <select
                value={soundtrackGenre}
                onChange={(e) => setSoundtrackGenre(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-md px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
              >
                <option value="Atmospheric Lo-Fi Synthwave">Atmospheric Lo-Fi Synthwave (118 BPM)</option>
                <option value="Cinematic Modern Orchestral">Cinematic Modern Orchestral (94 BPM)</option>
                <option value="Acoustic Ambient Folk">Acoustic Ambient Folk (88 BPM)</option>
                <option value="Deep Tech Minimalist Electronic">Deep Tech Minimalist Electronic (124 BPM)</option>
                <option value="Warm Neoclassical Piano">Warm Neoclassical Piano (72 BPM)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-medium">Narrative Tone</label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-md px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
              >
                <option value="Inspirational & Educational">Inspirational & Educational</option>
                <option value="Technical & Rigorous">Technical & Empirical</option>
                <option value="Poetic & Philosophic">Poetic & Philosophic</option>
                <option value="High-Energy & Urgent">High-Energy & Urgent</option>
              </select>
            </div>
          </div>
        </form>

        {/* Loading State or Empty State */}
        {isGenerating && (
          <div className="p-12 rounded-xl bg-slate-900/40 border border-slate-800 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin mx-auto" />
            <div className="text-sm font-semibold text-white">Directing Multi-Format Reel with Gemini 3 Flash...</div>
            <div className="text-xs text-slate-400 max-w-md mx-auto">
              Drafting {slideCount} visual scene layouts, composing soundtrack metadata, crafting matching lyrics, and formatting multilingual subtitles.
            </div>
          </div>
        )}

        {!reel && !isGenerating && (
          <div className="p-8 rounded-xl bg-slate-900/20 border border-dashed border-slate-800 text-center">
            <p className="text-xs text-slate-400">
              Click <strong className="text-slate-200">"Generate Complete Reel"</strong> above to synthesize your 5–25 slide visual presentation with full soundtrack score, lyrics, and narration.
            </p>
          </div>
        )}

        {/* Generated Reel Player & Inspector */}
        {reel && !isGenerating && (
          <div className="space-y-6">
            {/* Reel Header & Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <div>
                <h2 className="text-base font-bold text-white">{reel.title}</h2>
                <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5 font-mono tabular-nums">
                  <span>{reel.slides.length} Slides</span>
                  <span aria-hidden="true">·</span>
                  <span>{reel.soundtrack.genre}</span>
                  <span aria-hidden="true">·</span>
                  <span>{reel.soundtrack.bpm} BPM</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-indigo-400">{reel.theme}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onPublishReelToWorkspace(reel)}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Publish to Community Workspace</span>
                </button>
              </div>
            </div>

            {/* Main Interactive Stage: Left Slide Screen + Right Tabs */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Screen: Slide Visual Frame (9:16 aspect ratio simulation or 4:3 card) */}
              <div className="lg:col-span-7 space-y-4">
                <div
                  className="aspect-[4/3] rounded-2xl p-8 relative flex flex-col justify-between overflow-hidden shadow-2xl transition-all border border-slate-700/60"
                  style={{
                    background: `linear-gradient(135deg, #090d16 0%, #0f172a 100%)`,
                  }}
                >
                  {/* Subtle color ambient aura */}
                  <div
                    className="absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-20 pointer-events-none"
                    style={{ backgroundColor: activeSlide?.colorTheme || '#6366f1' }}
                  />

                  {/* Top Slide Header */}
                  <div className="flex items-center justify-between z-10 text-xs">
                    <span className="font-mono text-indigo-400 font-semibold uppercase tracking-wider">
                      Slide {activeSlideIndex + 1} of {reel.slides.length}
                    </span>
                    <span className="text-slate-400 text-[11px] font-mono">
                      {activeSlide?.transition}
                    </span>
                  </div>

                  {/* Center Visual & Headline */}
                  <div className="my-auto z-10 space-y-3">
                    <h3 className="text-2xl font-bold text-white tracking-tight leading-snug">
                      {activeSlide?.headline}
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
                      {activeSlide?.caption}
                    </p>

                    <div className="mt-4 p-3 rounded-lg bg-slate-950/70 border border-slate-800 text-xs text-slate-400">
                      <strong className="text-slate-300">Visual Cue:</strong> {activeSlide?.visualDescription}
                    </div>
                  </div>

                  {/* Bottom Narration Line Subtitle */}
                  <div className="z-10 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 text-indigo-300 font-mono text-[11px] truncate">
                      <Mic className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">"{activeSlide?.narrationLine}"</span>
                    </div>
                    <span className="font-mono text-slate-500 text-[10px] tabular-nums shrink-0">
                      {activeSlide?.durationSeconds}s
                    </span>
                  </div>
                </div>

                {/* Playback & Step Controls */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setActiveSlideIndex((prev) => Math.max(0, prev - 1))}
                      disabled={activeSlideIndex === 0}
                      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-white transition-colors"
                      title="Previous Slide"
                    >
                      <SkipBack className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium flex items-center gap-1.5 transition-colors"
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      <span>{isPlaying ? 'Pause' : 'Play Story'}</span>
                    </button>
                    <button
                      onClick={() => setActiveSlideIndex((prev) => Math.min(reel.slides.length - 1, prev + 1))}
                      disabled={activeSlideIndex === reel.slides.length - 1}
                      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-white transition-colors"
                      title="Next Slide"
                    >
                      <SkipForward className="w-4 h-4" />
                    </button>
                  </div>

                  <span className="font-mono text-slate-400 tabular-nums">
                    Slide {activeSlideIndex + 1} / {reel.slides.length}
                  </span>
                </div>

                {/* Horizontal Slide Thumbnails Scroller */}
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {reel.slides.map((s, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setActiveSlideIndex(idx);
                        setIsPlaying(false);
                      }}
                      className={`shrink-0 w-24 p-2 text-left rounded-lg border transition-all text-xs ${
                        activeSlideIndex === idx
                          ? 'border-indigo-500 bg-indigo-600/20 text-white'
                          : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="font-mono text-[10px] text-slate-500">#{s.slideNumber}</div>
                      <div className="truncate font-medium mt-0.5 text-[11px]">{s.headline}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Panel: Soundtrack, Lyrics, Narration & Translations Inspector */}
              <div className="lg:col-span-5 space-y-4">
                {/* Clean Segmented Tab Buttons */}
                <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-slate-800 text-xs">
                  <button
                    onClick={() => setActiveTab('slides')}
                    className={`flex-1 py-1.5 rounded-md font-medium transition-colors ${
                      activeTab === 'slides' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Scene Details
                  </button>
                  <button
                    onClick={() => setActiveTab('soundtrack')}
                    className={`flex-1 py-1.5 rounded-md font-medium transition-colors ${
                      activeTab === 'soundtrack' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Soundtrack
                  </button>
                  <button
                    onClick={() => setActiveTab('narration')}
                    className={`flex-1 py-1.5 rounded-md font-medium transition-colors ${
                      activeTab === 'narration' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Narration
                  </button>
                  <button
                    onClick={() => setActiveTab('translations')}
                    className={`flex-1 py-1.5 rounded-md font-medium transition-colors ${
                      activeTab === 'translations' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Subtitles
                  </button>
                </div>

                {/* Tab 1: Scene Details */}
                {activeTab === 'slides' && activeSlide && (
                  <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3 text-xs">
                    <h4 className="font-semibold text-white">Slide {activeSlide.slideNumber} Blueprint</h4>
                    <div>
                      <span className="text-slate-400 font-medium">Headline:</span>
                      <p className="text-slate-200 mt-0.5">{activeSlide.headline}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 font-medium">Caption:</span>
                      <p className="text-slate-200 mt-0.5">{activeSlide.caption}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 font-medium">Audio Narration Cue:</span>
                      <p className="text-indigo-300 mt-0.5 font-mono">"{activeSlide.narrationLine}"</p>
                    </div>
                    <div>
                      <span className="text-slate-400 font-medium">Visual Transition:</span>
                      <p className="text-slate-300 mt-0.5">{activeSlide.transition}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 font-medium">International Subtitle:</span>
                      <p className="text-slate-400 mt-0.5 italic">{activeSlide.translationPreview}</p>
                    </div>
                  </div>
                )}

                {/* Tab 2: Soundtrack & Lyrics */}
                {activeTab === 'soundtrack' && (
                  <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4 text-xs">
                    <div className="flex items-center gap-2">
                      <Music className="w-4 h-4 text-indigo-400" />
                      <h4 className="font-semibold text-white">AI Soundtrack & Lyric Composition</h4>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                      <div className="flex justify-between text-slate-300 font-mono">
                        <span>Genre: {reel.soundtrack.genre}</span>
                        <span className="text-emerald-400">{reel.soundtrack.bpm} BPM</span>
                      </div>
                      <div className="text-slate-400">Mood: {reel.soundtrack.mood}</div>
                      <div className="text-slate-400">Instrumentation: {reel.soundtrack.instrumentation}</div>
                      <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500 font-mono">
                        Audio Prompt: {reel.soundtrack.generatedAudioPrompt}
                      </div>
                    </div>

                    <div>
                      <div className="font-semibold text-slate-300 mb-1">Generated Lyrics:</div>
                      <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-300 leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto">
                        {reel.lyrics}
                      </pre>
                    </div>
                  </div>
                )}

                {/* Tab 3: Narration Script */}
                {activeTab === 'narration' && (
                  <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3 text-xs">
                    <div className="flex items-center gap-2">
                      <Mic className="w-4 h-4 text-indigo-400" />
                      <h4 className="font-semibold text-white">Voice Director Script</h4>
                    </div>
                    <div className="text-slate-400">Style: {reel.voiceNarration.style}</div>
                    <div className="text-slate-400 font-mono">Pacing: {reel.voiceNarration.pacing}</div>
                    <div>
                      <div className="font-semibold text-slate-300 mb-1">Full Voiceover Audio Text:</div>
                      <p className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 leading-relaxed whitespace-pre-wrap">
                        {reel.voiceNarration.fullScript}
                      </p>
                    </div>
                  </div>
                )}

                {/* Tab 4: Translations */}
                {activeTab === 'translations' && (
                  <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3 text-xs">
                    <div className="flex items-center gap-2">
                      <Languages className="w-4 h-4 text-indigo-400" />
                      <h4 className="font-semibold text-white">Multilingual Localization</h4>
                    </div>

                    <div className="space-y-2">
                      <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
                        <div className="font-mono text-[11px] text-indigo-400 mb-0.5">Spanish (Español)</div>
                        <div className="text-slate-200">{reel.translations.spanish}</div>
                      </div>
                      <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
                        <div className="font-mono text-[11px] text-indigo-400 mb-0.5">French (Français)</div>
                        <div className="text-slate-200">{reel.translations.french}</div>
                      </div>
                      <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
                        <div className="font-mono text-[11px] text-indigo-400 mb-0.5">Japanese (日本語)</div>
                        <div className="text-slate-200">{reel.translations.japanese}</div>
                      </div>
                      <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
                        <div className="font-mono text-[11px] text-indigo-400 mb-0.5">Arabic (العربية)</div>
                        <div className="text-slate-200 dir-rtl text-right">{reel.translations.arabic}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
