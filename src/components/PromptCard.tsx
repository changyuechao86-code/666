import React, { useState, useRef } from 'react';
import { Loader2, RefreshCw, Wand2, Copy, Check, FileText, Film, Terminal, Download, Upload, XCircle } from 'lucide-react';
import { PromptItem, GeneratedPrompts } from '../types';

export interface PromptCardProps {
  item: PromptItem;
  index: number;
  tabName: keyof GeneratedPrompts;
  onGenerateImage: (tab: keyof GeneratedPrompts, index: number, prompt: string, refUrls: string[]) => void;
  getReferenceUrls: (item: PromptItem) => string[];
  onImageUpload?: (tab: keyof GeneratedPrompts, index: number, file: File) => void;
  onCancelGenerate?: (tab: keyof GeneratedPrompts, index: number) => void;
}

export const PromptCard: React.FC<PromptCardProps> = ({ item, index, tabName, onGenerateImage, getReferenceUrls, onImageUpload, onCancelGenerate }) => {
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCopy = () => {
    navigator.clipboard.writeText(item.prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerate = () => {
    let refUrls: string[] = [];
    if (tabName === 'moduleD' || tabName === 'moduleM5') {
      refUrls = getReferenceUrls(item);
      if (refUrls.length > 3) {
        alert('有分镜超过三张参考图。按设定要求超过三张不予生成，已取消操作。');
        return;
      }
    }
    onGenerateImage(tabName, index, item.prompt, refUrls);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && onImageUpload) {
      onImageUpload(tabName, index, e.target.files[0]);
    }
  };

  return (
    <div className="bg-[#1A1D23] border border-[#334155] rounded-md flex flex-col overflow-hidden">
      <div className="bg-[#1A1D23] px-3 py-2 border-b border-[#334155] flex justify-between items-center">
        <h4 className="font-semibold text-[11px] text-[#E2E8F0] uppercase tracking-wider">
          {item.name || item.shot || item.title || `项目 ${index + 1}`}
        </h4>
        <div className="flex items-center gap-2">
          {onImageUpload && (
            <>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={fileInputRef}
                onChange={handleFileUpload}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-[#10B981] hover:text-[#34D399] transition-colors p-1 bg-[#23272F] rounded border border-[#334155] flex items-center gap-1 text-[10px] uppercase font-bold"
                title="上传参考图"
              >
                <Upload className="w-3 h-3" /> 上传
              </button>
            </>
          )}
          {item.isGenerating ? (
            <button
              onClick={() => onCancelGenerate?.(tabName, index)}
              className="text-red-400 hover:text-red-300 transition-colors p-1 bg-[#23272F] rounded border border-red-900/50 flex items-center gap-1 text-[10px] uppercase font-bold"
              title="取消生图"
            >
              <XCircle className="w-3 h-3" /> 取消
            </button>
          ) : (
            <button
              onClick={handleGenerate}
              className="text-[#F59E0B] hover:text-[#FCD34D] transition-colors p-1 bg-[#23272F] rounded border border-[#334155] flex items-center gap-1 text-[10px] uppercase font-bold"
              title={item.imageUrl ? "重新生成图片" : "生成图片"}
            >
              {item.imageUrl ? <RefreshCw className="w-3 h-3" /> : <Wand2 className="w-3 h-3" />} 
              {item.imageUrl ? '重新生图' : '生图'}
            </button>
          )}
          <button
            onClick={handleCopy}
            className="text-[#94A3B8] hover:text-[#06B6D4] transition-colors p-1 bg-[#23272F] rounded border border-[#334155] flex items-center gap-1 text-[10px] uppercase font-bold"
            title="复制提示词"
          >
            {copied ? <><Check className="w-3 h-3 text-[#06B6D4]" /> 已复制</> : <><Copy className="w-3 h-3" /> 复制</>}
          </button>
        </div>
      </div>
      <div className="p-3 flex flex-col gap-2">
        {item.project_id && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-2 p-3 bg-[#23272F] rounded border border-[#334155] text-[11px]">
            <div><span className="text-[#94A3B8]">项目 (Project):</span> <span className="text-white font-bold">{item.project_id}</span></div>
            <div><span className="text-[#94A3B8]">序列 (Sequence):</span> <span className="text-white font-bold">{item.sequence_id}</span></div>
            <div><span className="text-[#94A3B8]">风格 (Style):</span> <span className="text-white font-bold">{item.style_id}</span></div>
            <div className="col-span-full"><span className="text-[#94A3B8]">角色预定 (Characters):</span> <span className="text-[#10B981] font-bold">{item.character_ids?.join(', ')}</span></div>
            <div className="col-span-full"><span className="text-[#94A3B8]">场景预定 (Scenes):</span> <span className="text-[#10B981] font-bold">{item.scene_ids?.join(', ')}</span></div>
          </div>
        )}
        {item.timeline && (
          <div className="bg-[#0D0F12] rounded border border-[#334155] p-3 mb-2">
            <div className="text-[#06B6D4] font-bold text-[11px] mb-2 uppercase tracking-wider">镜头时间轴 (SHOT TIMELINE)</div>
            <div className="space-y-1.5">
              {item.timeline.map((t, idx) => (
                 <div key={idx} className="text-[#E2E8F0] text-[11px] font-mono bg-[#1A1D23] p-2 rounded border border-[#334155]/50">
                   {t}
                 </div>
              ))}
            </div>
          </div>
        )}
        <p className="text-[12px] text-[#94A3B8] leading-relaxed">{item.description}</p>
        <div className="bg-[#0D0F12] rounded p-2 font-mono text-[11px] text-[#F59E0B] leading-relaxed break-words border border-[#334155]">
          {item.prompt}
        </div>
        {item.videoPrompt && (
          <div className="bg-[#0D0F12] rounded p-2 text-[11px] text-[#06B6D4] leading-relaxed break-words border border-[#06B6D4]/30 mt-2">
            <div className="font-bold flex items-center gap-1 mb-1">
              <Film className="w-3 h-3"/> 视频AI 生视提示词 (Action, Camera & Dialogue)
            </div>
            {item.videoPrompt}
          </div>
        )}
        {item.verification && (
          <div className="bg-[#0D0F12] rounded p-2 text-[11px] text-[#10B981] leading-relaxed break-words border border-[#10B981]/30 mt-2">
            <div className="font-bold flex items-center gap-1 mb-1">
              <Check className="w-3 h-3"/> 一致性防穿帮审核 (Cross-check Audit)
            </div>
            {item.verification}
          </div>
        )}
        {item.qcScoreSheet && (
          <div className="bg-[#1E1B4B] rounded p-3 text-[11px] text-[#A78BFA] leading-relaxed break-words border border-[#8B5CF6]/30 mt-2">
            <div className="font-bold flex items-center gap-1 mb-2 text-[#C4B5FD] uppercase tracking-wider text-[12px]">
              <FileText className="w-3 h-3"/> 首轮质检打分表 (QC Scorecard)
            </div>
            <pre className="whitespace-pre-wrap font-mono text-[10px] leading-5 bg-[#0D0F12] p-3 rounded">
              {item.qcScoreSheet}
            </pre>
          </div>
        )}
        
        {item.isGenerating && (
          <div className="mt-2 flex items-center justify-center p-4 bg-[#0D0F12] rounded border border-[#334155] border-dashed">
            <Loader2 className="w-5 h-5 animate-spin text-[#06B6D4] mr-2" />
            <span className="text-[11px] text-[#06B6D4] font-mono">正在调用 Runninghub 生图中...</span>
          </div>
        )}
        {item.genError && (
          <div className="mt-2 p-3 bg-red-900/10 border border-red-900/30 text-red-400 text-[11px] rounded font-mono break-all relative">
            <div className="font-bold flex items-center gap-1 mb-1">
              <Terminal className="w-3 h-3"/> 诊断信息 / ERROR LOG
            </div>
            <div>{item.genError}</div>
          </div>
        )}
        {item.imageUrl && (
          <div className="mt-2 relative group">
            <img src={item.imageUrl} alt="Generated" className="w-full rounded border border-[#334155]" />
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <a href={item.imageUrl} target="_blank" rel="noreferrer" className="p-2 bg-[#1A1D23]/80 hover:bg-[#06B6D4] text-white rounded backdrop-blur transition-colors flex items-center gap-1 text-[10px]">
                <Download className="w-3 h-3" /> 下载
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
