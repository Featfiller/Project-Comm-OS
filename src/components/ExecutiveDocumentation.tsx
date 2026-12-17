import React, { useState } from 'react';
import { MASTER_DELIVERABLES } from '../data/documentationData';
import {
  FileText,
  Search,
  Copy,
  Check,
  Download,
  Terminal,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

export const ExecutiveDocumentation: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('prd');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const filteredDeliverables = MASTER_DELIVERABLES.filter(
    (d) =>
      d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.badge.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeDoc = MASTER_DELIVERABLES.find((d) => d.id === selectedId) || MASTER_DELIVERABLES[0];

  const handleCopyCode = () => {
    if (activeDoc.codeSnippet) {
      navigator.clipboard.writeText(activeDoc.codeSnippet);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  return (
    <div className="flex-1 flex h-[calc(100vh-53px)] overflow-hidden bg-slate-950">
      {/* Left Navigation: 16 Deliverables Index */}
      <div className="w-80 shrink-0 border-r border-slate-800/80 bg-slate-950/60 flex flex-col h-full overflow-y-auto">
        <div className="p-4 border-b border-slate-800/80 space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-400" />
              16 Master Specifications
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Complete architectural, economic, and security deliverables for Community OS.
            </p>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search specifications..."
              className="w-full bg-slate-900 border border-slate-800 rounded-md pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* 16 Deliverables Clean Editorial List */}
        <div className="p-2 space-y-0.5 flex-1">
          {filteredDeliverables.map((doc) => {
            const isSelected = doc.id === activeDoc.id;
            return (
              <button
                key={doc.id}
                onClick={() => setSelectedId(doc.id)}
                className={`w-full p-2.5 rounded-lg text-left transition-all ${
                  isSelected
                    ? 'bg-indigo-600/20 border border-indigo-500/50'
                    : 'hover:bg-slate-900 border border-transparent'
                }`}
              >
                <div className="flex items-start gap-2">
                  <span className="font-mono text-xs text-indigo-400 font-bold shrink-0 mt-0.5">
                    {doc.number}.
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-white truncate">{doc.title}</div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">{doc.badge}</div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Content: Active Deliverable Executive Reader */}
      <div className="flex-1 p-8 overflow-y-auto bg-slate-950 space-y-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div className="border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2 text-xs text-indigo-400 font-mono mb-1">
              <span>DELIVERABLE {activeDoc.number}</span>
              <span aria-hidden="true">·</span>
              <span>{activeDoc.badge}</span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">{activeDoc.title}</h1>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">{activeDoc.description}</p>
          </div>

          {/* Markdown Content Section */}
          {activeDoc.content && (
            <div className="prose prose-invert prose-sm max-w-none text-slate-300 leading-relaxed space-y-4">
              {activeDoc.content.split('\n\n').map((paragraph, idx) => {
                if (paragraph.startsWith('### ')) {
                  return (
                    <h3 key={idx} className="text-base font-bold text-white pt-4 border-t border-slate-800/80">
                      {paragraph.replace('### ', '')}
                    </h3>
                  );
                }
                if (paragraph.startsWith('```')) {
                  return (
                    <pre
                      key={idx}
                      className="p-4 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs text-slate-200 overflow-x-auto leading-normal"
                    >
                      {paragraph.replace(/```[a-z]*\n?/g, '')}
                    </pre>
                  );
                }
                return (
                  <p key={idx} className="text-xs leading-relaxed text-slate-300 whitespace-pre-wrap">
                    {paragraph}
                  </p>
                );
              })}
            </div>
          )}

          {/* Interactive Code Snippet (e.g. SQL DDL or JSON Schema) */}
          {activeDoc.codeSnippet && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-mono flex items-center gap-1.5 text-indigo-300">
                  <Terminal className="w-3.5 h-3.5" />
                  {activeDoc.codeLanguage?.toUpperCase() || 'CODE'} SCHEMA
                </span>
                <button
                  onClick={handleCopyCode}
                  className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 flex items-center gap-1.5 transition-colors"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Copied' : 'Copy Schema'}</span>
                </button>
              </div>

              <pre className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 font-mono text-xs text-slate-200 overflow-x-auto leading-relaxed">
                {activeDoc.codeSnippet}
              </pre>
            </div>
          )}

          {/* Table Data (e.g. RICE Matrix, Security Vectors, Accessibility Report) */}
          {activeDoc.tableData && (
            <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 overflow-x-auto space-y-2">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-300 font-semibold">
                    {activeDoc.tableData.headers.map((h, i) => (
                      <th key={i} className="pb-2 pr-4">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans text-xs">
                  {activeDoc.tableData.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-900/40">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`py-3 pr-4 ${
                            cIdx === 0
                              ? 'text-white font-medium'
                              : cIdx === row.length - 1
                              ? 'text-indigo-400 font-mono tabular-nums'
                              : 'text-slate-300'
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
