import React, { useState, useEffect } from 'react';
import { Channel, Community, Post } from '../types';
import { generateAesGcmKey, encryptWithAesGcm, zeroizeBuffer } from '../services/cryptoService';
import {
  openGooglePicker,
  PickedDriveFile,
  auth,
  googleSignIn,
  persistSharedDriveResource,
  subscribeToDriveResources,
} from '../lib/firebase';
import {
  MessageSquare,
  Volume2,
  Video,
  FileBox,
  Send,
  Lock,
  Clock,
  ThumbsUp,
  MessageCircle,
  Share2,
  Mic,
  MicOff,
  Radio,
  FileText,
  CheckCircle2,
  Sparkles,
  Plus,
  Eye,
  EyeOff,
  Trash2,
  Key,
  Paperclip,
  ExternalLink,
  FolderOpen,
  X,
} from 'lucide-react';

import { SponsorAdBanner } from './SponsorAdBanner';

interface CommunityWorkspaceProps {
  community: Community;
  channelId: string;
  posts: Post[];
  onAddPost: (post: Partial<Post>) => void;
  onLikePost: (postId: string) => void;
  onVotePoll: (postId: string, optionIndex: number) => void;
  onOpenPricing?: () => void;
}

export const CommunityWorkspace: React.FC<CommunityWorkspaceProps> = ({
  community,
  channelId,
  posts,
  onAddPost,
  onLikePost,
  onVotePoll,
  onOpenPricing,
}) => {
  const currentChannel = community.channels.find((c) => c.id === channelId) || community.channels[0];

  // Composer State
  const [newContent, setNewContent] = useState('');
  const [postType, setPostType] = useState<'text' | 'announcement' | 'poll'>('text');
  const [isEncrypted, setIsEncrypted] = useState(false);
  const [disappearingDuration, setDisappearingDuration] = useState('none');
  const [pollOptions, setPollOptions] = useState(['Yes, accelerate milestone', 'Need async peer review first']);
  const [attachedDriveFile, setAttachedDriveFile] = useState<PickedDriveFile | null>(null);
  const [isOpeningPicker, setIsOpeningPicker] = useState(false);

  // Community-wide shared Drive resources (Firestore synced)
  const [sharedDriveFiles, setSharedDriveFiles] = useState<PickedDriveFile[]>([
    {
      id: 'mock-drive-1',
      name: 'Community_OS_Architecture_V2.gdoc',
      mimeType: 'application/vnd.google-apps.document',
      url: 'https://docs.google.com/document/d/1CommunityOSArchitectureV2',
    },
    {
      id: 'mock-drive-2',
      name: 'Q4_Milestones_Roadmap.gsheet',
      mimeType: 'application/vnd.google-apps.spreadsheet',
      url: 'https://docs.google.com/spreadsheets/d/1Q4MilestonesRoadmap',
    },
  ]);

  // Subscribe to real Firestore Drive collection
  useEffect(() => {
    const unsub = subscribeToDriveResources(
      community.id,
      (firestoreFiles) => {
        if (firestoreFiles && firestoreFiles.length > 0) {
          setSharedDriveFiles(firestoreFiles);
        }
      },
      (_err) => {
        // Fallback to initial local assets when offline or before community files are uploaded
      }
    );
    return () => {
      if (unsub) unsub();
    };
  }, [community.id]);

  // Inspected encrypted posts
  const [inspectedPostIds, setInspectedPostIds] = useState<Record<string, boolean>>({});

  // Audio / Video Room State
  const [isMicMuted, setIsMicMuted] = useState(true);
  const [isLiveStageActive, setIsLiveStageActive] = useState(false);

  // Launch Google Picker
  const handleLaunchGooglePicker = async () => {
    setIsOpeningPicker(true);
    try {
      if (!auth.currentUser) {
        await googleSignIn();
      }
      await openGooglePicker(async (file) => {
        setAttachedDriveFile(file);
        // Persist to community collection in Firestore if signed in
        if (auth.currentUser) {
          try {
            await persistSharedDriveResource(community.id, file, auth.currentUser);
          } catch (err) {
            console.warn('Firestore drive file persist notice:', err);
          }
        }
      });
    } catch (err: any) {
      console.error('Picker error:', err);
    } finally {
      setIsOpeningPicker(false);
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim()) return;

    let payload = undefined;
    if (isEncrypted) {
      try {
        const key = await generateAesGcmKey();
        const enc = await encryptWithAesGcm(newContent, key);
        payload = {
          iv: enc.iv,
          ciphertext: enc.ciphertext,
          algo: enc.algo,
          sha256Ciphertext: enc.sha256Ciphertext,
        };
      } catch (err) {
        window.alert('Local encryption test failed. Post cancelled.');
        return;
      }
    }

    let seconds = undefined;
    if (disappearingDuration === '10s') seconds = 10;
    else if (disappearingDuration === '1 hour') seconds = 3600;
    else if (disappearingDuration === '24 hours') seconds = 86400;
    else if (disappearingDuration === '7 days') seconds = 604800;

    onAddPost({
      content: newContent,
      type: postType,
      tags: [community.type.split(' ')[0], postType.toUpperCase()],
      isEncrypted,
      encryptedPayload: payload,
      disappearingIn: disappearingDuration !== 'none' ? `${disappearingDuration} timer` : undefined,
      disappearingSecondsRemaining: seconds,
      driveAttachment: attachedDriveFile ? {
        id: attachedDriveFile.id,
        name: attachedDriveFile.name,
        mimeType: attachedDriveFile.mimeType,
        url: attachedDriveFile.url,
        iconUrl: attachedDriveFile.iconUrl,
      } : undefined,
      pollOptions:
        postType === 'poll'
          ? pollOptions.map((opt) => ({ label: opt, votes: 1 }))
          : undefined,
    });

    setNewContent('');
    setAttachedDriveFile(null);
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-53px)] overflow-y-auto bg-slate-950">
      {/* Channel Header Banner */}
      <div className="px-6 py-4 border-b border-slate-800/80 bg-slate-950/60 flex items-center justify-between sticky top-0 z-20 backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-semibold text-white">
              {currentChannel.type === 'audio-room' || currentChannel.type === 'video-room'
                ? currentChannel.name
                : `# ${currentChannel.name}`}
            </h1>
            {currentChannel.isEncrypted && (
              <span className="text-[11px] text-teal-400 font-mono flex items-center gap-1">
                <Lock className="w-3 h-3" /> Sample channel
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {community.name} · {community.type} · Creation-First Workspace
          </p>
        </div>

        {/* Audio / Video Quick Affordance */}
        {(currentChannel.type === 'audio-room' || currentChannel.type === 'video-room') && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsLiveStageActive(!isLiveStageActive)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 ${
                isLiveStageActive
                  ? 'bg-rose-600 text-white hover:bg-rose-500'
                  : 'bg-emerald-600 text-white hover:bg-emerald-500'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>{isLiveStageActive ? 'Leave Stage' : 'Join Live Floor'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Google Workspace Drive Assets Shelf (Google Picker Integration) */}
      <div className="px-6 py-2.5 bg-slate-900/60 border-b border-slate-800/60 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 overflow-x-auto py-1">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 shrink-0">
            <FolderOpen className="w-3.5 h-3.5 text-indigo-400" />
            Google Drive Assets:
          </span>
          {sharedDriveFiles.map((f) => (
            <a
              key={f.id}
              href={f.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-slate-300 hover:text-white hover:border-indigo-500/50 transition-colors shrink-0"
              title={`Open ${f.name} in Google Drive`}
            >
              <FileText className="w-3 h-3 text-indigo-400" />
              <span className="truncate max-w-[160px]">{f.name}</span>
              <ExternalLink className="w-2.5 h-2.5 text-slate-500" />
            </a>
          ))}
        </div>

        <button
          onClick={handleLaunchGooglePicker}
          disabled={isOpeningPicker}
          className="px-2.5 py-1 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 rounded text-xs font-medium flex items-center gap-1.5 transition-colors shrink-0"
          title="Launch Google Picker to select Google Drive documents"
        >
          <Paperclip className="w-3.5 h-3.5 text-indigo-400" />
          <span>{isOpeningPicker ? 'Opening Picker...' : 'Select File via Google Picker'}</span>
        </button>
      </div>

      {/* Special Audio/Video Floor View */}
      {currentChannel.type === 'audio-room' && (
        <div className="p-6 border-b border-slate-800/80 bg-slate-900/40">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-indigo-400" />
                  Live Audio Stage (Opus 48kHz / Zero Surveillance)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Decentralized spatial audio with automated AI Meeting Assistant notes.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsMicMuted(!isMicMuted)}
                  className={`p-2 rounded-lg text-xs transition-colors flex items-center gap-1.5 ${
                    isMicMuted ? 'bg-slate-800 text-slate-300 hover:text-white' : 'bg-emerald-600 text-white'
                  }`}
                  title={isMicMuted ? 'Unmute Microphone' : 'Mute Microphone'}
                >
                  {isMicMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span>{isMicMuted ? 'Muted' : 'Speaking'}</span>
                </button>
              </div>
            </div>

            {/* Stage Speakers Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
              <div className="p-3 rounded-lg bg-slate-900 border border-indigo-500/40 text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-indigo-600/30 border-2 border-indigo-400 flex items-center justify-center text-sm font-bold text-indigo-200 relative">
                  DR
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border border-slate-900" />
                </div>
                <div className="text-xs font-medium text-white mt-2">Dr. Elena Rostova</div>
                <div className="text-[10px] text-indigo-400">Podium Speaker</div>
              </div>

              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-sm font-bold text-slate-300">
                  JV
                </div>
                <div className="text-xs font-medium text-slate-300 mt-2">Julian Vance</div>
                <div className="text-[10px] text-slate-500">Co-Host</div>
              </div>

              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-sm font-bold text-slate-300">
                  AD
                </div>
                <div className="text-xs font-medium text-slate-300 mt-2">Amara Diallo</div>
                <div className="text-[10px] text-slate-500">Listener Stage</div>
              </div>

              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-center flex flex-col items-center justify-center">
                <div className="w-12 h-12 rounded-full border border-dashed border-slate-700 flex items-center justify-center text-slate-500 hover:text-slate-300 hover:border-slate-500 cursor-pointer">
                  <Plus className="w-5 h-5" />
                </div>
                <div className="text-xs text-slate-400 mt-2">Request to Speak</div>
              </div>
            </div>

            {/* AI Assistant Live Transcript Snippet */}
            <div className="p-3 rounded-md bg-slate-950 border border-slate-800 text-xs text-slate-300 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-white">Meeting Assistant AI:</span> Key consensus reached — Quantum noise reduction pipeline will be deployed to the staging cluster before Friday. Action items logged into Kanban.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Feed Area */}
      <div className="flex-1 p-6 max-w-4xl mx-auto w-full space-y-6">
        {/* Anti-Addiction Creation Composer */}
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800/80">
          <div className="flex items-center justify-between mb-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-200">Share Work & Build</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-slate-400">Creation Mode</span>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800">
              <button
                type="button"
                onClick={() => setPostType('text')}
                className={`px-2.5 py-1 rounded text-xs transition-colors ${
                  postType === 'text' ? 'bg-indigo-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Text
              </button>
              <button
                type="button"
                onClick={() => setPostType('announcement')}
                className={`px-2.5 py-1 rounded text-xs transition-colors ${
                  postType === 'announcement' ? 'bg-indigo-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Announcement
              </button>
              <button
                type="button"
                onClick={() => setPostType('poll')}
                className={`px-2.5 py-1 rounded text-xs transition-colors ${
                  postType === 'poll' ? 'bg-indigo-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Quadratic Poll
              </button>
            </div>
          </div>

          <form onSubmit={handlePublish} className="space-y-3">
            <textarea
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder={
                postType === 'announcement'
                  ? 'State your community milestone or major release...'
                  : postType === 'poll'
                  ? 'What collective proposal would you like to put to a quadratic vote?'
                  : 'Document your progress, share a creative breakthrough, or solicit async peer feedback...'
              }
              rows={3}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
            />

            {/* Poll Options Inputs if in poll mode */}
            {postType === 'poll' && (
              <div className="space-y-2 pt-1">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Vote Options (Quadratic Weighting)
                </div>
                {pollOptions.map((opt, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const updated = [...pollOptions];
                      updated[idx] = e.target.value;
                      setPollOptions(updated);
                    }}
                    placeholder={`Option ${idx + 1}`}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                ))}
              </div>
            )}

            {/* Attached Google Drive File Preview Chip */}
            {attachedDriveFile && (
              <div className="p-2.5 rounded-lg bg-indigo-950/40 border border-indigo-700/60 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-400" />
                  <div>
                    <span className="font-medium text-white">{attachedDriveFile.name}</span>
                    <span className="text-[10px] text-indigo-300 ml-2 font-mono">Google Drive Resource</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAttachedDriveFile(null)}
                  className="text-slate-400 hover:text-white p-1"
                  title="Remove attachment"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Privacy, Google Picker & Disappearing Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/60 text-xs">
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 cursor-pointer text-slate-400 hover:text-slate-200">
                  <input
                    type="checkbox"
                    checked={isEncrypted}
                    onChange={(e) => setIsEncrypted(e.target.checked)}
                    className="rounded bg-slate-950 border-slate-700 text-indigo-600 focus:ring-0"
                  />
                  <Lock className="w-3.5 h-3.5 text-teal-400" />
                  <span>Test AES locally (posts remain readable)</span>
                </label>

                <div className="flex items-center gap-1 text-slate-400">
                  <Clock className="w-3.5 h-3.5" />
                  <select
                    value={disappearingDuration}
                    onChange={(e) => setDisappearingDuration(e.target.value)}
                    aria-label="Disappearing message timer"
                    className="bg-slate-950 border border-slate-800 text-[11px] rounded px-2 py-1 text-slate-300 focus:outline-none"
                  >
                    <option value="none">Permanent Record</option>
                    <option value="10s">Wipe in 10s (Live Verification)</option>
                    <option value="1 hour">Wipe in 1 Hour</option>
                    <option value="24 hours">Wipe in 24 Hours</option>
                    <option value="7 days">Wipe in 7 Days</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleLaunchGooglePicker}
                  className="flex items-center gap-1 text-slate-400 hover:text-indigo-300 transition-colors"
                  title="Attach file from Google Drive via Google Picker"
                >
                  <Paperclip className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Attach Drive File</span>
                </button>
              </div>

              <button
                type="submit"
                disabled={!newContent.trim()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-lg font-medium text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Publish to Working Group</span>
              </button>
            </div>
          </form>
        </div>

        {/* Free Tier 1-in-6-Hours Sponsor Ad Banner */}
        <SponsorAdBanner onOpenPricing={onOpenPricing || (() => {})} />

        {/* Post Stream */}
        <div className="space-y-4">
          {posts.map((post) => (
            <article
              key={post.id}
              className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/80 transition-all hover:border-slate-700/80"
            >
              {/* Author & Unboxed Metadata */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <img
                    src={post.author.avatar}
                    alt={post.author.name}
                    className="w-9 h-9 rounded-lg object-cover border border-slate-700"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-semibold text-white">{post.author.name}</span>
                      {post.author.verified && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span>{post.author.role}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.timestamp}</span>
                    </div>
                  </div>
                </div>

                {/* Privacy Badge */}
                <div className="flex items-center gap-2 text-xs">
                  {post.isEncrypted && (
                    <button
                      onClick={() =>
                        setInspectedPostIds((prev) => ({
                          ...prev,
                          [post.id]: !prev[post.id],
                        }))
                      }
                      className="text-teal-400 hover:text-teal-300 font-mono text-[11px] flex items-center gap-1 bg-teal-950/60 px-2 py-0.5 rounded border border-teal-800/50 transition-colors"
                      title="Inspect client-side AES-GCM ciphertext vs plaintext"
                    >
                      <Lock className="w-3 h-3" />
                      <span>{inspectedPostIds[post.id] ? 'View Plaintext' : 'Inspect Ciphertext'}</span>
                    </button>
                  )}
                  {post.disappearingIn && (
                    <span className="text-amber-400 font-mono text-[11px] flex items-center gap-1 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-800/40">
                      <Clock className="w-3 h-3" /> {post.disappearingSecondsRemaining !== undefined ? `${post.disappearingSecondsRemaining}s remaining` : post.disappearingIn}
                    </span>
                  )}
                </div>
              </div>

              {/* Post Body Content or Ciphertext Inspector */}
              {inspectedPostIds[post.id] && post.encryptedPayload ? (
                <div className="p-3 rounded-lg bg-slate-950 border border-teal-500/40 font-mono text-[11px] space-y-1.5 my-2 text-slate-300">
                  <div className="text-xs font-semibold text-teal-400 flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5" /> Client-Side AES-GCM-256 Verified Payload
                  </div>
                  <div><strong className="text-slate-500">IV (Base64):</strong> <span className="text-slate-200">{post.encryptedPayload.iv}</span></div>
                  <div className="truncate"><strong className="text-slate-500">Ciphertext (Base64):</strong> <span className="text-indigo-300">{post.encryptedPayload.ciphertext}</span></div>
                  <div><strong className="text-slate-500">Ciphertext SHA-256:</strong> <span className="text-slate-400">{post.encryptedPayload.sha256Ciphertext}</span></div>
                </div>
              ) : (
                <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">{post.content}</p>
              )}

              {/* Google Drive Document Attachment (Google Picker Integration) */}
              {post.driveAttachment && (
                <div className="mt-3 p-3 rounded-lg bg-slate-950 border border-indigo-700/50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-indigo-950/60 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                        <span>{post.driveAttachment.name}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        Google Workspace Document · Attached via Google Picker
                      </div>
                    </div>
                  </div>
                  <a
                    href={post.driveAttachment.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs flex items-center gap-1.5 transition-colors font-medium"
                  >
                    <span>Open in Drive</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}

              {/* Media Preview if attached */}
              {post.mediaUrl && (
                <div className="mt-3 rounded-lg overflow-hidden border border-slate-800">
                  <img
                    src={post.mediaUrl}
                    alt="Artifact"
                    className="w-full max-h-72 object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}

              {/* Quadratic Poll Options if poll type */}
              {post.pollOptions && (
                <div className="mt-4 space-y-2 bg-slate-950/70 p-3 rounded-lg border border-slate-800">
                  <div className="text-xs font-semibold text-slate-300 mb-2">Quadratic Voting Results:</div>
                  {post.pollOptions.map((opt, idx) => {
                    const totalVotes = post.pollOptions!.reduce((acc, curr) => acc + curr.votes, 0);
                    const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                    return (
                      <button
                        key={idx}
                        onClick={() => onVotePoll(post.id, idx)}
                        className="w-full text-left p-2.5 rounded bg-slate-900/90 border border-slate-800 hover:border-indigo-500/50 transition-all text-xs"
                      >
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-slate-200 font-medium">{opt.label}</span>
                          <span className="text-indigo-400 font-mono tabular-nums">{opt.votes} votes ({pct}%)</span>
                        </div>
                        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-indigo-500 h-full rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Tags & Action Bar */}
              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                {/* Clean unboxed tags */}
                <div className="flex items-center gap-2 text-slate-400 text-xs">
                  {post.tags.map((t, i) => (
                    <React.Fragment key={i}>
                      {i > 0 && <span aria-hidden="true">·</span>}
                      <span>#{t}</span>
                    </React.Fragment>
                  ))}
                </div>

                <div className="flex items-center gap-4 text-slate-400">
                  <button
                    onClick={() => onLikePost(post.id)}
                    className="flex items-center gap-1.5 hover:text-indigo-400 transition-colors"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span className="font-mono tabular-nums">{post.likes}</span>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span className="font-mono tabular-nums">{post.commentsCount}</span>
                  </div>
                  <button className="hover:text-slate-200 transition-colors">
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
