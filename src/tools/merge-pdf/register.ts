import { registerTool } from '../../lib/toolRegistry';
import MergePdfTool from './MergePdfTool';

registerTool({
  id: 'merge-pdf',
  name: 'Merge PDF',
  description: 'Combine multiple PDF files into a single document. Drag files to reorder them.',
  category: 'pdf',
  icon: 'file-text',
  keywords: ['combine', 'join', 'concatenate', 'documents'],
  privacyLabel: 'Client-only processing - no files are uploaded or stored',
  component: MergePdfTool,
});