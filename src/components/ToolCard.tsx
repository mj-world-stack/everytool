import React from 'react';
import type { Tool } from '../lib/types';
import { getIconComponent } from '../lib/iconRegistry';

interface ToolCardProps {
  tool: Tool;
  onClick: () => void;
}

export default function ToolCard({ tool, onClick }: ToolCardProps) {
  const IconComponent = getIconComponent(tool.icon);

  return (
    <button
      onClick={onClick}
      className="w-full p-4 border border-border rounded-lg hover:shadow-md transition-shadow bg-card hover:bg-accent/5 text-left"
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 p-2 bg-primary-100 dark:bg-primary-900/20 rounded-md">
          <IconComponent className="h-6 w-6 text-primary-600 dark:text-primary-400" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground">{tool.name}</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {tool.description}
          </p>
          <div className="mt-2 flex flex-wrap gap-1">
            {tool.keywords.slice(0, 3).map(keyword => (
              <span
                key={keyword}
                className="text-xs px-2 py-0.5 bg-secondary-100 dark:bg-secondary-900/20 text-secondary-700 dark:text-secondary-300 rounded"
              >
                {keyword}
              </span>
            ))}
          </div>
        </div>
      </div>
    </button>
  );
}
