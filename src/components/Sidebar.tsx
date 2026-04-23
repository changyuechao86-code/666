import React from 'react';
import { FileUp, FileText, Loader2 } from 'lucide-react';

interface SidebarProps {
  script: string;
  setScript: (script: string) => void;
  style: string;
  setStyle: (style: string) => void;
  loading: boolean;
  error: string;
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleWordUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleGenerate: () => void;
}

const styles = [
  '赛博朋克 / Cyber',
  '写实摄影 / Photo',
  '日系动漫 / Anime',
  '油画古典 / Oil',
  '暗黑奇幻 / Gothic',
  '3D动画 / Pixar',
  '美漫 / Comic'
];

export function Sidebar({
  script,
  setScript,
  style,
  setStyle,
  loading,
  error,
  handleFileUpload,
  handleWordUpload,
  handleGenerate
}: SidebarProps) {
  return (
    <section className="w-full lg:w-[320px] xl:w-[380px] bg-[#0D0F12] flex flex-col p-4 shrink-0 overflow-y-auto">
      <div className="text-[11px] font-semibold uppercase text-[#94A3B8] mb-3 flex flex-col gap-2">
        <div>脚本内容输入 / SCRIPT INPUT</div>
        <div className="flex items-center gap-2">
          <label className="cursor-pointer flex items-center gap-1.5 text-[#06B6D4] hover:text-[#E2E8F0] bg-[#06B6D4]/10 hover:bg-[#06B6D4]/30 px-2 py-1 rounded transition-colors border border-[#06B6D4]/30">
            <FileUp className="w-3 h-3" />
            <span>导入 TXT</span>
            <input type="file" accept=".txt" className="hidden" onChange={handleFileUpload} />
          </label>
          <label className="cursor-pointer flex items-center gap-1.5 text-[#F59E0B] hover:text-[#E2E8F0] bg-[#F59E0B]/10 hover:bg-[#F59E0B]/30 px-2 py-1 rounded transition-colors border border-[#F59E0B]/30">
            <FileText className="w-3 h-3" />
            <span>导入 WORD</span>
            <input type="file" accept=".docx" className="hidden" onChange={handleWordUpload} />
          </label>
        </div>
      </div>
      
      <textarea
        value={script}
        onChange={(e) => setScript(e.target.value)}
        placeholder="在这里输入您的剧本或分镜描述..."
        className="flex-grow min-h-[200px] lg:min-h-0 bg-[#1A1D23] border border-[#334155] rounded-md p-3 text-[13px] leading-relaxed text-[#94A3B8] focus:outline-none focus:border-[#06B6D4] resize-none font-sans mb-4 hide-scrollbar"
      />
      
      <div className="text-[11px] font-semibold uppercase text-[#94A3B8] mb-3 flex justify-between items-center">
        <span>艺术风格选择 / STYLE SELECT</span>
      </div>
      
      <div className="grid grid-cols-2 gap-2 mb-4">
        {styles.map((s) => (
          <button
            key={s}
            onClick={() => setStyle(s)}
            className={`p-2 text-[11px] rounded transition-all text-center border ${
              style === s 
                ? 'border-[#06B6D4] text-[#06B6D4] bg-[#06B6D4]/10 font-bold' 
                : 'bg-[#23272F] border-[#334155] text-[#94A3B8] hover:border-[#94A3B8]'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-4 p-2 bg-red-900/20 border border-red-900/50 text-red-400 text-[11px] rounded font-mono">
          {error}
        </div>
      )}

      <button
        onClick={handleGenerate}
        disabled={loading || !script.trim()}
        className="w-full p-3 bg-[#06B6D4] text-black font-bold rounded-md uppercase text-[12px] flex items-center justify-center gap-2 hover:bg-[#0891B2] disabled:opacity-50 disabled:cursor-not-allowed mt-auto shrink-0 transition-colors"
      >
        {loading ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> 处理中 / PROCESSING...</>
        ) : (
          '生成提示词 / GENERATE'
        )}
      </button>
    </section>
  );
}
