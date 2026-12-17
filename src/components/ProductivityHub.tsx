import React, { useState } from 'react';
import { Community, TaskItem } from '../types';
import {
  Kanban,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  Calendar,
  Layers,
  FileText,
  Target,
  PenTool,
  MoveRight,
} from 'lucide-react';

interface ProductivityHubProps {
  community: Community;
  tasks: TaskItem[];
  onAddTask: (task: Partial<TaskItem>) => void;
  onUpdateTaskStatus: (taskId: string, newStatus: TaskItem['status']) => void;
}

export const ProductivityHub: React.FC<ProductivityHubProps> = ({
  community,
  tasks,
  onAddTask,
  onUpdateTaskStatus,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'kanban' | 'roadmap' | 'whiteboard' | 'notes'>('kanban');

  // New task modal/inline form
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newAssignee, setNewAssignee] = useState('Dr. Elena Rostova');
  const [newPriority, setNewPriority] = useState<'High' | 'Medium' | 'Low'>('High');
  const [newMilestone, setNewMilestone] = useState('Sprint 42');

  // Whiteboard sticky notes state
  const [stickyNotes, setStickyNotes] = useState([
    { id: 's1', text: 'Decentralized Vector Indexing architecture verified', color: 'bg-indigo-950 border-indigo-700/60 text-indigo-200' },
    { id: 's2', text: 'All audio transcripts automatically feed into Knowledge Assistant AI', color: 'bg-emerald-950 border-emerald-700/60 text-emerald-200' },
    { id: 's3', text: 'Enforce 90-min Deep Work block tomorrow morning', color: 'bg-amber-950 border-amber-700/60 text-amber-200' },
  ]);
  const [newStickyText, setNewStickyText] = useState('');

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onAddTask({
      title: newTitle,
      description: newDescription,
      assignee: newAssignee,
      priority: newPriority,
      milestone: newMilestone,
      status: 'In Progress',
      dueDate: 'Oct 12, 2026',
    });

    setNewTitle('');
    setNewDescription('');
    setIsAddingTask(false);
  };

  const columns: { status: TaskItem['status']; title: string; count: number }[] = [
    { status: 'Backlog', title: 'Backlog', count: tasks.filter((t) => t.status === 'Backlog').length },
    { status: 'In Progress', title: 'In Progress', count: tasks.filter((t) => t.status === 'In Progress').length },
    { status: 'Peer Review', title: 'Peer Review', count: tasks.filter((t) => t.status === 'Peer Review').length },
    { status: 'Shipped', title: 'Shipped & Verified', count: tasks.filter((t) => t.status === 'Shipped').length },
  ];

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-53px)] overflow-y-auto bg-slate-950 p-6">
      <div className="max-w-7xl mx-auto w-full space-y-6">
        {/* Productivity Title & Sub-tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Kanban className="w-5 h-5 text-emerald-400" />
              Productivity Ecosystem & Goal Engine
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Asynchronous roadmaps, Kanban hygiene, deep work milestones, and collaborative notes.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-slate-800 text-xs">
            <button
              onClick={() => setActiveSubTab('kanban')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                activeSubTab === 'kanban' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Kanban Board
            </button>
            <button
              onClick={() => setActiveSubTab('roadmap')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                activeSubTab === 'roadmap' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Roadmaps & Milestones
            </button>
            <button
              onClick={() => setActiveSubTab('whiteboard')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                activeSubTab === 'whiteboard' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Strategy Whiteboard
            </button>
          </div>
        </div>

        {/* View 1: Kanban Board */}
        {activeSubTab === 'kanban' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="text-xs text-slate-400 font-mono">
                {tasks.length} Active Tasks Across {community.name}
              </div>
              <button
                onClick={() => setIsAddingTask(!isAddingTask)}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Task</span>
              </button>
            </div>

            {/* Inline Add Task Form */}
            {isAddingTask && (
              <form onSubmit={handleCreateTask} className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
                <div className="text-xs font-semibold text-white">Create New Task Deliverable</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Task Title (e.g. Implement WebAuthn Key Rotation)..."
                    className="bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                  <input
                    type="text"
                    value={newAssignee}
                    onChange={(e) => setNewAssignee(e.target.value)}
                    placeholder="Assignee Name..."
                    className="bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Task specifications and acceptance criteria..."
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
                <div className="flex justify-end gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setIsAddingTask(false)}
                    className="px-3 py-1.5 rounded text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 bg-indigo-600 text-white rounded font-medium hover:bg-indigo-500"
                  >
                    Save Task
                  </button>
                </div>
              </form>
            )}

            {/* Kanban Columns Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {columns.map((col) => {
                const columnTasks = tasks.filter((t) => t.status === col.status);
                return (
                  <div key={col.status} className="bg-slate-900/40 rounded-xl p-3 border border-slate-800 flex flex-col">
                    <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800">
                      <span className="text-xs font-semibold text-white">{col.title}</span>
                      <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                        {columnTasks.length}
                      </span>
                    </div>

                    <div className="space-y-2.5 flex-1">
                      {columnTasks.map((t) => (
                        <div
                          key={t.id}
                          className="p-3 rounded-lg bg-slate-900/90 border border-slate-800/80 hover:border-indigo-500/40 transition-all text-xs space-y-2"
                        >
                          <div className="flex justify-between items-start gap-2">
                            <span className="font-semibold text-slate-100 line-clamp-2">{t.title}</span>
                            <span
                              className={`text-[10px] font-mono shrink-0 ${
                                t.priority === 'High'
                                  ? 'text-rose-400'
                                  : t.priority === 'Medium'
                                  ? 'text-amber-400'
                                  : 'text-slate-400'
                              }`}
                            >
                              {t.priority}
                            </span>
                          </div>

                          <p className="text-slate-400 text-[11px] line-clamp-2 leading-relaxed">
                            {t.description}
                          </p>

                          <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                            <span className="truncate">{t.assignee}</span>
                            <span>{t.dueDate}</span>
                          </div>

                          {/* Quick Status Shift Selector */}
                          <div className="pt-1 flex items-center justify-between text-[10px] text-slate-500">
                            <span>Move:</span>
                            <div className="flex gap-1">
                              {col.status !== 'In Progress' && (
                                <button
                                  onClick={() => onUpdateTaskStatus(t.id, 'In Progress')}
                                  className="hover:text-indigo-300"
                                >
                                  InProg
                                </button>
                              )}
                              {col.status !== 'Peer Review' && (
                                <button
                                  onClick={() => onUpdateTaskStatus(t.id, 'Peer Review')}
                                  className="hover:text-indigo-300"
                                >
                                  Review
                                </button>
                              )}
                              {col.status !== 'Shipped' && (
                                <button
                                  onClick={() => onUpdateTaskStatus(t.id, 'Shipped')}
                                  className="hover:text-emerald-400"
                                >
                                  Shipped
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* View 2: Roadmaps & Goals */}
        {activeSubTab === 'roadmap' && (
          <div className="p-6 rounded-xl bg-slate-900/40 border border-slate-800 space-y-6">
            <h3 className="text-base font-semibold text-white">Community Strategic Roadmaps</h3>
            <div className="space-y-4">
              {community.goals.map((goal) => (
                <div key={goal.id} className="p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-200">{goal.title}</span>
                    <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-slate-400">
                      <span>Owner: {goal.owner}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-indigo-400">{goal.progress}% Completed</span>
                      <span aria-hidden="true">·</span>
                      <span>Target: {goal.targetDate}</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-indigo-500 h-full rounded-full transition-all"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* View 3: Strategy Whiteboard */}
        {activeSubTab === 'whiteboard' && (
          <div className="p-6 rounded-xl bg-slate-900/40 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <PenTool className="w-4 h-4 text-indigo-400" />
                  Collaborative Strategy Canvas
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Pin architectural ideas, research hypotheses, and anti-addiction rules.
                </p>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newStickyText}
                  onChange={(e) => setNewStickyText(e.target.value)}
                  placeholder="New sticky concept..."
                  className="bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 focus:outline-none"
                />
                <button
                  onClick={() => {
                    if (!newStickyText.trim()) return;
                    setStickyNotes((prev) => [
                      ...prev,
                      {
                        id: `s-${Date.now()}`,
                        text: newStickyText,
                        color: 'bg-indigo-950 border-indigo-700/60 text-indigo-200',
                      },
                    ]);
                    setNewStickyText('');
                  }}
                  className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs"
                >
                  Pin Note
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
              {stickyNotes.map((note) => (
                <div
                  key={note.id}
                  className={`p-4 rounded-xl border shadow-lg text-xs leading-relaxed space-y-2 ${note.color}`}
                >
                  <p>{note.text}</p>
                  <div className="text-[10px] opacity-60 font-mono text-right">Async Sticky Note</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
