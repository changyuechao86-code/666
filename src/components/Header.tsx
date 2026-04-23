import React from 'react';
import { Settings } from 'lucide-react';

interface HeaderProps {
  activeMainTab: 'script' | 'assets';
  setActiveMainTab: (tab: 'script' | 'assets') => void;
  setShowSettings: (show: boolean) => void;
  renderBatchGenerationModal: () => React.ReactNode;
}

export function Header({ activeMainTab, setActiveMainTab, setShowSettings, renderBatchGenerationModal }: HeaderProps) {
  return (
    <header className="h-[60px] bg-[#1A1D23] border-b border-[#334155] flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-8 h-full">
        <div className="font-extrabold text-[1.2rem] tracking-tight flex items-center gap-2">
          SCRIPT<span className="text-[#06B6D4]">PROMPT</span>.AI
        </div>
        <div className="flex gap-1 h-full pt-1">
          <button 
            onClick={() => setActiveMainTab('script')}
            className={`px-4 h-full flex items-center text-[12px] font-bold uppercase tracking-wider border-b-2 transition-colors ${activeMainTab === 'script' ? 'border-[#06B6D4] text-[#06B6D4]' : 'border-transparent text-[#94A3B8] hover:text-[#E2E8F0]'}`}
          >
            创建分镜 / CREATE
          </button>
          <button 
            onClick={() => setActiveMainTab('assets')}
            className={`px-4 h-full flex items-center text-[12px] font-bold uppercase tracking-wider border-b-2 transition-colors ${activeMainTab === 'assets' ? 'border-[#06B6D4] text-[#06B6D4]' : 'border-transparent text-[#94A3B8] hover:text-[#E2E8F0]'}`}
          >
            素材管理 / ASSETS
          </button>
        </div>
      </div>
      <div className="flex gap-5 text-[12px] text-[#94A3B8] font-mono uppercase hidden md:flex items-center">
        <span>ENGINE: GEMINI-3.1-PRO</span>
        <span className="text-[#06B6D4]">STATUS: ONLINE</span>
        <button onClick={() => setShowSettings(true)} className="ml-2 p-1.5 bg-[#23272F] hover:bg-[#334155] text-[#E2E8F0] rounded border border-[#334155] transition-colors" title="API 设置">
          <Settings className="w-4 h-4" />
        </button>
      </div>
      {renderBatchGenerationModal()}
    </header>
  );
}
