import React from 'react';
import { ArrowLeft } from 'lucide-react';
import type { Tool } from '../lib/types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  tool: Tool | null;
  onDownload: () => void;
}

export default function ToolModal({ isOpen, onClose, tool }: Props) {
  if (!isOpen || !tool) return null;
  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-background text-foreground p-6">
      <button onClick={onClose} className="flex items-center gap-2">
        <ArrowLeft className="h-5 w-5" />All tools
      </button>
      <div className="max-w-5xl mx-auto text-center">
        <h2 className="text-4xl font-bold mt-6">{tool.name}</h2>
        <p className="text-muted-foreground mt-3 mb-8">{tool.description}</p>
        {React.createElement(tool.component, { onResult: () => {}, onReset: () => {} })}
      </div>
    </div>
  );
}
