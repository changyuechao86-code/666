import React from 'react';
import { PromptItem, GeneratedPrompts } from '../types';
import { PromptCard } from './PromptCard';
import { RefreshCw, Loader2 } from 'lucide-react';

interface PromptListProps {
  items: PromptItem[] | undefined;
  tabName: keyof GeneratedPrompts;
  emptyMessage: string;
  isGeneratingThis: boolean;
  canRegenerate: boolean;
  onRegenerateModule: (tabName: keyof GeneratedPrompts) => void;
  onGenerateImage: (tab: keyof GeneratedPrompts, index: number, prompt: string, refUrls: string[]) => void;
  getReferenceUrls: (item: PromptItem) => string[];
  onImageUpload?: (tab: keyof GeneratedPrompts, index: number, file: File) => void;
  onCancelGenerate?: (tab: keyof GeneratedPrompts, index: number) => void;
}

export function PromptList({
  items, tabName, emptyMessage, isGeneratingThis, canRegenerate,
  onRegenerateModule, onGenerateImage, getReferenceUrls, onImageUpload, onCancelGenerate
}: PromptListProps) {
  const itemsExist = items && items.length > 0;

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Module Header Actions */}
      <div className="flex justify-between items-center bg-[#1A1D23] p-3 rounded-md border border-[#334155] shrink-0">
        <div className="text-[12px] font-bold text-[#E2E8F0] tracking-wider uppercase flex items-center gap-2">
          提取此模块提示词参数
        </div>
        <button
          onClick={() => onRegenerateModule(tabName)}
          disabled={isGeneratingThis || !canRegenerate}
          className="px-3 py-1.5 bg-[#06B6D4] hover:bg-[#0891B2] text-black font-bold uppercase text-[10px] rounded transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGeneratingThis ? <Loader2 className="w-3 h-3 animate-spin"/> : <RefreshCw className="w-3 h-3"/>}
          {isGeneratingThis ? '生成中...' : '重新生成此模块提示词'}
        </button>
      </div>

      {/* Module Content */}
      {!itemsExist && !isGeneratingThis ? (
        <div className="flex-grow flex items-center justify-center text-[#94A3B8] font-mono text-[12px]">
          {emptyMessage}
        </div>
      ) : isGeneratingThis ? (
        <div className="flex-grow flex flex-col items-center justify-center text-[#06B6D4] font-mono text-[12px] gap-3">
          <Loader2 className="w-6 h-6 animate-spin" />
          正在重新提取 {tabName} 模块的设定与提示词...
        </div>
      ) : (
        <div className="space-y-3 pb-8">
          {items.map((item, index) => (
            <PromptCard
              key={index}
              item={item}
              index={index}
              tabName={tabName}
              onGenerateImage={onGenerateImage}
              getReferenceUrls={getReferenceUrls}
              onImageUpload={onImageUpload}
              onCancelGenerate={onCancelGenerate}
            />
          ))}
        </div>
      )}
    </div>
  );
}
