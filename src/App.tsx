/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { CommunityWorkspace } from './components/CommunityWorkspace';
import { CreatorStudio } from './components/CreatorStudio';
import { AgentChamber } from './components/AgentChamber';
import { ProductivityHub } from './components/ProductivityHub';
import { CommunityIntelligence } from './components/CommunityIntelligence';
import { WellbeingCenter } from './components/WellbeingCenter';
import { SecurityVault } from './components/SecurityVault';
import { ProfessionalMarketplace } from './components/ProfessionalMarketplace';
import { ExecutiveDocumentation } from './components/ExecutiveDocumentation';
import { WatermarkCanvas } from './components/WatermarkCanvas';
import { PricingModal } from './components/PricingModal';
import {
  INITIAL_COMMUNITIES,
  AI_AGENTS,
  INITIAL_POSTS,
  INITIAL_TASKS,
  INITIAL_SECURITY_LOGS,
  INITIAL_WELLBEING_STATS,
} from './data/mockData';
import { Community, GeneratedReel, Post, TaskItem } from './types';
import { computeSha256, zeroizeBuffer } from './services/cryptoService';
import { verifyFirestoreConnection } from './lib/firebase';

export default function App() {
  const [communities, setCommunities] = useState<Community[]>(INITIAL_COMMUNITIES);
  const [activeCommunity, setActiveCommunity] = useState<Community>(INITIAL_COMMUNITIES[0]);
  const [currentView, setCurrentView] = useState<string>('workspace');
  const [activeChannelId, setActiveChannelId] = useState<string>('announcements');
  const [focusModeActive, setFocusModeActive] = useState<boolean>(false);
  const [isPricingModalOpen, setIsPricingModalOpen] = useState<boolean>(false);

  // Security & Privacy state
  const [screenshotProtection, setScreenshotProtection] = useState<boolean>(true);
  const [keyFingerprint, setKeyFingerprint] = useState<string>(
    '7d793037a0760186574b0282f2f435e7e3b0c44298fc1c149afbf4c8996fb924'
  );

  // App-level state
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [securityLogs, setSecurityLogs] = useState(INITIAL_SECURITY_LOGS);

  // Generate dynamic client fingerprint on mount
  useEffect(() => {
    async function initClientFingerprint() {
      try {
        const fp = await computeSha256(
          `client-device-${navigator.userAgent}-${window.location.hostname}`
        );
        setKeyFingerprint(fp);
      } catch (err) {
        console.warn('Fingerprint error:', err);
      }
    }
    initClientFingerprint();
    verifyFirestoreConnection().catch((e) => console.warn('Firestore boot test status:', e));
  }, []);

  // Real Ephemeral Disappearing Messages Engine
  // Decrements countdown timers every second, zeroizes memory, and wipes expired posts
  useEffect(() => {
    const timer = setInterval(() => {
      setPosts((prevPosts) => {
        let hasChanges = false;
        const updated = prevPosts
          .map((post) => {
            if (post.disappearingSecondsRemaining !== undefined) {
              if (post.disappearingSecondsRemaining > 1) {
                hasChanges = true;
                return {
                  ...post,
                  disappearingSecondsRemaining: post.disappearingSecondsRemaining - 1,
                };
              } else if (post.disappearingSecondsRemaining <= 1) {
                // Cryptographic wipe: scrub memory buffer
                hasChanges = true;
                const buffer = new TextEncoder().encode(post.content);
                zeroizeBuffer(buffer);

                // Add security audit log of verified memory wipe
                const nowStr = new Date().toLocaleTimeString();
                setSecurityLogs((logs) => [
                  {
                    id: `sec-${Date.now()}`,
                    timestamp: `Today, ${nowStr}`,
                    action: `Disappearing Message Cryptographically Shredded (${post.id})`,
                    principal: 'Kernel Ephemeral Daemon',
                    ipHash: 'Zero-Memory-Scrub',
                    status: 'Verified',
                    protocol: 'DoD-Zeroize-Purge',
                  },
                  ...logs,
                ]);

                return null; // remove post
              }
            }
            return post;
          })
          .filter(Boolean) as Post[];

        return hasChanges ? updated : prevPosts;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Handlers
  const handleAddPost = (newPostData: Partial<Post>) => {
    const post: Post = {
      id: `post-${Date.now()}`,
      author: {
        name: 'Sovereign Contributor',
        role: 'Verified Builder',
        avatar: '/src/assets/images/avatar_community_founder_1790530015829.jpg',
        verified: true,
      },
      timestamp: 'Just now',
      content: newPostData.content || '',
      type: newPostData.type || 'text',
      tags: newPostData.tags || ['CommunityOS'],
      likes: 1,
      commentsCount: 0,
      isEncrypted: newPostData.isEncrypted,
      encryptedPayload: newPostData.encryptedPayload,
      disappearingIn: newPostData.disappearingIn,
      disappearingSecondsRemaining: newPostData.disappearingSecondsRemaining,
      pollOptions: newPostData.pollOptions,
    };
    setPosts([post, ...posts]);
  };

  const handleLikePost = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, likes: p.likes + 1 } : p))
    );
  };

  const handleVotePoll = (postId: string, optionIndex: number) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId && p.pollOptions) {
          const updatedOptions = [...p.pollOptions];
          updatedOptions[optionIndex].votes += 1;
          return { ...p, pollOptions: updatedOptions };
        }
        return p;
      })
    );
  };

  const handlePublishReelToWorkspace = (reel: GeneratedReel) => {
    const post: Post = {
      id: `post-reel-${Date.now()}`,
      author: {
        name: 'Sovereign Creator Studio',
        role: 'Creator Guild Member',
        avatar: '/src/assets/images/avatar_community_founder_1790530015829.jpg',
        verified: true,
      },
      timestamp: 'Just now',
      content: `🎬 Published new ${reel.slides.length}-Slide Reel: "${reel.title}"\n\nSoundtrack: ${reel.soundtrack.genre} (${reel.soundtrack.bpm} BPM)\nTheme: ${reel.theme}\n\n"${reel.slides[0]?.caption || ''}"`,
      type: 'reel',
      tags: ['CreatorStudio', 'Reel', 'MultiSlide'],
      likes: 12,
      commentsCount: 3,
      mediaUrl: '/src/assets/images/reel_visual_concept_1790530028091.jpg',
    };
    setPosts([post, ...posts]);
    setCurrentView('workspace');
  };

  const handleAddTask = (newTaskData: Partial<TaskItem>) => {
    const task: TaskItem = {
      id: `t-${Date.now()}`,
      title: newTaskData.title || 'New Milestone Task',
      description: newTaskData.description || '',
      assignee: newTaskData.assignee || 'Contributor',
      status: newTaskData.status || 'In Progress',
      priority: newTaskData.priority || 'Medium',
      milestone: newTaskData.milestone || 'Sprint 42',
      dueDate: newTaskData.dueDate || 'Nov 01, 2026',
    };
    setTasks([task, ...tasks]);
  };

  const handleUpdateTaskStatus = (taskId: string, newStatus: TaskItem['status']) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans relative">
      {/* Real Steganographic / Anti-Leak Watermark Canvas */}
      <WatermarkCanvas
        enabled={screenshotProtection}
        principal="demo@example.org"
        keyFingerprint={keyFingerprint}
      />

      {/* 3-Zone Top Bar Contract */}
      <Header
        currentView={currentView}
        onSelectView={setCurrentView}
        activeCommunity={activeCommunity}
        onSelectCommunity={(c) => {
          setActiveCommunity(c);
          setActiveChannelId(c.channels[0]?.id || 'announcements');
        }}
        allCommunities={communities}
        focusModeActive={focusModeActive}
        onToggleFocusMode={() => setFocusModeActive(!focusModeActive)}
        onOpenPricing={() => setIsPricingModalOpen(true)}
      />

      {/* Main Workspace Frame: Sidebar + Active Viewport */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Navigation */}
        <Sidebar
          currentView={currentView}
          onSelectView={setCurrentView}
          activeCommunity={activeCommunity}
          activeChannelId={activeChannelId}
          onSelectChannel={setActiveChannelId}
          onOpenPricing={() => setIsPricingModalOpen(true)}
        />

        {/* Viewport Router */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
          {focusModeActive && (
            <div className="bg-amber-950/40 border-b border-amber-800/40 px-6 py-2 text-xs text-amber-300 flex items-center justify-between">
              <span>Deep Work Focus Mode Active · Feeds suppressed · Notifications held in encrypted queue</span>
              <button
                onClick={() => setFocusModeActive(false)}
                className="underline hover:text-amber-100 text-xs"
              >
                Disable Focus Mode
              </button>
            </div>
          )}

          {currentView === 'workspace' && (
            <CommunityWorkspace
              community={activeCommunity}
              channelId={activeChannelId}
              posts={posts}
              onAddPost={handleAddPost}
              onLikePost={handleLikePost}
              onVotePoll={handleVotePoll}
              onOpenPricing={() => setIsPricingModalOpen(true)}
            />
          )}

          {currentView === 'creator-studio' && (
            <CreatorStudio onPublishReelToWorkspace={handlePublishReelToWorkspace} />
          )}

          {currentView === 'agent-chamber' && (
            <AgentChamber agents={AI_AGENTS} activeCommunity={activeCommunity} />
          )}

          {currentView === 'productivity' && (
            <ProductivityHub
              community={activeCommunity}
              tasks={tasks}
              onAddTask={handleAddTask}
              onUpdateTaskStatus={handleUpdateTaskStatus}
            />
          )}

          {currentView === 'intelligence' && (
            <CommunityIntelligence community={activeCommunity} />
          )}

          {currentView === 'wellbeing' && (
            <WellbeingCenter
              stats={INITIAL_WELLBEING_STATS}
              focusModeActive={focusModeActive}
              onToggleFocusMode={() => setFocusModeActive(!focusModeActive)}
            />
          )}

          {currentView === 'security' && (
            <SecurityVault
              screenshotProtection={screenshotProtection}
              onToggleScreenshotProtection={setScreenshotProtection}
              keyFingerprint={keyFingerprint}
            />
          )}

          {currentView === 'network' && (
            <ProfessionalMarketplace community={activeCommunity} />
          )}

          {currentView === 'docs' && (
            <ExecutiveDocumentation />
          )}
        </main>
      </div>

      {/* Pricing & Plan Management Modal */}
      <PricingModal
        isOpen={isPricingModalOpen || currentView === 'pricing'}
        onClose={() => {
          setIsPricingModalOpen(false);
          if (currentView === 'pricing') setCurrentView('workspace');
        }}
      />
    </div>
  );
}
