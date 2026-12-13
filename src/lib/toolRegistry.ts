import type { Tool, ToolCategory } from './types';
import { FileText, Image, GraduationCap, Settings } from 'lucide-react';

export const TOOL_CATEGORIES: ToolCategory[] = [
  { id: 'pdf', name: 'PDF Tools', icon: FileText },
  { id: 'image', name: 'Image Tools', icon: Image },
  { id: 'college', name: 'College Tools', icon: GraduationCap },
  { id: 'other', name: 'Other Tools', icon: Settings },
];

let registeredTools: Tool[] = [];

export function registerTool(tool: Tool): void {
  registeredTools.push(tool);
}

export function getTools(): Tool[] {
  return [...registeredTools];
}

export function getToolsByCategory(categoryId: string): Tool[] {
  return registeredTools.filter(tool => tool.category === categoryId);
}

export function searchTools(query: string): Tool[] {
  const lowercaseQuery = query.toLowerCase();
  return registeredTools.filter(tool => {
    return (
      tool.name.toLowerCase().includes(lowercaseQuery) ||
      tool.description.toLowerCase().includes(lowercaseQuery) ||
      tool.keywords.some(k => k.toLowerCase().includes(lowercaseQuery))
    );
  });
}

export function clearRegistry(): void {
  registeredTools = [];
}
