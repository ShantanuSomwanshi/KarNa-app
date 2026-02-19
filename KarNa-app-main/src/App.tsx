import { useEffect } from 'react';
import { useAppStore } from '@/store/appStore';
import { TitleBar } from '@/components/TitleBar';
import { Sidebar } from '@/components/Sidebar';
import { HomeDashboard } from '@/components/dashboard/HomeDashboard';
import { LibraryView } from '@/components/library/LibraryView';
import { EditorView } from '@/components/editor/EditorView';
import { GoalsView } from '@/components/goals/GoalsView';
import { CalendarView } from '@/components/calendar/CalendarView';
import { CommandPalette } from '@/components/CommandPalette';
import { cn } from '@/lib/utils';

function App() {
  const { themeMode, currentView, loadFromDisk } = useAppStore();

  // 1. Initialize Local-First Data
  // This calls the Rust 'load_data' command on startup
  useEffect(() => {
    loadFromDisk();
  }, [loadFromDisk]);

  // 2. Apply Theme Class to Document
  // Syncs the Zustand theme state with Tailwind's dark mode class
  useEffect(() => {
    if (themeMode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [themeMode]);

  // 3. View Switcher Logic
  const renderView = () => {
    switch (currentView) {
      case 'home':
        return <HomeDashboard />;
      case 'library':
        return <LibraryView />;
      case 'editor':
        return <EditorView />;
      case 'goals':
        return <GoalsView />;
      case 'calendar':
        return <CalendarView />;
      default:
        return <HomeDashboard />;
    }
  };

  return (
    <div className={cn(
      'h-screen w-screen flex flex-col overflow-hidden',
      'bg-background text-foreground',
      'transition-colors duration-300'
    )}>
      {/* Global Components (Always Mounted) */}
      <TitleBar />
      <CommandPalette />
      
      {/* Main Layout Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Navigation Sidebar */}
        <Sidebar />
        
        {/* Main Content Area */}
        <main className="flex-1 overflow-hidden bg-background relative">
          {renderView()}
        </main>
      </div>
    </div>
  );
}

export default App;