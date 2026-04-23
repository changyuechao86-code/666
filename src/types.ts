export interface PromptItem {
  name?: string;
  shot?: string;
  title?: string;
  description: string;
  prompt: string;
  videoPrompt?: string;
  verification?: string;
  qcScoreSheet?: string;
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

export interface GeneratedPrompts {
  moduleM1: PromptItem[];
  moduleM2A: PromptItem[];
  moduleM2B: PromptItem[];
  moduleM3A: PromptItem[];
  moduleM3B: PromptItem[];
  moduleM4: PromptItem[];
  moduleD: PromptItem[];
  moduleM5: PromptItem[];
}
