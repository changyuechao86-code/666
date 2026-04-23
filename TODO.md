# 待优化与修复任务清单

## 阶段 1：代码架构与拆分 (Component Refactoring)
- [x] 提取数据结构（Schemas, Types, Constants）到独立文件。
- [x] 将臃肿的 `App.tsx` 拆分为独立组件：
  - [x] `Sidebar`: 侧边栏（剧本输入、控制等功能）
  - [x] `Header` / `ActionBar`: 按钮操作区域
  - [x] `SettingsModal`: 运行环境与API的设置弹窗
  - [x] `PromptCard` 及 `PromptList`: 单独抽离出复杂的生图状态卡片和映射列表
  - [ ] 提取各类 Hook 管理网络请求逻辑与提示词状态。(可选)

## 阶段 2：本地自动存档机制 (Result Persistence)
- [x] 使用 `localStorage` 或者 IndexedDB 为每一次大模型生图返回的巨型 `result` JSON 进行本地缓存。
- [x] 在页面初始化时尝试恢复之前的生成进度，防止手滑刷新或崩溃导致心血丢失。

## 阶段 3：“流式输出”与超大脚本防崩截断 (Streaming & Chunking)
- [x] 改写 `googleGenAI` 调用机制，将 `generateContent` 调整为支持分段的切片处理任务队列。
- [x] 对于过长的输入剧本实现 3阶递进防截断调用（一次生图按角色/主控/分镜分为独立的三次API依序调用）。

## 阶段 4：图片交互反馈升级 (UI/UX - Gallery Board)
- [x] 新增统一的生图管理“画廊”界面（Gallery Board）。
- [x] 手动或自动生成的图同步至本地画廊，并在生成 M3A/M4 及 D 分镜时传入图片URL做 Reference 引用参考。
