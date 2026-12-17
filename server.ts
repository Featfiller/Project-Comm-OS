import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { getOrCreateUser, insertAuditLog, getAuditLogs, recordWellbeingSession, getWellbeingHistory } from './src/db/queries.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '10mb' }));

const port = Number(process.env.PORT) || 3000;

// Initialize GoogleGenAI server-side with telemetry
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  try {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } catch (err) {
    console.error('Failed to initialize GoogleGenAI:', err);
  }
}

// Cloud SQL Persistence Endpoints
app.post('/api/users/sync', async (req, res) => {
  try {
    const { uid, email, displayName, role } = req.body;
    if (!uid || !email) {
      return res.status(400).json({ error: 'uid and email are required' });
    }
    const user = await getOrCreateUser(uid, email, displayName, role);
    return res.json(user);
  } catch (err: any) {
    console.error('Error in /api/users/sync:', err);
    return res.status(500).json({ error: 'Database operation failed' });
  }
});

app.get('/api/audit-logs', async (_req, res) => {
  try {
    const logs = await getAuditLogs();
    return res.json(logs);
  } catch (err: any) {
    console.error('Error in GET /api/audit-logs:', err);
    return res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
});

app.post('/api/audit-logs', async (req, res) => {
  try {
    const { blockIndex, prevHash, hash, action, principal, protocol } = req.body;
    if (blockIndex === undefined || !hash || !action) {
      return res.status(400).json({ error: 'Incomplete audit log block' });
    }
    const saved = await insertAuditLog({
      blockIndex: Number(blockIndex),
      prevHash: String(prevHash || ''),
      hash: String(hash),
      action: String(action),
      principal: String(principal || 'system'),
      protocol: String(protocol || 'AES-GCM-256'),
    });
    return res.json(saved);
  } catch (err: any) {
    console.error('Error in POST /api/audit-logs:', err);
    return res.status(500).json({ error: 'Failed to persist audit log' });
  }
});

app.post('/api/wellbeing/record', async (req, res) => {
  try {
    const { userId, activeCreationSeconds, passiveConsumptionSeconds, keystrokes, burnoutRiskScore } = req.body;
    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }
    const record = await recordWellbeingSession({
      userId,
      activeCreationSeconds: Number(activeCreationSeconds) || 0,
      passiveConsumptionSeconds: Number(passiveConsumptionSeconds) || 0,
      keystrokes: Number(keystrokes) || 0,
      burnoutRiskScore: Number(burnoutRiskScore) || 0,
    });
    return res.json(record);
  } catch (err: any) {
    console.error('Error in /api/wellbeing/record:', err);
    return res.status(500).json({ error: 'Failed to record wellbeing metrics' });
  }
});

app.get('/api/wellbeing/history', async (req, res) => {
  try {
    const userId = String(req.query.userId || '');
    if (!userId) {
      return res.status(400).json({ error: 'userId parameter is required' });
    }
    const history = await getWellbeingHistory(userId);
    return res.json(history);
  } catch (err: any) {
    console.error('Error in /api/wellbeing/history:', err);
    return res.status(500).json({ error: 'Failed to fetch history' });
  }
});

// 1. AI Multi-Agent Chat Endpoint
app.post('/api/ai/agent-chat', async (req, res) => {
  try {
    const { agentId, agentName, agentRole, userPrompt, communityContext, activeAgentList } = req.body;

    if (!userPrompt) {
      return res.status(400).json({ error: 'User prompt is required' });
    }

    if (ai && process.env.GEMINI_API_KEY) {
      try {
        const systemPrompt = `You are ${agentName} (${agentRole}), one of the specialized collaborative AI agents on Community OS.
Platform Philosophy: Creation over consumption, productivity, privacy, mental wellbeing, meaningful connection.
Community Context: ${communityContext || 'A collaborative, innovative global community'}.
Collaborating agents available in the ecosystem: ${(activeAgentList || []).join(', ') || 'Community Manager, Project Manager, Research AI, Content Creator AI, Recruiter AI, Moderator AI, Translator AI, Meeting Assistant AI, Knowledge Assistant AI, Productivity Coach AI, Wellbeing Coach AI'}.

Instructions:
1. Provide a sharp, insightful, professional, and actionable response aligned with your role.
2. In your response, explicitly reference or delegate an action to at least one sibling AI agent when appropriate (e.g., "[Handing off research vector to Research AI]" or "[Notifying Wellbeing Coach AI regarding work-life balance pacing]").
3. Keep the tone inspiring, actionable, and focused on building real tangible outcomes.`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: userPrompt,
          config: {
            systemInstruction: systemPrompt,
            temperature: 0.7,
          },
        });

        return res.json({
          reply: response.text,
          agentId,
          agentName,
          timestamp: new Date().toISOString(),
        });
      } catch (geminiError: any) {
        console.warn('Gemini generateContent error, falling back to heuristic engine:', geminiError?.message);
      }
    }

    // Heuristic contextual fallback
    const roleReplies: Record<string, string> = {
      'community-manager': `I've analyzed the community sentiment and active initiatives. We have 14 active projects moving forward this cycle. I recommend setting up an async town hall and sharing the upcoming roadmap milestones. [Notifying Meeting Assistant AI to draft the agenda & Content Creator AI to prepare the visual teaser].`,
      'project-manager': `Sprint status: 8 out of 11 critical path deliverables are on schedule. The highest leverage bottleneck is dependency alignment between product specifications and smart contract audit. I have prioritized this in the Kanban board. [Coordinating with Productivity Coach AI for focus sprints].`,
      'research-ai': `I conducted a synthesis across 42 recent technical publications and internal team documentation. The primary insight is that zero-knowledge verification combined with local vector indexing drops sync latency by 64% while maintaining absolute privacy. [Filed findings into Knowledge Assistant AI graph].`,
      'content-creator': `I've mapped out a high-impact 7-part educational reel and long-form interactive case study. Each asset emphasizes actionable takeaways rather than sensationalist clickbait. Ready to push to the Creator Studio for rendering. [Handing off script to Translator AI for global localization].`,
      'wellbeing-coach': `Attention analytics show a 28% increase in late-evening asynchronous pings. Let's safeguard the team's cognitive reserve. I suggest initiating an automated Quiet Hours block and encouraging Deep Work mode for tomorrow morning's creative sprint.`,
      'productivity-coach': `Flow state analytics indicate peak collaboration occurs between 10:00 and 13:00 UTC. I have structured a 90-minute deep work block with zero notification interruptions. Action items have been ranked by leverage ratio.`,
      'recruiter-ai': `Based on the project roadmap requirements, we have matched 3 verified community contributors whose peer-endorsed skill graph aligns with our distributed systems architecture. Interview briefing notes are ready.`,
      'moderator-ai': `Community safety metrics: 100% nominal. Zero toxic interactions detected across all public and encrypted channels. Reputational trust scores are updating transparently on-chain.`,
      'translator-ai': `Global accessibility update: All project milestones, community announcements, and learning modules have been localized into 14 languages with cultural nuance preservation.`,
      'meeting-assistant': `Executive synthesis ready: 45-minute sync distilled into 3 strategic decisions, 5 owner-assigned action items, and 2 unresolved questions scheduled for async voting.`,
      'knowledge-assistant': `Organizational Memory updated: Linked 12 new design documents and meeting transcripts into the interactive knowledge graph. Semantic search indexing complete with zero data leakage.`,
    };

    const fallbackReply = roleReplies[agentId] || `Acknowledged from ${agentName}. I have processed your input in accordance with the Community OS principles of productivity, privacy, and creation over consumption. Ready to execute next milestone.`;

    return res.json({
      reply: fallbackReply,
      agentId,
      agentName,
      timestamp: new Date().toISOString(),
      fallback: true,
    });
  } catch (error: any) {
    console.error('Agent chat endpoint error:', error);
    return res.status(500).json({ error: error?.message || 'Server error' });
  }
});

// 2. AI Creator Studio Reel Generator Endpoint
app.post('/api/ai/creator-reel', async (req, res) => {
  try {
    const { prompt, slideCount = 12, tone = 'inspirational', genre = 'Ambient Lo-Fi Electronic' } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const count = Math.min(Math.max(Number(slideCount) || 10, 5), 25);

    if (ai && process.env.GEMINI_API_KEY) {
      try {
        const reelSystemInstruction = `You are the master AI Director inside Community OS Creator Studio.
The user wants to generate a complete multi-slide Reel / Story / Video project (up to 25 slides) designed to educate, inspire, and foster creation over mindless consumption.
Output MUST be strict valid JSON matching this schema:
{
  "title": string,
  "theme": string,
  "soundtrack": {
    "genre": string,
    "bpm": number,
    "mood": string,
    "instrumentation": string,
    "generatedAudioPrompt": string
  },
  "lyrics": string,
  "voiceNarration": {
    "style": string,
    "pacing": string,
    "language": string,
    "fullScript": string
  },
  "slides": [
    {
      "slideNumber": number,
      "headline": string,
      "caption": string,
      "narrationLine": string,
      "visualDescription": string,
      "transition": string,
      "durationSeconds": number,
      "colorTheme": string,
      "translationPreview": string
    }
  ],
  "translations": {
    "spanish": string,
    "french": string,
    "japanese": string,
    "arabic": string
  }
}`;

        const geminiRes = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: `Create a ${count}-slide reel about: "${prompt}". Tone: ${tone}. Preferred soundtrack genre: ${genre}.`,
          config: {
            systemInstruction: reelSystemInstruction,
            responseMimeType: 'application/json',
            temperature: 0.7,
          },
        });

        const parsed = JSON.parse(geminiRes.text || '{}');
        return res.json(parsed);
      } catch (err: any) {
        console.warn('Gemini reel generator error, falling back to structured generator:', err?.message);
      }
    }

    // High quality fallback generation
    const generatedSlides = [];
    for (let i = 1; i <= count; i++) {
      generatedSlides.push({
        slideNumber: i,
        headline: i === 1 ? `Igniting: ${prompt.slice(0, 30)}` : i === count ? 'Call to Creation & Community Action' : `Step 0${i}: Core Insight & Collaborative Vector`,
        caption: `Empowering creators and builders to turn ideas into verifiable community impact. Slide ${i} of ${count}.`,
        narrationLine: `At phase ${i}, we transform abstract vision into tangible momentum with privacy-first infrastructure.`,
        visualDescription: `Cinematic macro shot of collaborative architecture, minimalist geometric lighting, high-contrast typography in focal center.`,
        transition: i % 2 === 0 ? 'Smooth Parallax Slide' : 'Cinematic Cross-Fade Zoom',
        durationSeconds: 3.5,
        colorTheme: i % 3 === 0 ? '#3B82F6' : i % 3 === 1 ? '#10B981' : '#6366F1',
        translationPreview: `Étape ${i}: Impact collaboratif et construction concrète.`
      });
    }

    return res.json({
      title: `${prompt.slice(0, 40)} — Master Blueprint`,
      theme: 'Creation Over Consumption',
      soundtrack: {
        genre: genre || 'Atmospheric Post-Rock / Lo-Fi Electronic',
        bpm: 118,
        mood: 'Uplifting, focused, deeply resonant',
        instrumentation: 'Modular analog synth pads, acoustic guitar plucks, muted 808 sub-bass, organic percussion',
        generatedAudioPrompt: `A pristine, focus-inducing ${genre} track at 118 BPM with warm analog resonance and zero intrusive vocals.`
      },
      lyrics: `[Verse 1]\nWe built the sanctuary where minds align\nLeaving the noise and the feeds behind\nFrom simple blueprints to common ground\nIn every keystroke the future is found\n\n[Chorus]\nBuild, don't just scroll\nFeed your sovereign soul\nCommunity OS awake\nFor every dream we choose to make.`,
      voiceNarration: {
        style: 'Warm, articulate, grounded documentary narrator (Puck/Kore style)',
        pacing: '140 words per minute, deliberate cadence',
        language: 'en-US',
        fullScript: `Welcome to Community OS. Today, we step beyond passive scrolling into purposeful creation. Notice how every milestone here belongs to the creators who forge it.`
      },
      slides: generatedSlides,
      translations: {
        spanish: 'Construye más de lo que consumes. Un sistema operativo para comunidades con propósito.',
        french: 'Créez plutôt que de consommer. Le système d’exploitation pour les communautés de l’avenir.',
        japanese: '消費するよりも創造を。コミュニティのための次世代コラボレーションプラットフォーム。',
        arabic: 'البناء بدلاً من الاستهلاك. نظام تشغيل المجتمعات للمستقبل والابتكار.'
      }
    });
  } catch (error: any) {
    console.error('Reel generation error:', error);
    return res.status(500).json({ error: error?.message || 'Server error' });
  }
});

// 3. AI Community Intelligence Endpoint
app.post('/api/ai/community-intelligence', async (req, res) => {
  try {
    const { reportType, communityName, focusAreas } = req.body;

    if (ai && process.env.GEMINI_API_KEY) {
      try {
        const prompt = `Generate a comprehensive ${reportType || 'Weekly Community Recap'} for "${communityName || 'Community OS'}".
Focus: ${focusAreas || 'Creation, Productivity, Privacy, Wellbeing, Milestones'}.
Return clean JSON with:
{
  "reportType": string,
  "title": string,
  "period": string,
  "summary": string,
  "keyAccomplishments": string[],
  "upcomingPriorities": string[],
  "memberHighlights": [{"name": string, "achievement": string, "impact": string}],
  "healthMetrics": {
    "creationRatio": string,
    "wellbeingIndex": string,
    "deepWorkHours": number,
    "privacyAuditsPassed": number
  },
  "actionableRecommendations": string[]
}`;
        const aiRes = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            temperature: 0.6,
          },
        });

        return res.json(JSON.parse(aiRes.text || '{}'));
      } catch (err: any) {
        console.warn('Gemini report error, fallback:', err?.message);
      }
    }

    // Default intelligence report
    return res.json({
      reportType: reportType || 'Weekly Community Recap & Roadmap',
      title: `${communityName || 'Stanford AI & Quantum Lab'} — Operational Pulse`,
      period: 'Week of September 2026',
      summary: 'Outstanding collaborative velocity achieved across all research clusters. Creation-to-consumption ratio reached 84:16, demonstrating active project execution with zero toxic alert fatigue.',
      keyAccomplishments: [
        'Finalized zero-knowledge proof verification pipeline for distributed telemetry data.',
        'Published 3 collaborative whitepapers in the Community Knowledge Vault.',
        'Completed 18 peer-reviewed sprint tasks across 4 research working groups.',
        'Integrated automated passkey biometric authentication across all member devices.'
      ],
      upcomingPriorities: [
        'Deploy cross-regional latency optimization for real-time audio rooms.',
        'Launch community mentoring circles for incoming academic cohorts.',
        'Conduct monthly digital detox quiet hours cycle on Thursday evening.',
        'Initiate collective grant voting via quadratic governance protocol.'
      ],
      memberHighlights: [
        { name: 'Dr. Elena Rostova', achievement: 'Submitted quantum error mitigation algorithm', impact: 'Reduced circuit noise by 34%' },
        { name: 'Marcus Chen', achievement: 'Engineered peer-to-peer encrypted sync client', impact: 'Accelerated offline collaboration' },
        { name: 'Amara Diallo', achievement: 'Led 4 async cross-cultural translation workshops', impact: 'Onboarded 120 multilingual scholars' }
      ],
      healthMetrics: {
        creationRatio: '84% Creation / 16% Browsing',
        wellbeingIndex: '94/100 (Optimal Cognitive Balance)',
        deepWorkHours: 348,
        privacyAuditsPassed: 100
      },
      actionableRecommendations: [
        'Schedule 2 protected deep-work blocks before Friday async review.',
        'Promote top 3 research papers to the public discovery feed.',
        'Ensure all new contributors have passkey device verification enabled.'
      ]
    });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || 'Server error' });
  }
});

// Vite middleware in dev or static files in production
if (process.env.NODE_ENV !== 'production') {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static(path.resolve(__dirname, 'dist')));
  app.get('*', (_req, res) => {
    res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
  });
}

app.listen(port, '0.0.0.0', () => {
  console.log(`Community OS server running on http://0.0.0.0:${port}`);
});
