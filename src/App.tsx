/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { Loader2, Copy, Check, Terminal, Users, Map, Box, Film, Image as ImageIcon, Trash2, Upload, FileUp, Wand2, Settings, X, Download, FileText, ArchiveRestore, RefreshCw } from 'lucide-react';
import * as mammoth from 'mammoth';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { PROMPT_SYSTEM_INSTRUCTION, SCHEMA_PROPERTIES } from './constants';
import { PromptItem, GeneratedPrompts } from './types';

import { SettingsModal, RHSettings } from './components/SettingsModal';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { PromptList } from './components/PromptList';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [script, setScript] = useState(() => localStorage.getItem('ai_script') || '');
  const [style, setStyle] = useState(() => localStorage.getItem('ai_style') || '赛博朋克 / Cyber');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<GeneratedPrompts | null>(() => {
    try { return JSON.parse(localStorage.getItem('ai_result') || 'null'); } catch { return null; }
  });
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<keyof GeneratedPrompts>('moduleM1');
  
  const [activeMainTab, setActiveMainTab] = useState<'script' | 'assets'>('script');
  const [showSettings, setShowSettings] = useState(false);
  const [generationTime, setGenerationTime] = useState(0);
  const [generatingModule, setGeneratingModule] = useState<keyof GeneratedPrompts | null>(null);
  const abortControllerRef = React.useRef<AbortController | null>(null);

  const handleGenerateSingleModule = async (moduleTab: keyof GeneratedPrompts) => {
    if (!script.trim()) {
      setError('请输入剧本内容。');
      return;
    }

    setGeneratingModule(moduleTab);
    setError('');
    
    abortControllerRef.current = new AbortController();

    try {
      const generatedContext = result ? `\n\n【已有资产参考设定】\n为保证连贯性，请在生成时严格遵循以下已生成的其他模块设定：\n${JSON.stringify(result, null, 2)}` : '';

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: `剧本：\n${script}\n\n风格：\n${style}${generatedContext}\n\n请根据以上剧本、风格和已有设定参考，仅生成并返回【${moduleTab}】的提示词和数据信息，不要生成其他模块！`,
        config: {
          systemInstruction: PROMPT_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              [moduleTab]: SCHEMA_PROPERTIES[moduleTab]
            },
            required: [moduleTab]
          }
        }
      });

      if (abortControllerRef.current?.signal.aborted) return;

      if (response.text) {
        const json = JSON.parse(response.text);
        setResult(prev => {
          const base = prev || { moduleM1: [], moduleM2A: [], moduleM2B: [], moduleM3A: [], moduleM3B: [], moduleM4: [], moduleD: [], moduleM5: [] };
          return { ...base, [moduleTab]: json[moduleTab] };
        });
      } else {
        setError(`单独生成 ${moduleTab} 提示词失败，请重试。`);
      }
    } catch (err: any) {
      if (err.name === 'AbortError' || err.message?.includes('abort') || abortControllerRef.current?.signal.aborted) return;
      console.error(err);
      
      let errorMsg = err.message || '';
      if (errorMsg.includes('429') || errorMsg.includes('quota') || errorMsg.includes('RESOURCE_EXHAUSTED')) {
        errorMsg = 'API 额度已耗尽 (429 Quota Exceeded)：大模型 API 请求过快或已达限制，请稍等1-2分钟后再试。';
      }
      setError(`生成 ${moduleTab} 时发生错误: ${errorMsg}`);
    } finally {
      if (!abortControllerRef.current?.signal.aborted) {
        setGeneratingModule(null);
      }
      abortControllerRef.current = null;
    }
  };
  const [rhSettings, setRhSettings] = useState<RHSettings>({
    apiKey: localStorage.getItem('rh_apiKey') || '',
    appId: localStorage.getItem('rh_appId') || '',
    nodeId: localStorage.getItem('rh_nodeId') || '9',
    fieldName: localStorage.getItem('rh_fieldName') || 'text'
  });
  const [activeAssetTab, setActiveAssetTab] = useState<'moduleM2A' | 'moduleM2B' | 'moduleM3A' | 'moduleM3B' | 'moduleM4'>('moduleM2A');
  const [assets, setAssets] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ai_assets') || 'null') || {
        moduleM2A: Array(10).fill(null),
        moduleM2B: Array(10).fill(null),
        moduleM3A: Array(10).fill(null),
        moduleM3B: Array(10).fill(null),
        moduleM4: Array(10).fill(null),
      };
    } catch {
      return { 
        moduleM2A: Array(10).fill(null), 
        moduleM2B: Array(10).fill(null), 
        moduleM3A: Array(10).fill(null), 
        moduleM3B: Array(10).fill(null), 
        moduleM4: Array(10).fill(null) 
      };
    }
  });

  const [batchGeneration, setBatchGeneration] = useState<{
    isRunning: boolean;
    completed: number;
    total: number;
    aborted: boolean;
  } | null>(null);
  const [isZipping, setIsZipping] = useState(false);
  const [loadingPhase, setLoadingPhase] = useState<string>('');
  const batchAbortControllerRef = React.useRef<AbortController | null>(null);
  const imageGenCancelFlagsRef = React.useRef<Record<string, boolean>>({});

  const handleCancelImageGen = (tab: keyof GeneratedPrompts, index: number) => {
    imageGenCancelFlagsRef.current[`${tab}-${index}`] = true;
    updatePromptItem(tab, index, { isGenerating: false, genError: '已手动取消' });
  };

  React.useEffect(() => { localStorage.setItem('ai_script', script); }, [script]);
  React.useEffect(() => { localStorage.setItem('ai_style', style); }, [style]);
  React.useEffect(() => { if (result) localStorage.setItem('ai_result', JSON.stringify(result)); }, [result]);
  React.useEffect(() => { localStorage.setItem('ai_assets', JSON.stringify(assets)); }, [assets]);

  const getReferenceUrls = (item: PromptItem): string[] => {
    if (!item.referenceNames || !result) return [];
    const allItems = [...(result.moduleM2A || []), ...(result.moduleM2B || []), ...(result.moduleM3A || []), ...(result.moduleM3B || []), ...(result.moduleM4 || [])];
    const urls: string[] = [];
    item.referenceNames.forEach(name => {
      const found = allItems.find(x => x.name === name);
      if (found && found.imageUrl && !urls.includes(found.imageUrl)) {
        urls.push(found.imageUrl);
      }
    });
    return urls;
  };



  const handleImageUpload = (tab: keyof GeneratedPrompts, index: number, file: File) => {
    const url = URL.createObjectURL(file);
    setAssets(prev => {
      const newAssets = { ...prev } as any;
      if (!newAssets[tab] || !Array.isArray(newAssets[tab])) {
        newAssets[tab] = Array(10).fill(null);
      } else {
        newAssets[tab] = [...newAssets[tab]];
      }
      newAssets[tab][index] = url;
      return newAssets;
    });

    if (result && result[tab] && (result[tab] as any[])[index]) {
      updatePromptItem(tab, index, { imageUrl: url });
    }
  };

  const saveSettings = () => {
    localStorage.setItem('rh_apiKey', rhSettings.apiKey);
    localStorage.setItem('rh_appId', rhSettings.appId);
    localStorage.setItem('rh_nodeId', rhSettings.nodeId);
    localStorage.setItem('rh_fieldName', rhSettings.fieldName);
    setShowSettings(false);
  };

  const updatePromptItem = (tab: keyof GeneratedPrompts, index: number, updates: Partial<PromptItem>) => {
    setResult(prev => {
      if (!prev) return prev;
      const currentTabArray = prev[tab];
      if (!currentTabArray || !Array.isArray(currentTabArray)) return prev;
      const newTab = [...currentTabArray];
      if (newTab[index]) {
        newTab[index] = { ...newTab[index], ...updates };
      }
      return { ...prev, [tab]: newTab };
    });
  };

  const handleGenerateImage = (tab: keyof GeneratedPrompts, index: number, prompt: string, referenceImageUrls: string[] = []): Promise<void> => {
    return new Promise(async (resolve) => {
      if (!rhSettings.apiKey || !rhSettings.appId || !rhSettings.nodeId) {
        alert('请先在右上角设置 Runninghub API 参数！');
        setShowSettings(true);
        resolve();
        return;
      }

      updatePromptItem(tab, index, { isGenerating: true, genError: undefined, imageUrl: undefined });

      try {
        let finalPrompt = prompt;
        // 针对“主场景(moduleM3A)”默认追加 16:9 构图参数
        if (tab === 'moduleM3A' && !finalPrompt.includes('--ar')) {
          finalPrompt = `${finalPrompt} --ar 16:9`;
        }

        const nodeInfoList: any[] = [
          { nodeId: rhSettings.nodeId, fieldName: rhSettings.fieldName, fieldValue: finalPrompt }
        ];

        // 注入参考图 (最多支持3张，节点默认写死2, 3, 4)
        const refNodes = ["2", "3", "4"];
        for (let i = 0; i < Math.min(referenceImageUrls.length, 3); i++) {
           let url = referenceImageUrls[i];
           if (url.startsWith('blob:')) {
             try {
                const blobRes = await fetch(url);
                const blob = await blobRes.blob();
                url = await new Promise<string>((res, rej) => {
                  const reader = new FileReader();
                  reader.onload = () => res(reader.result as string);
                  reader.onerror = rej;
                  reader.readAsDataURL(blob);
                });
             } catch(e) { 
                console.warn('转换为 base64 失败', e); 
             }
           }
           if (url) {
             nodeInfoList.push({ nodeId: refNodes[i], fieldName: "image", fieldValue: url });
           }
        }

        // Create Task - OpenAPI V2
        const createRes = await fetch(`https://www.runninghub.cn/openapi/v2/run/ai-app/${rhSettings.appId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${rhSettings.apiKey}`
          },
          body: JSON.stringify({
            nodeInfoList,
            instanceType: "default",
            usePersonalQueue: "false"
          })
        });

        if (!createRes.ok) {
           let errData = '';
           try { errData = await createRes.text(); } catch(e){}
           throw new Error(`HTTP请求失败: ${createRes.status} - ${errData}`);
        }
        const createData = await createRes.json();
        
        // Runninghub 可能由于各种原因（无权限、账户欠费、接口变动等）在 200 OK 下返回错误结构
        const taskId = createData.taskId || createData.data?.taskId;
        if (!taskId) {
           const errorDetail = createData.errorMessage || createData.msg || createData.message || JSON.stringify(createData);
           throw new Error(`接口拒绝响应: ${errorDetail}`);
        }

        imageGenCancelFlagsRef.current[`${tab}-${index}`] = false;
        let attempts = 0;
        
        const poll = async () => {
          if (batchAbortControllerRef.current?.signal.aborted || imageGenCancelFlagsRef.current[`${tab}-${index}`]) {
             if (batchAbortControllerRef.current?.signal.aborted) {
               updatePromptItem(tab, index, { isGenerating: false, genError: '已手动终止' });
             }
             resolve();
             return;
          }

          if (attempts >= 60) {
            updatePromptItem(tab, index, { isGenerating: false, genError: '生图超时，请稍后再试' });
            resolve();
            return;
          }
          attempts++;
          
          try {
            const queryRes = await fetch('https://www.runninghub.cn/openapi/v2/query', {
              method: 'POST',
              headers: { 
                 'Content-Type': 'application/json', 
                 'Authorization': `Bearer ${rhSettings.apiKey}` 
              },
              body: JSON.stringify({ taskId })
            });
            
            if (!queryRes.ok) throw new Error(`查询失败: ${queryRes.status}`);
            const queryData = await queryRes.json();
            
            const status = queryData.status || queryData.data?.status;
            
            if (status === 'SUCCESS' || status === 2) {
              const results = queryData.results || queryData.data?.results;
              const imageUrl = results && results.length > 0 ? results[0].url : (queryData.data?.fileUrl || null);
              if (!imageUrl) throw new Error('生图成功但未找到图片地址 (results 为空)\n详细返回内容: ' + JSON.stringify(queryData));
              updatePromptItem(tab, index, { isGenerating: false, imageUrl });
              if (['moduleM2A', 'moduleM2B', 'moduleM3A', 'moduleM3B', 'moduleM4'].includes(tab)) {
                setAssets(prev => {
                  const newAssets = { ...prev } as any;
                  if (!newAssets[tab] || !Array.isArray(newAssets[tab])) {
                    newAssets[tab] = Array(10).fill(null);
                  } else {
                    newAssets[tab] = [...newAssets[tab]];
                  }
                  newAssets[tab][index] = imageUrl;
                  return newAssets;
                });
              }
              resolve();
            } else if (status === 'FAILED' || status === 3) {
              const failReason = queryData.errorMessage || queryData.data?.errorMessage || JSON.stringify(queryData.failedReason || queryData.data?.failedReason) || '未知接口错误';
              throw new Error(`云端执行失败: ${failReason}`);
            } else if (status === 'RUNNING' || status === 1 || status === 'PENDING' || status === 0) {
              setTimeout(poll, 5000);
            } else {
              throw new Error(`未知或异常的任务状态: ${status}\n详细信息: ${JSON.stringify(queryData)}`);
            }
          } catch (err: any) {
            updatePromptItem(tab, index, { isGenerating: false, genError: err.message });
            resolve();
          }
        };
        
        setTimeout(poll, 3000);

      } catch (err: any) {
        console.error(err);
        updatePromptItem(tab, index, { isGenerating: false, genError: err.message });
        resolve();
      }
    });
  };

  const handleBatchGenerate = async (specificTab?: keyof GeneratedPrompts | any) => {
    if (!result) return;
    
    if (!rhSettings.apiKey || !rhSettings.appId || !rhSettings.nodeId) {
      alert('请先在右上角设置 Runninghub API 参数！');
      setShowSettings(true);
      return;
    }

    const itemsToGenerate: { tab: keyof GeneratedPrompts, index: number, prompt: string }[] = [];
    const targetTab = typeof specificTab === 'string' ? specificTab : undefined;
    const tabs: (keyof GeneratedPrompts)[] = targetTab ? [targetTab] : ['moduleM1', 'moduleM2A', 'moduleM2B', 'moduleM3A', 'moduleM3B', 'moduleM4', 'moduleD', 'moduleM5'];
    
    for (const tab of tabs) {
      if (result[tab]) {
        result[tab].forEach((item, index) => {
          if (!item.imageUrl && !item.isGenerating) {
            itemsToGenerate.push({ tab, index, prompt: item.prompt });
          }
        });
      }
    }
    
    if (itemsToGenerate.length === 0) {
      alert('目前没有需要生成的条目（或者都在生成中/已生成完毕）。');
      return;
    }
    
    setBatchGeneration({
      isRunning: true,
      completed: 0,
      total: itemsToGenerate.length,
      aborted: false
    });
    
    batchAbortControllerRef.current = new AbortController();
    
    for (const item of itemsToGenerate) {
      if (batchAbortControllerRef.current?.signal.aborted) {
        break; 
      }
      
      let refUrls: string[] = [];
      if (item.tab === 'moduleM4' || item.tab === 'moduleD' || item.tab === 'moduleM5') {
         const promptItem = result[item.tab][item.index];
         refUrls = getReferenceUrls(promptItem);
         if (refUrls.length > 3) {
           updatePromptItem(item.tab, item.index, { isGenerating: false, genError: '存在超过三张参考图，已自动跳过生图。' });
           if (!batchAbortControllerRef.current?.signal.aborted) {
             setBatchGeneration(prev => prev ? { ...prev, completed: prev.completed + 1 } : null);
           }
           alert(`有分镜超过三张参考图，已跳过对应的生图任务（发生于 ${item.tab} 的第 ${item.index + 1} 个项目）。`);
           continue;
         }
      }

      await handleGenerateImage(item.tab, item.index, item.prompt, refUrls);
      
      if (!batchAbortControllerRef.current?.signal.aborted) {
        setBatchGeneration(prev => prev ? { ...prev, completed: prev.completed + 1 } : null);
      }
    }
    
    setBatchGeneration(prev => prev ? { ...prev, isRunning: false } : null);
    batchAbortControllerRef.current = null;
  };

  const handleAbortBatch = () => {
    if (batchAbortControllerRef.current) {
      batchAbortControllerRef.current.abort();
      setBatchGeneration(prev => prev ? { ...prev, aborted: true, isRunning: false } : null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      if (typeof text === 'string') {
        setScript(text);
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input so the same file can be uploaded again
  };

  const handleWordUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      if (result.value) {
        setScript(result.value);
      } else {
        alert('读取 Word 文件为空或不支持的文件格式。');
      }
    } catch (err) {
      console.error('Error reading Word file:', err);
      alert('读取 Word 文件失败，请确保文件格式为 .docx');
    }
    
    e.target.value = ''; // Reset input
  };

  const handleGenerate = async () => {
    if (!script.trim()) {
      setError('请输入剧本内容。');
      return;
    }

    setLoading(true);
    setLoadingPhase('准备中 / PREPARING...');
    setError('');
    setGenerationTime(0);
    setResult(null); // Clear previous results immediately
    
    abortControllerRef.current = new AbortController();

    const timerId = setInterval(() => {
      setGenerationTime(prev => prev + 1);
    }, 1000);
    
    try {
      const baseContent = `剧本：\n${script}\n\n风格：\n${style}\n\n`;
      let accumulatedResult: any = {};
      
      // Phase 1
      setLoadingPhase('提取基础资产 (1/3): 角色设定、主场景、风格板');
      const res1 = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: `${baseContent}请提取以下核心基础资产设定：角色三视图锁定(moduleM2A), 场景四向空间(moduleM3A), 以及技术风格板(moduleM5)。`,
        config: {
          systemInstruction: PROMPT_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              moduleM2A: SCHEMA_PROPERTIES.moduleM2A,
              moduleM3A: SCHEMA_PROPERTIES.moduleM3A,
              moduleM5: SCHEMA_PROPERTIES.moduleM5
            },
            required: ['moduleM2A', 'moduleM3A', 'moduleM5']
          }
        }
      });
      
      if (abortControllerRef.current?.signal.aborted) return;
      if (res1.text) {
        accumulatedResult = { ...accumulatedResult, ...JSON.parse(res1.text) };
        setResult(accumulatedResult);
      } else {
        throw new Error('阶段1生成失败');
      }

      // 提取核心上下文，抛弃冗长的 prompt 和打分表，防止上下文膨胀导致耗时过长
      const getContextSummary = (resultObj: any) => {
        return JSON.stringify(resultObj, (key, value) => {
          if (['prompt', 'videoPrompt', 'qcScoreSheet', 'verification', 'timeline'].includes(key)) {
            return undefined;
          }
          return value;
        });
      };

      // Phase 2
      setLoadingPhase('提取高级约束 (2/3): 主控图、情绪、细节、站位');
      const res2 = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: `${baseContent}基于刚刚提取的基础设定(仅展示名称与描述作为关联依据)：\n${getContextSummary(accumulatedResult)}\n\n请继续提取：全局主控故事板(moduleM1), 情绪动作(moduleM2B), 局部材质细节(moduleM3B),以及俯视站位蓝图(moduleM4)。注意：M2B和M4等人名和场景名必须与基础设定严格对应！`,
        config: {
          systemInstruction: PROMPT_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              moduleM1: SCHEMA_PROPERTIES.moduleM1,
              moduleM2B: SCHEMA_PROPERTIES.moduleM2B,
              moduleM3B: SCHEMA_PROPERTIES.moduleM3B,
              moduleM4: SCHEMA_PROPERTIES.moduleM4
            },
            required: ['moduleM1', 'moduleM2B', 'moduleM3B', 'moduleM4']
          }
        }
      });

      if (abortControllerRef.current?.signal.aborted) return;
      if (res2.text) {
        accumulatedResult = { ...accumulatedResult, ...JSON.parse(res2.text) };
        setResult(accumulatedResult);
      } else {
        throw new Error('阶段2生成失败');
      }

      // Phase 3
      setLoadingPhase('提取叙事分镜 (3/3): 连环画脚本图');
      const res3 = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: `${baseContent}基于前置设定的所有资产(仅展示资产梗概与关联项，用于连贯继承)：\n${getContextSummary(accumulatedResult)}\n\n请最后根据剧本的流程，生成完整的分镜脚本序列(moduleD)。确保在每个子镜头的 \`referenceNames\` 中，如果提到了具体角色和场景，必须与刚才前置设定的 \`name\` 完全一致！`,
        config: {
          systemInstruction: PROMPT_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              moduleD: SCHEMA_PROPERTIES.moduleD
            },
            required: ['moduleD']
          }
        }
      });

      if (abortControllerRef.current?.signal.aborted) return;
      if (res3.text) {
        accumulatedResult = { ...accumulatedResult, ...JSON.parse(res3.text) };
        setResult(accumulatedResult);
      } else {
        throw new Error('阶段3生成失败');
      }

    } catch (err: any) {
      if (err.name === 'AbortError' || err.message?.includes('abort') || abortControllerRef.current?.signal.aborted) return;
      console.error(err);
      
      let errorMsg = err.message || '生成过程中发生错误。';
      if (errorMsg.includes('429') || errorMsg.includes('quota') || errorMsg.includes('RESOURCE_EXHAUSTED')) {
        errorMsg = 'API 额度已耗尽 (429 Quota Exceeded)：大模型 API 请求过快或已达到当日免费额度限制，请稍等1-2分钟后重试。';
      }
      setError(`[${loadingPhase}] 错误: ${errorMsg}`);
    } finally {
      clearInterval(timerId);
      if (!abortControllerRef.current?.signal.aborted) {
        setLoading(false);
        setLoadingPhase('');
      }
      abortControllerRef.current = null;
    }
  };

  const handleAbortGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setLoading(false);
    setError('已手动终止合成任务。');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const handleBatchDownload = async () => {
    if (!result) return;
    setIsZipping(true);
    
    try {
      const zip = new JSZip();
      let hasFiles = false;
      
      const processItems = async (items: PromptItem[], folderName: string) => {
        if (!items || items.length === 0) return;
        const folder = zip.folder(folderName);
        if (!folder) return;
        
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          if (item.imageUrl) {
            try {
              const response = await fetch(item.imageUrl);
              const blob = await response.blob();
              // Generate safe filename from name/shot/title or default
              const safeName = (item.name || item.shot || item.title || `item_${i}`).replace(/[^a-zA-Z0-9_-]/g, '_');
              folder.file(`${safeName}.png`, blob);
              hasFiles = true;
            } catch (err) {
              console.error(`Failed to download ${item.imageUrl}`, err);
            }
          }
        }
      };

      await processItems(result.moduleM1, 'moduleM1_MasterBoard');
      await processItems(result.moduleM2A, 'moduleM2A_Characters_Lock');
      await processItems(result.moduleM2B, 'moduleM2B_Characters_Emotion');
      await processItems(result.moduleM3A, 'moduleM3A_Scenes_MultiView');
      await processItems(result.moduleM3B, 'moduleM3B_Scenes_Detail');
      await processItems(result.moduleM4, 'moduleM4_Positions');
      await processItems(result.moduleD, 'moduleD_Storyboards');
      await processItems(result.moduleM5, 'moduleM5_TechParams');

      if (!hasFiles) {
        alert('没有任何已生成的图片可以下载，请先生成图片。');
        return;
      }

      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, 'assets_bundle.zip');

    } catch (err: any) {
      console.error(err);
      alert('打包下载失败: ' + err.message);
    } finally {
      setIsZipping(false);
    }
  };

  const renderAssetManagement = () => (
    <div className="flex flex-col h-full gap-4 max-w-[1600px] w-full mx-auto relative">
      {renderBatchGenerationModal()}
      {/* Toolbar */}
      <div className="flex items-center justify-between bg-[#1A1D23] border border-[#334155] rounded-md p-3 shrink-0">
        <div className="flex items-center gap-4">
          <h2 className="text-[13px] font-bold text-[#E2E8F0] flex items-center gap-2 uppercase tracking-wider">
            <Box className="w-4 h-4 text-[#06B6D4]" />
            数字资产库 / DIGITAL ASSETS
          </h2>
          <span className="text-[11px] text-[#94A3B8] hidden sm:inline">AI 自动匹配一致性提示词 • 点击「导入剧本」可自动填充</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => handleBatchGenerate(activeAssetTab)}
            className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-[#06B6D4]/20 text-[#06B6D4] shadow-[0_0_10px_rgba(6,182,212,0.2)] rounded border border-[#06B6D4]/50 hover:bg-[#06B6D4]/40 transition-colors flex items-center gap-2"
          >
            <Wand2 className="w-3.5 h-3.5" /> 一键生成本组图像
          </button>
          <button className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-[#23272F] text-[#E2E8F0] rounded border border-[#334155] hover:border-[#94A3B8] transition-colors">
            全局素材库 / GLOBAL
          </button>
          <button 
            onClick={() => {
              setAssets({ 
                moduleM2A: Array(10).fill(null), 
                moduleM2B: Array(10).fill(null), 
                moduleM3A: Array(10).fill(null), 
                moduleM3B: Array(10).fill(null), 
                moduleM4: Array(10).fill(null) 
              });
              if (result) {
                // Also clear image urls from result to maintain sync
                const newResult = { ...result };
                ['moduleM2A', 'moduleM2B', 'moduleM3A', 'moduleM3B', 'moduleM4'].forEach(tab => {
                  if (newResult[tab as keyof GeneratedPrompts]) {
                    newResult[tab as keyof GeneratedPrompts] = newResult[tab as keyof GeneratedPrompts]!.map(item => ({ ...item, imageUrl: undefined }));
                  }
                });
                setResult(newResult);
              }
            }}
            className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-red-900/20 text-red-400 rounded border border-red-900/50 hover:bg-red-900/40 transition-colors"
          >
            清空全部资产 / CLEAR ALL
          </button>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex bg-[#1A1D23] border border-[#334155] rounded-md p-1 shrink-0">
        {[
          { id: 'moduleM2A', label: 'M2A:角色锁定 / LOCK', icon: Users, count: (assets.moduleM2A || []).filter(Boolean).length },
          { id: 'moduleM2B', label: 'M2B:角色情绪 / EMOTION', icon: Users, count: (assets.moduleM2B || []).filter(Boolean).length },
          { id: 'moduleM3A', label: 'M3A:场景主控 / SCENE', icon: Map, count: (assets.moduleM3A || []).filter(Boolean).length },
          { id: 'moduleM3B', label: 'M3B:场景细节 / SCENE DT', icon: Map, count: (assets.moduleM3B || []).filter(Boolean).length },
          { id: 'moduleM4', label: 'M4:站位图 / POSITIONS', icon: Box, count: (assets.moduleM4 || []).filter(Boolean).length },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveAssetTab(tab.id as any)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-[11px] font-bold uppercase tracking-wider rounded transition-colors ${
              activeAssetTab === tab.id ? 'bg-[#23272F] text-[#06B6D4] shadow-sm' : 'text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#23272F]/50'
            }`}
          >
            <tab.icon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{tab.label}</span>
            <span className="text-[10px] bg-[#0D0F12] px-1.5 py-0.5 rounded text-[#94A3B8] border border-[#334155]">{tab.count}</span>
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-y-auto hide-scrollbar pb-4">
        {Array.from({ length: 10 }).map((_, index) => {
          const assetUrl = assets[activeAssetTab]?.[index];
          const isWidescreen = activeAssetTab === 'moduleM3A';
          return (
          <div key={index} className={`${isWidescreen ? 'aspect-video' : 'aspect-square'} bg-[#1A1D23] border border-[#334155] rounded-md relative group overflow-hidden flex flex-col items-center justify-center hover:border-[#06B6D4]/50 transition-colors`}>
            {assetUrl ? (
              <>
                <img src={assetUrl} alt={`${activeAssetTab} ${index + 1}`} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-[#0D0F12]/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-sm">
                  <label className="p-2 bg-[#23272F] rounded text-[#E2E8F0] hover:text-[#06B6D4] hover:bg-[#334155] transition-colors cursor-pointer border border-[#334155]" title="替换 / REPLACE">
                    <Upload className="w-4 h-4" />
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleImageUpload(activeAssetTab, index, e.target.files[0]);
                        }
                      }}
                    />
                  </label>
                  <button 
                    className="p-2 bg-[#23272F] rounded text-[#E2E8F0] hover:text-red-400 hover:bg-[#334155] transition-colors border border-[#334155]" title="删除 / DELETE"
                    onClick={() => {
                      setAssets(prev => {
                        const newAssets = { ...prev } as any;
                        if (!newAssets[activeAssetTab] || !Array.isArray(newAssets[activeAssetTab])) {
                          newAssets[activeAssetTab] = Array(10).fill(null);
                        } else {
                          newAssets[activeAssetTab] = [...newAssets[activeAssetTab]];
                        }
                        newAssets[activeAssetTab][index] = null;
                        return newAssets;
                      });
                      if (result && result[activeAssetTab] && result[activeAssetTab]![index]) {
                        updatePromptItem(activeAssetTab, index, { imageUrl: undefined });
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer text-[#94A3B8] hover:text-[#06B6D4] transition-colors group">
                <div className="w-12 h-12 rounded-full bg-[#23272F] border border-[#334155] flex items-center justify-center mb-3 group-hover:scale-110 group-hover:border-[#06B6D4]/50 transition-all">
                  <Upload className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider">
                  {activeAssetTab === 'moduleM2A' ? 'M2A:角色锁定' : activeAssetTab === 'moduleM2B' ? 'M2B:角色情绪' : activeAssetTab === 'moduleM3A' ? 'M3A:场景主控' : activeAssetTab === 'moduleM3B' ? 'M3B:场景细节' : 'M4:站位图'} {index + 1}
                </span>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleImageUpload(activeAssetTab, index, e.target.files[0]);
                    }
                  }}
                />
              </label>
            )}
          </div>
          );
        })}
      </div>
    </div>
  );

  const renderBatchGenerationModal = () => {
    if (!batchGeneration?.isRunning) return null;

    return (
      <div className="absolute inset-0 bg-[#0D0F12]/80 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="bg-[#1A1D23] border border-[#334155] rounded-xl p-8 max-w-sm w-full shadow-2xl flex flex-col items-center">
          <Loader2 className="w-12 h-12 text-[#06B6D4] animate-spin mb-6" />
          <h3 className="text-white font-bold text-lg mb-2">正在进行一键生图...</h3>
          <p className="text-[#94A3B8] font-mono text-[13px] mb-6">
            已生成 {batchGeneration.completed} / 共需要 {batchGeneration.total} 张
          </p>
          
          <div className="w-full bg-[#334155] rounded-full h-2 mb-6 overflow-hidden">
             <div 
                className="bg-[#06B6D4] h-2 rounded-full transition-all duration-300" 
                style={{ width: `${(batchGeneration.completed / batchGeneration.total) * 100}%` }}
             ></div>
          </div>

          <button 
            onClick={handleAbortBatch} 
            className="w-full py-2 bg-red-900/40 text-red-400 border border-red-900/60 rounded hover:bg-red-900/60 transition-colors font-bold tracking-wider"
          >
            终止操作 / ABORT
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="h-screen w-full bg-[#0D0F12] text-[#E2E8F0] font-sans flex flex-col overflow-hidden selection:bg-[#06B6D4]/30 selection:text-white">
      <SettingsModal 
        isOpen={showSettings} 
        onClose={() => setShowSettings(false)} 
        settings={rhSettings}
        onSettingsChange={setRhSettings}
        onSave={saveSettings}
      />
      <Header 
        activeMainTab={activeMainTab}
        setActiveMainTab={setActiveMainTab}
        setShowSettings={setShowSettings}
        renderBatchGenerationModal={renderBatchGenerationModal}
      />

      {/* Main Content */}
      <main className="flex-grow flex flex-col lg:flex-row overflow-hidden bg-[#334155] gap-[1px]">
        {activeMainTab === 'script' ? (
          <>
            <Sidebar 
              script={script}
              setScript={setScript}
              style={style}
              setStyle={setStyle}
              loading={loading}
              error={error}
              handleFileUpload={handleFileUpload}
              handleWordUpload={handleWordUpload}
              handleGenerate={handleGenerate}
            />

            {/* Right Panel: Output */}
            <section className="flex-grow bg-[#0D0F12] flex flex-col overflow-hidden relative">
              {!result && !loading ? (
                <div className="absolute inset-0 flex items-center justify-center text-[#94A3B8] font-mono text-[12px] uppercase tracking-widest flex-col gap-4">
                  <Terminal className="w-8 h-8 text-[#334155]" />
                  等待输入... / WAITING FOR INPUT...
                </div>
              ) : loading ? (
                <div className="absolute inset-0 flex items-center justify-center text-[#06B6D4] font-mono text-[12px] uppercase tracking-widest flex-col gap-4 bg-[#0D0F12]/90 backdrop-blur z-10">
                  <Loader2 className="w-8 h-8 animate-spin inline-block" />
                  <div className="text-center">
                    <div className="mb-2">{loadingPhase || '正在合成资产... / SYNTHESIZING ASSETS...'}</div>
                    <div className="text-[24px] font-bold text-white mb-6">
                      {Math.floor(generationTime / 60).toString().padStart(2, '0')}:{(generationTime % 60).toString().padStart(2, '0')}
                    </div>
                    <button 
                      onClick={handleAbortGeneration}
                      className="px-6 py-2 bg-red-900/40 text-red-400 border border-red-900/60 rounded hover:bg-red-900/60 transition-colors cursor-pointer"
                    >
                      终止操作 / ABORT
                    </button>
                  </div>
                </div>
              ) : result ? (
                <>
                  {renderBatchGenerationModal()}
                  {/* Tabs Header */}
                  <div className="flex border-b border-[#334155] bg-[#1A1D23] shrink-0 items-center overflow-x-auto hide-scrollbar w-full">
                    <button
                      onClick={() => setActiveTab('moduleM1')}
                      className={`flex items-center gap-2 px-4 py-3 text-[11px] font-bold uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${activeTab === 'moduleM1' ? 'border-[#06B6D4] text-[#06B6D4] bg-[#0D0F12]' : 'border-transparent text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#23272F]'}`}
                    >
                      <FileText className="w-3.5 h-3.5" /> M1:主控图 ({result.moduleM1?.length || 0})
                    </button>
                    <button
                      onClick={() => setActiveTab('moduleM2A')}
                      className={`flex items-center gap-2 px-4 py-3 text-[11px] font-bold uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${activeTab === 'moduleM2A' ? 'border-[#06B6D4] text-[#06B6D4] bg-[#0D0F12]' : 'border-transparent text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#23272F]'}`}
                    >
                      <Users className="w-3.5 h-3.5" /> M2A:角色锁 ({result.moduleM2A?.length || 0})
                    </button>
                    <button
                      onClick={() => setActiveTab('moduleM2B')}
                      className={`flex items-center gap-2 px-4 py-3 text-[11px] font-bold uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${activeTab === 'moduleM2B' ? 'border-[#06B6D4] text-[#06B6D4] bg-[#0D0F12]' : 'border-transparent text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#23272F]'}`}
                    >
                      <Users className="w-3.5 h-3.5" /> M2B:情绪板 ({result.moduleM2B?.length || 0})
                    </button>
                    <button
                      onClick={() => setActiveTab('moduleM3A')}
                      className={`flex items-center gap-2 px-4 py-3 text-[11px] font-bold uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${activeTab === 'moduleM3A' ? 'border-[#06B6D4] text-[#06B6D4] bg-[#0D0F12]' : 'border-transparent text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#23272F]'}`}
                    >
                      <Map className="w-3.5 h-3.5" /> M3A:主场景 ({result.moduleM3A?.length || 0})
                    </button>
                    <button
                      onClick={() => setActiveTab('moduleM3B')}
                      className={`flex items-center gap-2 px-4 py-3 text-[11px] font-bold uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${activeTab === 'moduleM3B' ? 'border-[#06B6D4] text-[#06B6D4] bg-[#0D0F12]' : 'border-transparent text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#23272F]'}`}
                    >
                      <Map className="w-3.5 h-3.5" /> M3B:场景细节 ({result.moduleM3B?.length || 0})
                    </button>
                    <button
                      onClick={() => setActiveTab('moduleM4')}
                      className={`flex items-center gap-2 px-4 py-3 text-[11px] font-bold uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${activeTab === 'moduleM4' ? 'border-[#06B6D4] text-[#06B6D4] bg-[#0D0F12]' : 'border-transparent text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#23272F]'}`}
                    >
                      <Box className="w-3.5 h-3.5" /> M4:站位图 ({result.moduleM4?.length || 0})
                    </button>
                    <button
                      onClick={() => setActiveTab('moduleD')}
                      className={`flex items-center gap-2 px-4 py-3 text-[11px] font-bold uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${activeTab === 'moduleD' ? 'border-[#06B6D4] text-[#06B6D4] bg-[#0D0F12]' : 'border-transparent text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#23272F]'}`}
                    >
                      <Film className="w-3.5 h-3.5" /> D:分镜组 ({result.moduleD?.length || 0})
                    </button>
                    <button
                      onClick={() => setActiveTab('moduleM5')}
                      className={`flex items-center gap-2 px-4 py-3 text-[11px] font-bold uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${activeTab === 'moduleM5' ? 'border-[#06B6D4] text-[#06B6D4] bg-[#0D0F12]' : 'border-transparent text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#23272F]'}`}
                    >
                      <ImageIcon className="w-3.5 h-3.5" /> M5:风格板 ({result.moduleM5?.length || 0})
                    </button>
                  </div>
                  
                  {/* Tab Content */}
                  <div className="p-4 overflow-y-auto flex-grow hide-scrollbar">
                    <PromptList
                      items={result[activeTab]}
                      tabName={activeTab}
                      emptyMessage={`未找到 ${activeTab} 的设定`}
                      isGeneratingThis={generatingModule === activeTab}
                      canRegenerate={!!script.trim()}
                      onRegenerateModule={handleGenerateSingleModule}
                      onGenerateImage={handleGenerateImage}
                      getReferenceUrls={getReferenceUrls}
                      onImageUpload={
                        ['moduleM2A', 'moduleM2B', 'moduleM3A', 'moduleM3B', 'moduleM4'].includes(activeTab) 
                        ? (tab, index, file) => handleImageUpload(tab as any, index, file)
                        : undefined
                      }
                      onCancelGenerate={handleCancelImageGen}
                    />
                  </div>

                  {/* Actions Toolbar (Bottom Sticky) */}
                  <div className="flex items-center justify-between border-t border-[#334155] bg-[#1A1D23] px-4 py-3 shrink-0 shadow-[0_-4px_15px_rgba(0,0,0,0.2)] z-10 w-full overflow-x-auto hide-scrollbar">
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[12px] font-bold text-[#06B6D4] uppercase tracking-wider">批量操作操作台</span>
                    </div>
                    <div className="flex gap-2 items-center shrink-0">
                      <button
                        onClick={handleBatchDownload}
                        disabled={isZipping}
                        className="px-4 py-1.5 bg-[#F59E0B]/20 hover:bg-[#F59E0B]/40 text-[#F59E0B] shadow-[0_0_10px_rgba(245,158,11,0.2)] border border-[#F59E0B]/50 font-bold rounded text-[11px] uppercase tracking-wider transition-all flex items-center gap-2 disabled:opacity-50"
                      >
                        {isZipping ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ArchiveRestore className="w-3.5 h-3.5" />}
                        {isZipping ? '打包中...' : '一键下载'}
                      </button>
                      <button
                        onClick={() => handleBatchGenerate(activeTab)}
                        className="px-4 py-1.5 bg-[#06B6D4]/20 hover:bg-[#06B6D4]/40 text-[#06B6D4] shadow-[0_0_10px_rgba(6,182,212,0.2)] border border-[#06B6D4]/50 font-bold rounded text-[11px] uppercase tracking-wider transition-all flex items-center gap-2"
                      >
                        <Wand2 className="w-3.5 h-3.5" /> 一键生成本组图像
                      </button>
                      <button
                        onClick={() => handleBatchGenerate()}
                        className="px-4 py-1.5 bg-[#8B5CF6]/20 hover:bg-[#8B5CF6]/40 text-[#8B5CF6] shadow-[0_0_10px_rgba(139,92,246,0.2)] border border-[#8B5CF6]/50 font-bold rounded text-[11px] uppercase tracking-wider transition-all flex items-center gap-2"
                      >
                        <Wand2 className="w-3.5 h-3.5" /> 一键生图全集
                      </button>
                    </div>
                  </div>
                </>
              ) : null}
            </section>
          </>
        ) : (
          <section className="w-full bg-[#0D0F12] flex flex-col overflow-hidden p-4 lg:p-6">
            {renderAssetManagement()}
          </section>
        )}
      </main>
    </div>
  );
}

