export interface Tool {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  keywords: string[];
  privacyLabel: string;
  component: React.ComponentType<{ onResult?: (result: any) => void; onReset?: () => void }>;
}

export interface ToolCategory {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface PrivacyLevel {
  level: 'client-only' | 'no-storage';
  label: string;
  description: string;
}

export type FileType = 'pdf' | 'image' | 'text' | 'json';
