import React, { useState, useEffect, useMemo } from 'react';
import { Sun, Moon, Menu, X, Search, FileText, Shield } from 'lucide-react';
import { getTools, searchTools, TOOL_CATEGORIES, type Tool } from './lib/toolRegistry';
import ToolCard from './components/ToolCard';
import ToolModal from './components/ToolModal';
import './App.css';

// Register tools
import './tools/merge-pdf/register';

interface ThemeProviderProps {
  children: React.ReactNode;
}

const ThemeContext = React.createContext<{
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}>({
  theme: 'light',
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const savedTheme = localStorage.getItem('everytool-theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      setTheme(savedTheme);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => {
      const newTheme = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('everytool-theme', newTheme);
      return newTheme;
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const tools = useMemo(() => getTools(), []);
  const filteredTools = useMemo(() => searchTools(searchQuery), [searchQuery]);

  const handleToolSelect = (tool: Tool) => {
    setSelectedTool(tool);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTool(null);
  };

  const handleDownload = () => {
    if (selectedTool) {
      setIsModalOpen(false);
      setSelectedTool(null);
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const sidebarBg = 'bg-card';
  const sidebarBorder = 'border-border';
  const sidebarText = 'text-foreground';
  const sidebarAccent = 'hover:bg-accent';

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      <ThemeContext.Consumer>
        {({ theme, toggleTheme }) => (
          <>
            {sidebarOpen && (
              <div
                className="fixed inset-0 z-40 bg-black/50 md:hidden"
                onClick={() => setSidebarOpen(false)}
              />
            )}

            <aside className={`fixed inset-y-0 left-0 z-50 w-64 ${sidebarBg} border-r ${sidebarBorder} transform transition-transform duration-200 ${
              sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            } md:translate-x-0`}>
              <div className="flex items-center justify-between p-4 border-b border-border">
                <h1 className="text-xl font-bold">EveryTool</h1>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="md:hidden p-2 rounded-md hover:bg-accent"
                  aria-label="Close sidebar"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="p-4">
                <div className="space-y-1">
                  {TOOL_CATEGORIES.map(category => {
                    const categoryTools = getTools().filter(tool => tool.category === category.id);
                    if (categoryTools.length === 0) return null;

                    return (
                      <div key={category.id}>
                        <div className="flex items-center gap-2 text-sm font-semibold text-foreground/70 px-2 py-1.5">
                          <category.icon className="h-4 w-4" />
                          <span>{category.name}</span>
                        </div>
                        {categoryTools.map(tool => (
                          <button
                            key={tool.id}
                            onClick={() => handleToolSelect(tool)}
                            className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-accent text-foreground mb-1"
                          >
                            {tool.name}
                          </button>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </nav>
            </aside>

            <div className="flex-1 flex flex-col md:pl-64">
              <header className="sticky top-0 z-30 bg-card/95 backdrop-blur-sm border-b border-border p-4 md:p-6 flex items-center justify-between">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="md:hidden p-2 rounded-md hover:bg-accent"
                  aria-label="Open sidebar"
                >
                  <Menu className="h-5 w-5" />
                </button>

                <div className="flex-1 max-w-2xl mx-4 md:mx-0">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Search tools..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-border rounded-lg bg-card focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                </div>

                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-md hover:bg-accent"
                  aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                >
                  {theme === 'light' ? (
                    <Moon className="h-5 w-5" />
                  ) : (
                    <Sun className="h-5 w-5" />
                  )}
                </button>
              </header>

              <main className="flex-1 overflow-y-auto p-4 md:p-6">
                <div className="max-w-6xl mx-auto">
                  <h1 className="text-3xl font-bold mb-6">
                    {searchQuery ? `Search results (${filteredTools.length})` : 'All Tools'}
                  </h1>

                  {filteredTools.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground mb-4">
                        No tools found matching your search.
                      </p>
                      <button
                        onClick={() => setSearchQuery('')}
                        className="px-4 py-2 bg-primary hover:bg-primary-700 text-white rounded-md"
                      >
                        Clear search
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredTools.map(tool => (
                        <ToolCard
                          key={tool.id}
                          tool={tool}
                          onClick={() => handleToolSelect(tool)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </main>
            </div>

            <ToolModal
              isOpen={isModalOpen}
              onClose={handleCloseModal}
              tool={selectedTool}
              onDownload={handleDownload}
            />
          </>
        )}
      </ThemeContext.Consumer>
    </div>
  );
}

export default App;
