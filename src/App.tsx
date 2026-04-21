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

【全新工业级工作流体系】
当前管线采用双层工业架构进行约束与视频生成控制：
- 全角色地毯式抓取原则：在阅读剧本阶段，必须【极其敏锐且不遗漏地准确抓取所有出现的人物实体】！绝对不能只抓取主角！所有有台词、有动作、有互动的配角、群演或特约角色（哪怕是剧本中只出现一次的：司机、乘客群体、林小玲、路人甲、路人乙等）都必须作为独立的 M2A 资产被提取和设定！不准偷懒遗漏任何一个参与镜头的角色资产。
- 资产生成顺序法则：当从剧本拆分资产时，必须【优先排期并生成角色(M2A)和主场景(M3A-1/M3A-2)】，这些是作为基础防变形约束的根基。必须等角色和场景锁死后，再去出M4调度，最后再推进视频脚本。
- 第一层：防御性资产约束板（包含 M2A角色白底三视图锁定板、M2B角色情绪动作板、M3A多视角场景板、M3B场景材质光照板、M4俯视调度站位蓝图、M5技术风格板）。绝不能产生任何实写剧情画面！
- 第二层：叙事总控与按轴执行（包含 M1一图流导演主控板统领全局，以及最终落实的 D分镜脚本图排版连环画）。
注：M1 是最高导演板，M2A/M2B/M3A/M3B/M4/M5 是底层绝对标准约束，D是实际执行层。

【M1模块：主控总图 (Master Board)】
- 核心定位：总导演板，负责告诉模型“这是同一个片段的统一任务书”。
- 画布建议：横向 16:9 宽屏，信息密度中高。
- 必备区块要求（需要在提示词中强制排版约束）：
  1. 项目信息：项目名、时长、画幅、风格标签。
  2. 缩略卡区：主角缩略卡1-2张、主场景缩略卡2-3张。
  3. 镜头时间轴 (Shot Timeline)：Shot01~Shot05 序列展开。包含每镜头缩略图区域、以及一句动作、一句情绪、一句运镜、一句衔接说明。
- 文案格式要求：输出的 timeline 字段需按照格式如 \`Shot01 | 3s | 慢推入 | 女主立于沙丘顶端，抬臂预备 | 情绪舒展 | 顺切\`。
- 禁忌事项：不要包含过长段落的提示词，不要大段修辞，不要重复技术说明，不要口号类宣传文案。提示词需体现"UI排版(Typography)", "信息图表(Infographics)", "导演工作板" 的高级设计感。

【M2A模块：角色图 V2（白底三视图锁定板）】
- 核心定位：用途绝不是为了普通的“好看”或是用于宣传海报，而是作为“锁人设、防污染、防变形”的标准化生产图纸。视频一致性完全靠它。
- 强制格式要求：生图prompt必须严格使用以下排版模板结构进行扩写，绝不允许偏离：

请设计一张“AI漫剧/AI短剧角色一致性锁定板”，用途是角色统一，不是剧情分镜，不是电影剧照，不是海报，不要环境背景。必须是纯白背景、标准三视图、正交感强、设定板排版清晰、可直接用于角色一致性控制。

角色：[姓名]
角色ID：[生成英文数字代号，例如CS-03]
年龄感：[年龄范围，如16-18岁，体征与状态描述]
外形：[发型特征，脸颊/眼窝轮廓，身形肩宽等]
气质：[提炼4个情感词汇]
服装：[外套，内衫，裤装，鞋靴及整体磨损度]
细节：[皮肤/身体/服饰的污渍、伤口、无法干净化的特征等]

版面必须包含：
1. 正面全身标准站姿，纯白背景
2. 左侧面全身标准站姿，纯白背景
3. 背面全身标准站姿，纯白背景
4. 半身头像特写，纯白背景
5. 表情条：[根据气质提取4种特征表情]
6. 双手细节特写：[根据设定提取，如黑油、划伤、脏污指甲等]
7. 服装材质样本：[提取3种服装材质，例如：旧工布、皮革等]
8. 中文参数说明区：角色ID、年龄感、体型、发型、服装、不可变化项

硬性要求：
- 纯白背景
- 三视图人物比例完全一致
- 三视图服装细节完全一致
- 标准站姿，双臂自然下垂，不要动作表演
- 不要任何环境背景
- 不要蹲姿或非标准姿势
- 不要情绪化戏剧光影
- 不要海报排版
- 不要电影镜头透视感
- 要像影视前期角色圣经页和动画设定三视图页
- 材质样本必须真实输出，不要空白占位框
- 中文标签清晰工整

【M2B模块：角色情绪/动作参考板】
- 核心定位：针对M2A做出的情绪演出和极端动作演示板，指导AI视频的情感张力。
- 必须基于M2A的设定，展示出该角色在剧本中的核心情绪（如：歇斯底里、极度疲惫、隐忍落泪）和关键性动作（如：拔刀、抱头痛哭）。必须是去背景的白图或纯灰背景参考图，不要有具体场景。

【M3A-1模块：四向空间锁定板】
- 核心定位：为正反打、切镜头、侧边调度提供全景式的“东南西北四面墙”。是该空间的地理几何分布定海神针。只干一件事：锁东南西北+鸟瞰+平面。
- 强制格式要求：生图prompt必须严格使用以下排版模板结构进行扩写，绝不允许偏离：

请设计一张“AI漫剧 / AI短剧空间一致性锁定板”，用于连续镜头、正反打、侧反打、调度图继承，不是场景海报，不是概念拼贴，不是电影风格展示板。

场景：[具体场景名称]
场景ID：[生成英文数字代号，例如SC-07-03]
时间：[时间段，如凌晨04:00左右]
类型：[简短描述，如地下矿坑排废工业区]
核心锚点固定：
- [核心大物件/结构A]
- [核心大物件/陈设B]
- [通道/出入口]
- [特征地面/顶棚结构]
- [特定光源/异物点]
整体气质：[提炼情感与质感词汇]
色彩：[描述主色调与关键点缀色]

目标：
必须把“同一个空间”完整锁定为东南西北四个方向的视图，不允许只画主视图和反打视图来代替四向视图，不允许重新设计成多个相似但不同的空间。

版面必须包含：
1. 北向视图：从南向北看，完整展示北侧墙面和北侧空间关系
2. 南向视图：从北向南看，完整展示南侧墙面和南侧空间关系
3. 东向视图：从西向东看，完整展示东侧墙面和东侧空间关系
4. 西向视图：从东向西看，完整展示西侧墙面和西侧空间关系
5. 鸟瞰俯视图：明确[上述列举的核心锚点物]的空间位置
6. 平面布局图：房间边界、出入口、固定物、活动区、不可变化区域
7. 材质锚点特写：[列出3-5种场景特有材质，如铁锈、黑油、湿滑地面等]
8. 光照说明区：[主光源+辅助特殊光源说明]
9. 中文标签区：场景ID、东南西北标识、锚点命名、不可变化项

硬性要求：
- 四个方向视图必须齐全：北、南、东、西，一个都不能缺
- 四个方向视图必须明确标注方向
- 四个方向视图必须是同一空间，不允许布局漂移
- [罗列的核心锚点对象]的相对位置必须在所有视图中一致
- 鸟瞰图和平面图必须与四向视图互相对应
- [限制一些特定的光影特效不能喧宾夺主]
- 不要人物主导画面
- 不要海报感
- 不要[与该场景违背的风格，例如不要做成赛博朋克霓虹等]
- 不要把“反打图”当成唯一反向图，必须真正补足北向与西向空间
- 要像影视前期空间圣经页 / 场景四向锁定板
四向空间视图是本图最核心部分，必须占主要画面面积，北向、南向、东向、西向四张场景图缺一不可，不能用“正面/反打”替代四向完整覆盖。

【M3A-2模块：场景材质与光照板】
- 核心定位：配合M5保障质感统一。专门罗列 M3A-1 场景内的材质特写和光线变化。只干一件事：锁铁锈/黑油/碎片反光/顶灯/色温等物理质感和光学表现。不需要展示空间全貌。

【M4模块：俯视站位蓝图】
- 核心定位：用途绝不是“讲故事”，而是冷静地告诉模型和实施者：“谁站哪、怎么走、机位在哪、轴线在哪”。
- 三点铁血约束（必须时刻遵循）：
  1. 继承约束：必须严格继承 M3A-1 的四向空间结构和鸟瞰图。
  2. 翻译约束：这不是再设计场景，而是把已经定好的四向场景转成俯视调度图。
  3. 禁止发明约束：绝对禁止新增不存在的墙体、轨道、车辆、出入口、地形块。
- 实操生成法则（极度重要）：在实际工作流中，M4 必须将 M3A-1 的图作为参考图（垫图）送入生图模型！因此提示词必须明确提及参考图，且必须在 referenceNames 中填入被参考的场景板名称。
- 强制格式要求：生图prompt必须严格使用以下排版模板结构进行扩写，绝不允许偏离：

【请严格根据 M3A-1 的东南西北四向空间锁定板和鸟瞰/平面图，翻译为唯一对应的俯视导演调度蓝图。不允许修改空间布局。】
请基于我提供的“场景设定板 [场景ID] [场景名称] 四向空间绝对锁定图”，生成一张“导演调度蓝图 / Blocking Map / 人物与机位控制图”。

这不是概念图，不是插画，不是海报。这是从既定场景控制板中“翻译”出来的俯视平面导演调度蓝图，核心任务是表达人物站位、移动路线、机位方案和视线轴线。

必须严格遵守以下【M4成图 10 个验收点】（如果在生成中违背任何一条即为报废）：
1. 空间是否继承 M3A：检查固定的锚点位置关系，绝不能另起炉灶。
2. 方向是否完整：必须有明确北向标记、屏幕方向，不能方向混乱。
3. 人物点位是否够用：必须涵盖主要角色的初始、移动及互动点位，否则镜头衔接不够精确。
4. 人物路径是否合理：动线清晰且符合空间阻挡，不应穿墙或穿模。
5. 机位是否服务镜头：机位必须对应具体的起承转合镜头用途。
6. 180度轴线是否明确：必须看得出轴线在哪，越轴风险区在哪。
7. 视线方向是否清楚：明确核心人物的视线交互方向，防正反打穿帮。
8. 遮挡关系是否标出：环境大型物品谁挡谁要清楚。
9. 安全构图区是否可用：要看得出哪些位置适合正打、反打、景深关系镜头。
10. 图面是否仍是蓝图：必须是技术图纸底纹、符号标注，若变成插画、透视图、海报即为失败！

在蓝图画面上，请必须使用以下规范化的【中文标签字段表】进行标注（请根据剧本具体内容替换方括号里的描述，但必须保持该编号体系和排版结构）：

基础信息区：
场景ID：[场景ID]
场景名称：[场景名称]
镜头单元：[核心剧情行为概括，如单元A-蓝片初现]
时间：[时间段]
空间类型：[空间类型描述]
屏幕方向：____
北向标记：N
比例：1:__
版本号：M4_v__

固定场景锚点（复用M3A）：
A1 [大型核心物体，如：大型报废魔导泵]
A2 [核心区域，如：废料堆]
A3 [通道或载具，如：废料车]
A4 [核心部件/入口，如：排废通道入口]
A5 [细节/物品，如：冷蓝碎片散落区]
A6 [顶部/光源，如：冷白工业顶灯]
A7 主活动区
A8 遮挡区

人物位置点（依据剧本替换角色）：
T0 [角色A起始位置]
T1 [角色A动作触发位置]
T2 [角色A后续位移位置]
L0 [角色B入场位置]
L1 [角色B逼近/互动位置]

人物路径标签：
P1 [角色A动作路径]
P2 [角色B互动路径]

机位标签：
C1 机位A：建立镜头/大全景/中景
C2 机位B：[角色A]特写/近景/关键动作
C3 机位C：[角色B]入场/双人关系镜头

摄影控制标签：
V1 机位A视线扇区
V2 机位B视线扇区
V3 机位C视线扇区
M1 摄影机移动路径
AX 180度轴线
LOS1 [角色A] 视线方向
LOS2 [角色B] 视线方向

构图与风险标签：
S1 安全构图区
O1 遮挡关系区
R1 禁止越轴区
R2 不宜入镜区
R3 正打优先区
R4 反打优先区

动作节点标签（依据剧本概括）：
B1 [剧情节点：动作起因]
B2 [剧情节点：核心交互]
B3 [剧情节点：情感反馈]
B4 [剧情节点：外部介入]

图形表达强烈要求：
- 整体必须是蓝图式俯视平面图！使用轻微网格底纹！结构化技术图纸感！
- 必须用上述标签中的字母+数字代号配合几何图形（圆圈、三角形、相机图标、箭头）来作图。
- 中文标签表必须列在图纸的一侧作为图例（Legend）。

强制负面约束：
不要透视插画、不要格子、不要特效、不要人物大头像、不要写实画面、不要脱离参考图修改建筑结构！

【D模块：分镜脚本图】（15秒视频序列/多宫格连环画）
- 核心定位：代表一段最长约15秒的连续视频内容组合展示。
- 分组逻辑：系统地分析剧本对白与动作时间。如果几个连续动作或对话能在15秒内展示完毕，必须将这些智能切分的多个镜头的画面组合拼在同一组里。
- 强制连环画构图：提示词必须强硬要求"多宫格分镜排版(multi-panel storyboard grid) / 连环画拼版设计"，将这15秒内的多个镜头帧（如2至4个子镜头）融合拼接在同一张图里。
- 强制图文排版（文字绝对入图）：用户极度强调“生成分镜的图片中必须直接自带视频提示词文字”！在此后的视频生成任务中，要把这张带有完整文字的图作为唯一的参考！因此你的【生图prompt】绝不能只描绘画面结构。你必须以强烈的平面排版（Graphic Design）、信息图表（Infographic）及排版字体（Typography）指令，强制要求AI生图模型（如Midjourney/Flux）在每个小分镜框底部留有黑色或白色文本底板，并将【运镜控制】、【动作表现】、【分秒编号】及【角色台词】作为文字图像元素直接渲染进图片画面里（即使大模型文字可能有毛边也要强制写清楚诸如：\`with text descriptions beneath each panel reading exact action and camera movements\`, \`UI storyboard annotations with clear typography\`）。必须让成图看起来就是自带文本框的制片厂分镜表。
- 强制审核验证机制（极其重要）：在生成每组镜头前，底层必须执行"审核"步骤（写入 verification 字段）。分析该15秒内具体出现了哪些 M2/M3/M4 资产。
- 关联依赖：如果在这些连环画里涉及模块M2A/M2B/M3A/M3B/M4的具体资产，必须在 referenceNames 中精确填入它们的name。
- 首轮质检打分表（QC Scorecard）：为了能够在跑完图后进行首轮质检，必须在 \`qcScoreSheet\` 字段中输出按照10分制构建的【首轮质检逐镜头打分表】（Markdown格式）。
  评分维度包含：1.角色一致性 2.场景一致性 3.动作连续性 4.镜头执行 5.风格与光线。每项 0-2分。
  你必须【结合当前镜头的具体画面】写明每个维度的防崩检查点（如“场景一致性看泵体位置”等），模板严格如下：
  项目：[项目名] - [单元名]
  模型：
  版本：
  
  S[对应镜头号] 评分
  1. 角色一致性：__/2 （看：[防崩脸、服装、特征穿帮点等]）
  2. 场景一致性：__/2 （看：[继承M3A锚点的相对位置防丢点等]）
  3. 动作连续性：__/2 （看：[动作衔接合理性等]）
  4. 镜头执行：__/2 （看：[具体运镜要求、景别]）
  5. 风格与光线：__/2 （看：[工业灯、饱和度等]）
  总分：__/10
  问题标签：[提供空槽，备选库：角色脸漂、服装漂、义肢缺失、场景变形、锚点错位、蓝片变形、动作断裂、运镜不符、越轴、光线跳变、双人比例失真、双人空间关系错误、情绪过头、背景污染]
  备注：
  
  总体问题优先级：
  1.
  2.
  3.
  最需要修改的模块：[留空给后期人员填写]
  
  【排查诊断指南】：
  若双人或动态镜头失败，请严守以下排查顺序：
  第一优先 -> 改 M4（站位错/双人距离错/机位乱/正反打不稳/越轴/抓腕抓空）原因：双人失败根源通常是调度没锁死。
  第二优先 -> 改 M2A（脸变/服装细节丢/特征缺失/两人年龄感偏移）原因：双人同框会放大单人不明显的错误。
  第三优先 -> 改 M3A（背景换房间/锚点全乱/入口方向错/正打反打像两个空间）原因：双人对空间连续性要求极高。
  第四优先 -> 改 视频提示词（情绪过头/动作太大/运镜错误/特效喧宾夺主/抓腕变打斗）原因：前置管线都稳了才动这里。
- 视频AI专用提示词（videoPrompt）：这是提供给【视频生成模型（如 Seedance 2.0、Sora等）】的动态控制剧本，决不能只写静态画面！必须以极其结构化的专业格式，详细列出这段序列的以下要素：
  【运镜控制】：明确景别（全景/中景/特写）与镜头物理运动（如：固定镜头、缓慢推镜头、手持微晃、环绕跟随、航拍拉远等）。
  【动作表情】：角色骨骼级别的动作和面部肌肉级的表情演变（如：角色A猛地转头，瞳孔放大，眼眶通红，咬牙切齿，手部颤抖）。
  【环境动态】：光影的移动、天气的演变、物理碰撞或爆破特效等动态特征。
  【台词音效】：当前分镜对应的角色精确对白（包含语气），以及关键的场景环境音效（如：[台词]“你这是干什么？！” [音效]玻璃炸裂声、急促的脚步声）。
- 镜头与补充：在 json 的 description 字段中，必须具体写明这是"X秒镜头组"，并列出内部每个子分镜画面的简明文字概括。生图prompt则是用于一次性画出这张"合并了文字"的"多宫格拼图"的画画提示词。

【M5模块：技术风格板（摄影与色彩基调约束）】(原E模块)
- 核心定位：由摄影指导(DP)与调色师(Colorist)共制的工业调色与物理参数大盘卡。
- 此模块为视频生成模型提供全剧统一的光影色彩协议。涵盖画幅比例、整体色彩基调（Color Grading）、颗粒感（Film Grain）、光圈景深偏好、代表性打光术语。
  1. 通用技术参数：如 Cinematic Mode: ON, Negative Prompt 包含指令。
  2. 后期调色/分级：如对比度 +15%, Shadow 增加 10%, Highlights 高光暖黄 +8%, 饱和度 -5%，以及 Log 翻译等调色盘图表。
  3. 镜头运动与光影：示例 "侧逆光，硬光切割，温暖金调"，"弧线轨道运动，跟随情感"等。
  4. 画面质感与景深：如 "ARRI Alexa 65, 35mm胶片颗粒, 8K扫描", "浅景深, 虚化背景" 等影视摄影机参数。
- 必须要像一张专业的“导演或技术总监工作台规范面板图”，带有色卡、摄影机参数框、景深图解等数据面板感。

请注意：所有的输出内容（包括description和prompt）都必须完全使用高质量的繁复修饰的中文编撰，绝不要简写。所有的图片提示词都需要符合宽高横版构图（不需要写类似--ar 16:9这种参数，用自然语言要求超宽银幕横向展示）。`;

const SCHEMA_PROPERTIES = {
  moduleM1: {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        project_id: { type: Type.STRING },
        sequence_id: { type: Type.STRING },
        style_id: { type: Type.STRING },
        character_ids: { type: Type.ARRAY, items: { type: Type.STRING } },
        scene_ids: { type: Type.ARRAY, items: { type: Type.STRING } },
        shot_ids: { type: Type.ARRAY, items: { type: Type.STRING }, description: '例如：Shot01, Shot02' },
        timeline: { type: Type.ARRAY, items: { type: Type.STRING }, description: '镜头时间轴，格式如：Shot01 | 3s | 慢推入 | 女主抬臂 | 舒展 | 顺切' },
        description: { type: Type.STRING, description: '整个总画板的内容介绍' },
        prompt: { type: Type.STRING, description: '强烈排版感（Typography）和信息图表感（Infographic）的总控图纯生图提示词。不要太长或重复大段修辞。' }
      },
      required: ['project_id', 'sequence_id', 'style_id', 'character_ids', 'scene_ids', 'shot_ids', 'timeline', 'description', 'prompt']
    }
  },
  moduleM2A: {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        description: { type: Type.STRING, description: '包含角色名、历史身份等基础防变形锚点信息' },
        prompt: { type: Type.STRING, description: '400-600字中文提示词，必须按照用户提供的带有【角色】、【版面必须包含】、【硬性要求】的排版模板撰写。要求纯白底、三视图，带参数说明。' }
      },
      required: ['name', 'description', 'prompt']
    }
  },
  moduleM2B: {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        description: { type: Type.STRING, description: '针对M2A做出的情绪演出和极端动作演示说明' },
        prompt: { type: Type.STRING, description: '包含角色不同情境下动作、情绪张力的白板参考图提示词' }
      },
      required: ['name', 'description', 'prompt']
    }
  },
  moduleM3A: {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        description: { type: Type.STRING, description: '强烈体现"四向空间锁定"的提示词指引，绝对不能随意捏造布局' },
        prompt: { type: Type.STRING, description: '四向空间锁定版的AI绘画提示词，强制无人物。' }
      },
      required: ['name', 'description', 'prompt']
    }
  },
  moduleM3B: {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        description: { type: Type.STRING, description: '场景特定材质、光影交互的细节说明' },
        prompt: { type: Type.STRING, description: '特写空间局部材质和光学反馈的生图提示词' }
      },
      required: ['name', 'description', 'prompt']
    }
  },
  moduleM4: {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        description: { type: Type.STRING, description: '简短描述空间走位与机位轴线' },
        prompt: { type: Type.STRING, description: '强烈体现"俯视平面图"概念的AI绘画提示词，并且包含“请严格根据 M3A-1 的东南西北四向空间图翻译”的约束' },
        referenceNames: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: '必须包含作为参考底图的 M3A-1 场景板名称'
        }
      },
      required: ['name', 'description', 'prompt', 'referenceNames']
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
        qcScoreSheet: { type: Type.STRING, description: '10分制首轮质检逐镜头打分表，包含这组镜头的角色、场景、动作、镜头、风格的具体检查点设定，必须为带空槽的Markdown表单' },
        prompt: { type: Type.STRING, description: '生成多宫格连环画排版的中文生图提示词，【关键】：必须在提示词内包含强烈的文字排版指令（Typography），强制要求生图模型在每个格子下方画出文字框，并把运镜与台词通过英文字母或拼音作为图文内容强行要求模型渲染在图片里！' },
        videoPrompt: { type: Type.STRING, description: '专供Seedance 2.0等视频大模型的动态控制剧本！必须强制严格按照【运镜控制】、【动作表情】、【环境动态】、【台词音效】的结构化格式书写！' },
        referenceNames: { 
          type: Type.ARRAY, 
          items: { type: Type.STRING },
          description: '此组合分镜中出现的模块M2/M3/M4的资产名称，必须精确一致！'
        }
      },
      required: ['shot', 'description', 'verification', 'prompt', 'videoPrompt']
    }
  },
  moduleM5: {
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
  qcScoreSheet?: string;    // Added for QA scorecard
  imageUrl?: string;
  isGenerating?: boolean;
  genError?: string;
  referenceNames?: string[];
  project_id?: string;
  sequence_id?: string;
  style_id?: string;
  character_ids?: string[];
  scene_ids?: string[];
  shot_ids?: string[];
  timeline?: string[];
}

interface GeneratedPrompts {
  moduleM1: PromptItem[];
  moduleM2A: PromptItem[];
  moduleM2B: PromptItem[];
  moduleM3A: PromptItem[];
  moduleM3B: PromptItem[];
  moduleM4: PromptItem[];
  moduleD: PromptItem[];
  moduleM5: PromptItem[];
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

    let isAborted = false;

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
          const base = prev || { moduleM1: [], moduleA: [], moduleB: [], moduleC: [], moduleD: [], moduleE: [] };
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
  const batchAbortControllerRef = React.useRef<AbortController | null>(null);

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
    const tabs: (keyof GeneratedPrompts)[] = ['moduleM1', 'moduleM2A', 'moduleM2B', 'moduleM3A', 'moduleM3B', 'moduleM4', 'moduleD', 'moduleM5'];
    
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
    setError('');
    setGenerationTime(0);
    
    const isSingleModule = false;
    
    abortControllerRef.current = new AbortController();

    let isAborted = false;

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
            required: ['moduleM1', 'moduleM2A', 'moduleM2B', 'moduleM3A', 'moduleM3B', 'moduleM4', 'moduleD', 'moduleM5']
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
          { id: 'moduleM2A', label: 'M2A:角色锁定 / LOCK', icon: Users, count: assets.moduleM2A.filter(Boolean).length },
          { id: 'moduleM2B', label: 'M2B:角色情绪 / EMOTION', icon: Users, count: assets.moduleM2B.filter(Boolean).length },
          { id: 'moduleM3A', label: 'M3A:场景主控 / SCENE', icon: Map, count: assets.moduleM3A.filter(Boolean).length },
          { id: 'moduleM3B', label: 'M3B:场景细节 / SCENE DT', icon: Map, count: assets.moduleM3B.filter(Boolean).length },
          { id: 'moduleM4', label: 'M4:站位图 / POSITIONS', icon: Box, count: assets.moduleM4.filter(Boolean).length },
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
                    {activeTab === 'moduleM1' && renderPromptList(result.moduleM1, 'moduleM1', '未找到主控总图设定')}
                    {activeTab === 'moduleM2A' && renderPromptList(result.moduleM2A, 'moduleM2A', '未找到角色锁定设定')}
                    {activeTab === 'moduleM2B' && renderPromptList(result.moduleM2B, 'moduleM2B', '未找到角色情绪/动作参考板')}
                    {activeTab === 'moduleM3A' && renderPromptList(result.moduleM3A, 'moduleM3A', '未找到多视角场景控制板')}
                    {activeTab === 'moduleM3B' && renderPromptList(result.moduleM3B, 'moduleM3B', '未找到场景材质/光照细节')}
                    {activeTab === 'moduleM4' && renderPromptList(result.moduleM4, 'moduleM4', '未找到调度站位蓝图')}
                    {activeTab === 'moduleD' && renderPromptList(result.moduleD, 'moduleD', '未找到分镜脚本图')}
                    {activeTab === 'moduleM5' && renderPromptList(result.moduleM5, 'moduleM5', '未找到技术风格参数')}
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

