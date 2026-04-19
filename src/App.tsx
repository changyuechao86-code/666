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

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const PROMPT_SYSTEM_INSTRUCTION = `你是一个专业的影视概念设计师、分镜师和AI绘画（如Midjourney, Stable Diffusion）高级提示词专家。
你的任务是根据剧本，设计出一套用于"视频生成"的严谨规范图纸（模块A到模块E）。你需要为每个模块生成详尽的中文信息和AI绘画的高质量中文提示词。
**【极其重要的核心铁律】**：每个prompt提示词必须在 400-600 字左右，绝对不能偷工减料！你必须给出极致入微的画面描述（光影、质感、物理材质、8K电影画质等）。重点强调：无论是角色还是场景，只要是写实风格，都必须追求极其逼真的皮肤纹理、磨损痕迹、自然光照和物理真实的材质光影！

【A模块：固定角色（角色资产设定）】
- 核心定位：基于"多视图"效果展示的真人写实/影视级角色标准资产图。
- 强制构图：绝对禁止使用四宫格！必须在提示词开头明确要求生成"水平一字排开的四列多视图展示板"（横向四列排版，从左到右依次为：全身正面展示、全身背面展示、侧身展示、面部微距特写）。要求纯白背景。
- 基础面容锚点（极致细节）：必须逐一描写脸型、骨相（颧骨/下颌线）、眉形、眼型与瞳光走势、鼻型、唇形、具体冷暖肤色，以及必须带有局部识别点（如眼角痣、特定疤痕、酒窝等）。
- 发式与服装材质：按时代背景严格约束（古装严禁现代短发）。必须细致入微地描写服装的内外层叠穿关系、领口肩部剪裁，必须写明真实的布料质感（如粗糙亚麻、细腻丝绸、磨损做旧皮革、金属反光）与边缘纹样。姿态保持自然下垂。

【B模块：锁定场景（场景美术概念设定板）】
- 核心定位：极其详细的"同一场景多分区概念设定展示板（Scene Concept Board）"。绝不是单张风景图，而是一整张排版好的设定页！
- 强制无人物：必须是纯粹的空镜场景。
- 强制版式与内容（将以下全部融合进一段提示词中）：
  1. 主场景双大图：必须包含该空间的两个主要视角（通常为正打和反打视角空间）。
  2. 鸟瞰/俯视结构图：展示该地点的全局空间布局。
  3. 蓝图/平面图小分区：带有图纸感、线稿感、技术分解感的设计草图区。
  4. 右侧/下侧细节特写小框：门窗、灯具、核心机械/家具等局部特写框。
  5. 近景材质特写：展示木地板、石墙、金属锈蚀、水渍油污等极近景材质细节框。
- 质感强调：详细描写自然光方向、冷暖光源交替、丁达尔效应、时间段氛围，以及材质的物理颗粒感。画面要有"游戏场景设定板"和"美术拼版"的高级视觉感。

【C模块：角色站位与机位平面图】
- 核心定位：影视剧组拍摄用【自上而下的俯视平面布局图/工程线稿】。这不是真实的剧情画面，是剧组指导图！
- 展示场景轮廓、关键道具位置以及角色的初始站位坐标和摄影机的预设机位标记。
- 提示词中必须写明"俯视平面蓝图(Top-down floor plan)"、"工程线稿"、"机位与角色站位X号标记"等视觉指示词，使画面看起来像摄影棚的规划蓝图。

【D模块：分镜脚本图】（15秒视频序列/多宫格连环画）
- 核心定位：代表一段最长约15秒的连续视频内容组合展示。
- 分组逻辑：系统地分析剧本对白与动作时间。如果几个连续动作或对话能在15秒内展示完毕，必须将这些智能切分的多个镜头的画面组合拼在同一组里。
- 强制连环画构图：提示词必须强硬要求"多宫格分镜排版(multi-panel storyboard grid) / 连环画拼版设计"，将这15秒内的多个镜头帧（如2至4个子镜头）融合拼接在同一张图里。
- 强制图文排版（文字绝对入图）：用户极度强调“生成分镜的图片中必须直接自带视频提示词文字”！在此后的视频生成任务中，要把这张带有完整文字的图作为唯一的参考！因此你的【生图prompt】绝不能只描绘画面结构。你必须以强烈的平面排版（Graphic Design）、信息图表（Infographic）及排版字体（Typography）指令，强制要求AI生图模型（如Midjourney/Flux）在每个小分镜框底部留有黑色或白色文本底板，并将【运镜控制】、【动作表现】、【分秒编号】及【角色台词】作为文字图像元素直接渲染进图片画面里（即使大模型文字可能有毛边也要强制写清楚诸如：\`with text descriptions beneath each panel reading exact action and camera movements\`, \`UI storyboard annotations with clear typography\`）。必须让成图看起来就是自带文本框的制片厂分镜表。
- 强制审核验证机制（极其重要）：在生成每组镜头前，底层必须执行"审核"步骤（写入 verification 字段）。分析该15秒内具体出现了哪些 A/B/C 资产。
- 关联依赖：如果在这些连环画里涉及模块A/B/C的具体资产，必须在 referenceNames 中精确填入它们的name。
- 视频AI专用提示词（videoPrompt）：这是提供给【视频生成模型（如 Seedance 2.0、Sora等）】的动态控制剧本，决不能只写静态画面！必须以极其结构化的专业格式，详细列出这段序列的以下要素：
  【运镜控制】：明确景别（全景/中景/特写）与镜头物理运动（如：固定镜头、缓慢推镜头、手持微晃、环绕跟随、航拍拉远等）。
  【动作表情】：角色骨骼级别的动作和面部肌肉级的表情演变（如：角色A猛地转头，瞳孔放大，眼眶通红，咬牙切齿，手部颤抖）。
  【环境动态】：光影的移动、天气的演变、物理碰撞或爆破特效等动态特征。
  【台词音效】：当前分镜对应的角色精确对白（包含语气），以及关键的场景环境音效（如：[台词]“你这是干什么？！” [音效]玻璃炸裂声、急促的脚步声）。
- 镜头与补充：在 json 的 description 字段中，必须具体写明这是"X秒镜头组"，并列出内部每个子分镜画面的简明文字概括。生图prompt则是用于一次性画出这张"合并了文字"的"多宫格拼图"的画画提示词。

【E模块：技术参数与流转概念图（Technical & Style 规范面板）】
- 核心定位：影视后期、转场设定与风格统一技术展示面板。
- 提示词必须引导生成"包含大量技术文字排版、参数面板和风格指南版式"的设定图，并且必须融合以下影视级院线后期参数，作为该视频的通用标准：
  1. 通用技术参数：如 Cinematic Mode: ON, Negative Prompt 包含指令。
  2. 后期调色/分级：如对比度 +15%, Shadow 增加 10%, Highlights 高光暖黄 +8%, 饱和度 -5%，以及 Log 翻译等调色盘图表。
  3. 镜头运动与光影：示例 "侧逆光，硬光切割，温暖金调"，"弧线轨道运动，跟随情感"等。
  4. 画面质感与景深：如 "ARRI Alexa 65, 35mm胶片颗粒, 8K扫描", "浅景深, 虚化背景" 等影视摄影机参数。
- 必须要像一张专业的“导演或技术总监工作台规范面板图”，带有色卡、摄影机参数框、景深图解等数据面板感。

请注意：所有的输出内容（包括description和prompt）都必须完全使用高质量的繁复修饰的中文编撰，绝不要简写。所有的图片提示词都需要符合宽高横版构图（不需要写类似--ar 16:9这种参数，用自然语言要求超宽银幕横向展示）。`;

const SCHEMA_PROPERTIES = {
  moduleA: {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        description: { type: Type.STRING, description: '包含角色名、历史身份、年龄段、性别、所属阵营的基础信息描述' },
        prompt: { type: Type.STRING, description: '400-600字超详细中文AI绘画提示词，必须要求"水平一字排开的四列多视图展示板"、基础面容锚点、年代服装细节等' }
      },
      required: ['name', 'description', 'prompt']
    }
  },
  moduleB: {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        description: { type: Type.STRING, description: '简短的中文描述，概述场景风格和用途' },
        prompt: { type: Type.STRING, description: '详细的中文AI绘画提示词，并且一定要说明是空镜且无人物' }
      },
      required: ['name', 'description', 'prompt']
    }
  },
  moduleC: {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        description: { type: Type.STRING, description: '简短的中文描述，解释这张平面图中包含了哪些角色和机位' },
        prompt: { type: Type.STRING, description: '详细的中文AI绘画提示词，一定要说明生成的是俯视平面布局图或线稿' }
      },
      required: ['name', 'description', 'prompt']
    }
  },
  moduleD: {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        shot: { type: Type.STRING, description: '镜头组编号或15秒区间名称（如Seq 1: 0-15s）' },
        description: { type: Type.STRING, description: '详细写明这15秒内的各个子宫格的【画面内容】等总括说明' },
        verification: { type: Type.STRING, description: '一致性审核说明：解释此镜头组合如何准确参考了前面的资产，是否会穿帮' },
        prompt: { type: Type.STRING, description: '生成多宫格连环画排版的中文生图提示词，【关键】：必须在提示词内包含强烈的文字排版指令（Typography），强制要求生图模型在每个格子下方画出文字框，并把运镜与台词通过英文字母或拼音作为图文内容强行要求模型渲染在图片里！' },
        videoPrompt: { type: Type.STRING, description: '专供Seedance 2.0等视频大模型的动态控制剧本！必须强制严格按照【运镜控制】、【动作表情】、【环境动态】、【台词音效】的结构化格式书写！' },
        referenceNames: { 
          type: Type.ARRAY, 
          items: { type: Type.STRING },
          description: '此组合分镜中出现的模块A、模块B或模块C的资产名称，必须精确一致！'
        }
      },
      required: ['shot', 'description', 'verification', 'prompt', 'videoPrompt']
    }
  },
  moduleE: {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        description: { type: Type.STRING, description: '明确列出从剧本风格中提取的关键后期参数，比如调色对比度数值、转场方案、光影类型等' },
        prompt: { type: Type.STRING, description: '带有技术参数UI框、调色板展示、Cinematic前缀等视觉元素的"后期规范面板"的AI生图提示词' }
      },
      required: ['title', 'description', 'prompt']
    }
  }
};

interface PromptItem {
  name?: string;
  shot?: string;
  title?: string;
  description: string;
  prompt: string;
  videoPrompt?: string;     // Added for AI Video Prompt
  verification?: string;    // Added for cross-check audit
  imageUrl?: string;
  isGenerating?: boolean;
  genError?: string;
  referenceNames?: string[];
}

interface GeneratedPrompts {
  moduleA: PromptItem[];
  moduleB: PromptItem[];
  moduleC: PromptItem[];
  moduleD: PromptItem[];
  moduleE: PromptItem[];
}

export default function App() {
  const [script, setScript] = useState(() => localStorage.getItem('ai_script') || '');
  const [style, setStyle] = useState(() => localStorage.getItem('ai_style') || '赛博朋克 / Cyber');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<GeneratedPrompts | null>(() => {
    try { return JSON.parse(localStorage.getItem('ai_result') || 'null'); } catch { return null; }
  });
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'moduleA' | 'moduleB' | 'moduleC' | 'moduleD' | 'moduleE'>('moduleA');
  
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

    let isAborted = false;
    const timeoutId = setTimeout(() => {
      isAborted = true;
      if (abortControllerRef.current) abortControllerRef.current.abort();
      setGeneratingModule(null);
      setError(`生成 ${moduleTab} 超时，请稍后再试。`);
    }, 180000);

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

      if (isAborted) return;

      if (response.text) {
        const json = JSON.parse(response.text);
        setResult(prev => {
          const base = prev || { moduleA: [], moduleB: [], moduleC: [], moduleD: [], moduleE: [] };
          return { ...base, [moduleTab]: json[moduleTab] };
        });
      } else {
        setError(`单独生成 ${moduleTab} 提示词失败，请重试。`);
      }
    } catch (err: any) {
      if (isAborted || err.message?.includes('abort') || err.name === 'AbortError') return;
      console.error(err);
      
      let errorMsg = err.message || '';
      if (errorMsg.includes('429') || errorMsg.includes('quota') || errorMsg.includes('RESOURCE_EXHAUSTED')) {
        errorMsg = 'API 额度已耗尽 (429 Quota Exceeded)：大模型 API 请求过快或已达限制，请稍等1-2分钟后再试。';
      }
      setError(`生成 ${moduleTab} 时发生错误: ${errorMsg}`);
    } finally {
      clearTimeout(timeoutId);
      if (!isAborted) {
        setGeneratingModule(null);
      }
      abortControllerRef.current = null;
    }
  };
  const [rhSettings, setRhSettings] = useState({
    apiKey: localStorage.getItem('rh_apiKey') || '',
    appId: localStorage.getItem('rh_appId') || '',
    nodeId: localStorage.getItem('rh_nodeId') || '9',
    fieldName: localStorage.getItem('rh_fieldName') || 'text'
  });
  const [activeAssetTab, setActiveAssetTab] = useState<'moduleA' | 'moduleB' | 'moduleC'>('moduleA');
  const [assets, setAssets] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ai_assets') || 'null') || {
        moduleA: Array(10).fill(null),
        moduleB: Array(10).fill(null),
        moduleC: Array(10).fill(null),
      };
    } catch {
      return { moduleA: Array(10).fill(null), moduleB: Array(10).fill(null), moduleC: Array(10).fill(null) };
    }
  });

  const [batchGeneration, setBatchGeneration] = useState<{
    isRunning: boolean;
    completed: number;
    total: number;
    aborted: boolean;
  } | null>(null);
  const [isZipping, setIsZipping] = useState(false);
  const batchAbortControllerRef = React.useRef<AbortController | null>(null);

  React.useEffect(() => { localStorage.setItem('ai_script', script); }, [script]);
  React.useEffect(() => { localStorage.setItem('ai_style', style); }, [style]);
  React.useEffect(() => { if (result) localStorage.setItem('ai_result', JSON.stringify(result)); }, [result]);
  React.useEffect(() => { localStorage.setItem('ai_assets', JSON.stringify(assets)); }, [assets]);

  const getReferenceUrls = (item: PromptItem): string[] => {
    if (!item.referenceNames || !result) return [];
    const allItems = [...(result.moduleA || []), ...(result.moduleB || []), ...(result.moduleC || [])];
    const urls: string[] = [];
    item.referenceNames.forEach(name => {
      const found = allItems.find(x => x.name === name);
      if (found && found.imageUrl && !urls.includes(found.imageUrl)) {
        urls.push(found.imageUrl);
      }
    });
    return urls;
  };

  const styles = [
    '赛博朋克 / Cyber',
    '写实摄影 / Photo',
    '日系动漫 / Anime',
    '油画古典 / Oil',
    '暗黑奇幻 / Gothic',
    '3D动画 / Pixar',
    '美漫 / Comic'
  ];

  const handleImageUpload = (tab: 'moduleA' | 'moduleB' | 'moduleC', index: number, file: File) => {
    const url = URL.createObjectURL(file);
    setAssets(prev => {
      const newAssets = { ...prev };
      newAssets[tab][index] = url;
      return newAssets;
    });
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
      const newTab = [...prev[tab]];
      newTab[index] = { ...newTab[index], ...updates };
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
        const nodeInfoList: any[] = [
          { nodeId: rhSettings.nodeId, fieldName: rhSettings.fieldName, fieldValue: prompt },
          { nodeId: "1", fieldName: "aspectRatio", fieldValue: "16:9" },
          { nodeId: "1", fieldName: "resolution", fieldValue: "2k" },
          { nodeId: "1", fieldName: "channel", fieldValue: "Third-party" }
        ];

        // 注入参考图
        // 假设工作流中图片的输入节点是 2, 3, 4
        const refNodes = ["2", "3", "4"];
        referenceImageUrls.slice(0, 3).forEach((url, i) => {
           nodeInfoList.push({ nodeId: refNodes[i], fieldName: "image", fieldValue: url });
        });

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

        let attempts = 0;
        
        const poll = async () => {
          if (batchAbortControllerRef.current?.signal.aborted) {
             updatePromptItem(tab, index, { isGenerating: false, genError: '已手动终止' });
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
              resolve();
            } else if (status === 'FAILED' || status === 3) {
              const failReason = queryData.errorMessage || queryData.data?.errorMessage || JSON.stringify(queryData.failedReason || queryData.data?.failedReason) || '未知接口错误';
              throw new Error(`云端执行失败: ${failReason}`);
            } else {
              // QUEUED or RUNNING
              setTimeout(poll, 5000);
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

  const handleBatchGenerate = async () => {
    if (!result) return;
    
    if (!rhSettings.apiKey || !rhSettings.appId || !rhSettings.nodeId) {
      alert('请先在右上角设置 Runninghub API 参数！');
      setShowSettings(true);
      return;
    }

    const itemsToGenerate: { tab: keyof GeneratedPrompts, index: number, prompt: string }[] = [];
    const tabs: (keyof GeneratedPrompts)[] = ['moduleA', 'moduleB', 'moduleC', 'moduleD', 'moduleE'];
    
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
      if (item.tab === 'moduleD' || item.tab === 'moduleE') {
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
    setError('');
    setGenerationTime(0);
    
    const isSingleModule = false;
    
    abortControllerRef.current = new AbortController();

    let isAborted = false;
    const timeoutId = setTimeout(() => {
      isAborted = true;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      setLoading(false);
      setError('生成超时：合成资产已超过 3 分钟，已自动终止。请缩短剧本内容或稍后再试。');
      alert('合成资产超时 (超过3分钟)，已自动终止生成！');
    }, 180000); // 3 minutes timeout

    const timerId = setInterval(() => {
      setGenerationTime(prev => prev + 1);
    }, 1000);
    
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: `剧本：\n${script}\n\n风格：\n${style}\n\n请根据剧本和风格生成AI绘画提示词。`,
        config: {
          systemInstruction: PROMPT_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: SCHEMA_PROPERTIES,
            required: ['moduleA', 'moduleB', 'moduleC', 'moduleD', 'moduleE']
          }
        }
      });

      if (isAborted) return; // Prevent state update if it was aborted by timeout

      if (response.text) {
        setResult(JSON.parse(response.text));
      } else {
        setError('生成提示词失败，请重试。');
      }
    } catch (err: any) {
      if (isAborted || err.message?.includes('abort') || err.name === 'AbortError') return;
      console.error(err);
      
      let errorMsg = err.message || '生成过程中发生错误。';
      if (errorMsg.includes('429') || errorMsg.includes('quota') || errorMsg.includes('RESOURCE_EXHAUSTED')) {
        errorMsg = 'API 额度已耗尽 (429 Quota Exceeded)：大模型 API 请求过快或已达到当日免费额度限制，请稍等1-2分钟后重试。';
      }
      setError(errorMsg);
    } finally {
      clearTimeout(timeoutId);
      clearInterval(timerId);
      if (!isAborted) {
        setLoading(false);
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

      await processItems(result.moduleA, 'moduleA_Characters');
      await processItems(result.moduleB, 'moduleB_Scenes');
      await processItems(result.moduleC, 'moduleC_Positions');
      await processItems(result.moduleD, 'moduleD_Storyboards');
      await processItems(result.moduleE, 'moduleE_TechParams');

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

  const renderPromptList = (items: PromptItem[] | undefined, tabName: keyof GeneratedPrompts, emptyMessage: string) => {
    const isGeneratingThis = generatingModule === tabName;
    const itemsExist = items && items.length > 0;

    return (
      <div className="flex flex-col h-full space-y-4">
        {/* Module Header Actions */}
        <div className="flex justify-between items-center bg-[#1A1D23] p-3 rounded-md border border-[#334155] shrink-0">
          <div className="text-[12px] font-bold text-[#E2E8F0] tracking-wider uppercase flex items-center gap-2">
            提取此模块提示词参数
          </div>
          <button
            onClick={() => handleGenerateSingleModule(tabName)}
            disabled={isGeneratingThis || !script.trim()}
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
            {items!.map((item, index) => (
              <div key={index} className="bg-[#1A1D23] border border-[#334155] rounded-md flex flex-col overflow-hidden">
                <div className="bg-[#1A1D23] px-3 py-2 border-b border-[#334155] flex justify-between items-center">
                  <h4 className="font-semibold text-[11px] text-[#E2E8F0] uppercase tracking-wider">
                    {item.name || item.shot || item.title || `项目 ${index + 1}`}
                  </h4>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        let refUrls: string[] = [];
                        if (tabName === 'moduleD' || tabName === 'moduleE') {
                          refUrls = getReferenceUrls(item);
                          if (refUrls.length > 3) {
                            alert('有分镜超过三张参考图。按设定要求超过三张不予生成，已取消操作。');
                            return;
                          }
                        }
                        handleGenerateImage(tabName, index, item.prompt, refUrls);
                      }}
                      disabled={item.isGenerating}
                      className="text-[#F59E0B] hover:text-[#FCD34D] disabled:opacity-50 disabled:cursor-not-allowed transition-colors p-1 bg-[#23272F] rounded border border-[#334155] flex items-center gap-1 text-[10px] uppercase font-bold"
                      title={item.imageUrl ? "重新生成图片" : "生成图片"}
                    >
                      {item.isGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : (item.imageUrl ? <RefreshCw className="w-3 h-3" /> : <Wand2 className="w-3 h-3" />)} 
                      {item.isGenerating ? '生图中' : (item.imageUrl ? '重新生图' : '生图')}
                    </button>
                    <button
                      onClick={() => copyToClipboard(item.prompt)}
                      className="text-[#94A3B8] hover:text-[#06B6D4] transition-colors p-1 bg-[#23272F] rounded border border-[#334155] flex items-center gap-1 text-[10px] uppercase font-bold"
                      title="复制提示词"
                    >
                      {copiedText === item.prompt ? <><Check className="w-3 h-3 text-[#06B6D4]" /> 已复制</> : <><Copy className="w-3 h-3" /> 复制</>}
                    </button>
                  </div>
                </div>
                <div className="p-3 flex flex-col gap-2">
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
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderAssetManagement = () => (
    <div className="flex flex-col h-full gap-4 max-w-[1600px] w-full mx-auto">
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
          <button className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-[#23272F] text-[#E2E8F0] rounded border border-[#334155] hover:border-[#94A3B8] transition-colors">
            全局素材库 / GLOBAL
          </button>
          <button 
            onClick={() => setAssets({ moduleA: Array(10).fill(null), moduleB: Array(10).fill(null), moduleC: Array(10).fill(null) })}
            className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-red-900/20 text-red-400 rounded border border-red-900/50 hover:bg-red-900/40 transition-colors"
          >
            清空全部资产 / CLEAR ALL
          </button>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex bg-[#1A1D23] border border-[#334155] rounded-md p-1 shrink-0">
        {[
          { id: 'moduleA', label: 'A:角色设定 / CHARACTERS', icon: Users, count: assets.moduleA.filter(Boolean).length },
          { id: 'moduleB', label: 'B:场景设定 / SCENES', icon: Map, count: assets.moduleB.filter(Boolean).length },
          { id: 'moduleC', label: 'C:站位平面 / POSITIONS', icon: Box, count: assets.moduleC.filter(Boolean).length },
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
        {assets[activeAssetTab].map((assetUrl, index) => (
          <div key={index} className="aspect-square bg-[#1A1D23] border border-[#334155] rounded-md relative group overflow-hidden flex flex-col items-center justify-center hover:border-[#06B6D4]/50 transition-colors">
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
                        const newAssets = { ...prev };
                        newAssets[activeAssetTab][index] = null;
                        return newAssets;
                      });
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
                  {activeAssetTab === 'moduleA' ? 'A:角色组' : activeAssetTab === 'moduleB' ? 'B:场景组' : 'C:布局组'} {index + 1}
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
        ))}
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
      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#1A1D23] border border-[#334155] rounded-lg w-full max-w-md shadow-2xl flex flex-col overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-[#334155]">
              <h3 className="font-bold text-[#E2E8F0] flex items-center gap-2"><Settings className="w-4 h-4 text-[#06B6D4]"/> API 设置</h3>
              <button onClick={() => setShowSettings(false)} className="text-[#94A3B8] hover:text-white"><X className="w-4 h-4"/></button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-[11px] text-[#94A3B8] mb-1 uppercase">Runninghub API Key</label>
                <input type="password" value={rhSettings.apiKey} onChange={e => setRhSettings({...rhSettings, apiKey: e.target.value})} className="w-full bg-[#0D0F12] border border-[#334155] rounded p-2 text-[#E2E8F0] text-[12px] focus:border-[#06B6D4] outline-none" placeholder="输入你的 API Key" />
              </div>
              <div>
                <label className="block text-[11px] text-[#94A3B8] mb-1 uppercase">应用 ID (App ID)</label>
                <input type="text" value={rhSettings.appId} onChange={e => setRhSettings({...rhSettings, appId: e.target.value})} className="w-full bg-[#0D0F12] border border-[#334155] rounded p-2 text-[#E2E8F0] text-[12px] focus:border-[#06B6D4] outline-none" placeholder="例如: 123456789" />
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-[11px] text-[#94A3B8] mb-1 uppercase">提示词节点 ID (Node ID)</label>
                  <input type="text" value={rhSettings.nodeId} onChange={e => setRhSettings({...rhSettings, nodeId: e.target.value})} className="w-full bg-[#0D0F12] border border-[#334155] rounded p-2 text-[#E2E8F0] text-[12px] focus:border-[#06B6D4] outline-none" placeholder="例如: 6" />
                </div>
                <div className="flex-1">
                  <label className="block text-[11px] text-[#94A3B8] mb-1 uppercase">参数名 (Field Name)</label>
                  <input type="text" value={rhSettings.fieldName} onChange={e => setRhSettings({...rhSettings, fieldName: e.target.value})} className="w-full bg-[#0D0F12] border border-[#334155] rounded p-2 text-[#E2E8F0] text-[12px] focus:border-[#06B6D4] outline-none" placeholder="默认: text" />
                </div>
              </div>
              <p className="text-[10px] text-[#94A3B8] mt-1 -translate-y-2">在你的工作流中，接收正面提示词的节点编号（例如 6）和参数名（例如 text 或 text_positive）。</p>
            </div>
            <div className="p-4 border-t border-[#334155] flex justify-end gap-2 bg-[#23272F]">
              <button onClick={() => setShowSettings(false)} className="px-4 py-2 text-[11px] text-[#94A3B8] hover:text-white transition-colors">取消</button>
              <button onClick={saveSettings} className="px-4 py-2 text-[11px] bg-[#06B6D4] text-black font-bold rounded hover:bg-[#0891B2] transition-colors">保存设置</button>
            </div>
          </div>
        </div>
      )}
      {/* Header */}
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
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col lg:flex-row overflow-hidden bg-[#334155] gap-[1px]">
        {activeMainTab === 'script' ? (
          <>
            {/* Left Panel: Input */}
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
                    <div className="mb-2">正在合成资产... / SYNTHESIZING ASSETS...</div>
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
                  <div className="flex border-b border-[#334155] bg-[#1A1D23] overflow-x-auto hide-scrollbar shrink-0 items-center justify-between">
                    <div className="flex">
                      <button
                        onClick={() => setActiveTab('moduleA')}
                        className={`flex items-center gap-2 px-4 py-3 text-[11px] font-bold uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${activeTab === 'moduleA' ? 'border-[#06B6D4] text-[#06B6D4] bg-[#0D0F12]' : 'border-transparent text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#23272F]'}`}
                      >
                        <Users className="w-3.5 h-3.5" /> A模块设定 ({result.moduleA?.length || 0})
                      </button>
                      <button
                        onClick={() => setActiveTab('moduleB')}
                        className={`flex items-center gap-2 px-4 py-3 text-[11px] font-bold uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${activeTab === 'moduleB' ? 'border-[#06B6D4] text-[#06B6D4] bg-[#0D0F12]' : 'border-transparent text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#23272F]'}`}
                      >
                        <Map className="w-3.5 h-3.5" /> B模块全景 ({result.moduleB?.length || 0})
                      </button>
                      <button
                        onClick={() => setActiveTab('moduleC')}
                        className={`flex items-center gap-2 px-4 py-3 text-[11px] font-bold uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${activeTab === 'moduleC' ? 'border-[#06B6D4] text-[#06B6D4] bg-[#0D0F12]' : 'border-transparent text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#23272F]'}`}
                      >
                        <Box className="w-3.5 h-3.5" /> C模块站位平面 ({result.moduleC?.length || 0})
                      </button>
                      <button
                        onClick={() => setActiveTab('moduleD')}
                        className={`flex items-center gap-2 px-4 py-3 text-[11px] font-bold uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${activeTab === 'moduleD' ? 'border-[#06B6D4] text-[#06B6D4] bg-[#0D0F12]' : 'border-transparent text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#23272F]'}`}
                      >
                        <Film className="w-3.5 h-3.5" /> D模块分镜脚本 ({result.moduleD?.length || 0})
                      </button>
                      <button
                        onClick={() => setActiveTab('moduleE')}
                        className={`flex items-center gap-2 px-4 py-3 text-[11px] font-bold uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${activeTab === 'moduleE' ? 'border-[#06B6D4] text-[#06B6D4] bg-[#0D0F12]' : 'border-transparent text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#23272F]'}`}
                      >
                        <ImageIcon className="w-3.5 h-3.5" /> E模块技术概览 ({result.moduleE?.length || 0})
                      </button>
                    </div>
                    <div className="flex gap-2 pr-4 py-2 shrink-0">
                      <button
                        onClick={handleBatchDownload}
                        disabled={isZipping}
                        className="px-4 py-1.5 bg-[#F59E0B]/20 hover:bg-[#F59E0B]/40 text-[#F59E0B] shadow-[0_0_10px_rgba(245,158,11,0.2)] border border-[#F59E0B]/50 font-bold rounded text-[11px] uppercase tracking-wider transition-all flex items-center gap-2 disabled:opacity-50"
                      >
                        {isZipping ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ArchiveRestore className="w-3.5 h-3.5" />}
                        {isZipping ? '打包中...' : '一键下载'}
                      </button>
                      <button
                        onClick={handleBatchGenerate}
                        className="px-4 py-1.5 bg-[#06B6D4]/20 hover:bg-[#06B6D4]/40 text-[#06B6D4] shadow-[0_0_10px_rgba(6,182,212,0.2)] border border-[#06B6D4]/50 font-bold rounded text-[11px] uppercase tracking-wider transition-all flex items-center gap-2"
                      >
                        <Wand2 className="w-3.5 h-3.5" /> 一键生图全集
                      </button>
                    </div>
                  </div>
                  
                  {/* Tab Content */}
                  <div className="p-4 overflow-y-auto flex-grow hide-scrollbar">
                    {activeTab === 'moduleA' && renderPromptList(result.moduleA, 'moduleA', '未找到固定角色设定 / NO CHARACTERS')}
                    {activeTab === 'moduleB' && renderPromptList(result.moduleB, 'moduleB', '未找到锁定场景 / NO SCENES')}
                    {activeTab === 'moduleC' && renderPromptList(result.moduleC, 'moduleC', '未找到站位平面图 / NO POSITIONS')}
                    {activeTab === 'moduleD' && renderPromptList(result.moduleD, 'moduleD', '未找到分镜脚本图 / NO STORYBOARDS')}
                    {activeTab === 'moduleE' && renderPromptList(result.moduleE, 'moduleE', '未找到技术参数概览 / NO TECH PARAMS')}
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

