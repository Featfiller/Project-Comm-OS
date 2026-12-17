/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface WatermarkCanvasProps {
  enabled: boolean;
  principal: string;
  keyFingerprint: string;
}

export const WatermarkCanvas: React.FC<WatermarkCanvasProps> = ({
  enabled,
  principal,
  keyFingerprint,
}) => {
  if (!enabled) return null;

  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden select-none opacity-[0.035] hover:opacity-[0.06] transition-opacity"
    >
      <div className="absolute inset-0 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-24 p-8 transform -rotate-12 scale-125">
        {Array.from({ length: 16 }).map((_, i) => (
          <div key={i} className="text-slate-100 font-mono text-[10px] space-y-0.5 tracking-wider">
            <div className="font-bold">COMMUNITY OS · E2EE PROTECTED</div>
            <div className="truncate max-w-[200px]">UID: {principal}</div>
            <div className="text-[9px] text-teal-300 truncate max-w-[200px]">KEY: {keyFingerprint}</div>
            <div className="text-[8px] text-slate-400">{now} UTC</div>
          </div>
        ))}
      </div>
    </div>
  );
};
