import React from 'react';
import { Settings, X } from 'lucide-react';

export interface RHSettings {
  apiKey: string;
  appId: string;
  nodeId: string;
  fieldName: string;
}

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: RHSettings;
  onSettingsChange: (settings: RHSettings) => void;
  onSave: () => void;
}

export function SettingsModal({ isOpen, onClose, settings, onSettingsChange, onSave }: SettingsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#1A1D23] border border-[#334155] rounded-lg w-full max-w-md shadow-2xl flex flex-col overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-[#334155]">
          <h3 className="font-bold text-[#E2E8F0] flex items-center gap-2">
            <Settings className="w-4 h-4 text-[#06B6D4]" /> API 设置
          </h3>
          <button onClick={onClose} className="text-[#94A3B8] hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 space-y-4">
          <div>
            <label className="block text-[11px] text-[#94A3B8] mb-1 uppercase">Runninghub API Key</label>
            <input 
              type="password" 
              value={settings.apiKey} 
              onChange={e => onSettingsChange({ ...settings, apiKey: e.target.value })} 
              className="w-full bg-[#0D0F12] border border-[#334155] rounded p-2 text-[#E2E8F0] text-[12px] focus:border-[#06B6D4] outline-none" 
              placeholder="输入你的 API Key" 
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#94A3B8] mb-1 uppercase">应用 ID (App ID)</label>
            <input 
              type="text" 
              value={settings.appId} 
              onChange={e => onSettingsChange({ ...settings, appId: e.target.value })} 
              className="w-full bg-[#0D0F12] border border-[#334155] rounded p-2 text-[#E2E8F0] text-[12px] focus:border-[#06B6D4] outline-none" 
              placeholder="例如: 123456789" 
            />
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block text-[11px] text-[#94A3B8] mb-1 uppercase">提示词节点 ID (Node ID)</label>
              <input 
                type="text" 
                value={settings.nodeId} 
                onChange={e => onSettingsChange({ ...settings, nodeId: e.target.value })} 
                className="w-full bg-[#0D0F12] border border-[#334155] rounded p-2 text-[#E2E8F0] text-[12px] focus:border-[#06B6D4] outline-none" 
                placeholder="例如: 6" 
              />
            </div>
            <div className="flex-1">
              <label className="block text-[11px] text-[#94A3B8] mb-1 uppercase">节点输入字段 (Field)</label>
              <input 
                type="text" 
                value={settings.fieldName} 
                onChange={e => onSettingsChange({ ...settings, fieldName: e.target.value })} 
                className="w-full bg-[#0D0F12] border border-[#334155] rounded p-2 text-[#E2E8F0] text-[12px] focus:border-[#06B6D4] outline-none" 
                placeholder="例如: text" 
              />
            </div>
          </div>
          <div className="mt-4 bg-[#0D0F12] border border-[#334155] rounded p-3">
            <p className="text-[11px] text-[#94A3B8] leading-relaxed">
              这些设置将用于在生成分镜或资产图时，直接调用您的工作流节点生成图片并替换画廊内容。请确保节点可以通过该属性接收文字提示词，并能够正确输出单张图片。
            </p>
          </div>
          <button 
            onClick={onSave}
            className="w-full py-2 bg-[#06B6D4] text-white font-bold rounded hover:bg-[#0891B2] transition-colors mt-2 text-sm"
          >
            保存并关闭
          </button>
        </div>
      </div>
    </div>
  );
}
