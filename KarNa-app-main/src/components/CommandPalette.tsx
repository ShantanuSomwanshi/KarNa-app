import { useEffect, useState } from 'react'; // Removed useMemo
import { useAppStore } from '@/store/appStore';
import type { ViewType, Document } from '@/store/appStore';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import { 
  FileText, 
  Plus, 
  Target, 
  Moon, 
  Sun, 
  Search, 
  LayoutDashboard 
} from 'lucide-react';

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const { 
    documents, 
    setCurrentView, 
    setCurrentDocument, 
    addDocument, 
    toggleTheme,
    themeMode 
  } = useAppStore();

  // Keyboard shortcut listener
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const runCommand = (command: () => void) => {
    setOpen(false);
    command();
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Type a command or search notes..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        
        <CommandGroup heading="Actions">
          <CommandItem onSelect={() => runCommand(() => {
            addDocument('New Canvas', '');
            setCurrentView('editor' as ViewType);
          })}>
            <Plus className="mr-2 h-4 w-4" />
            <span>New Document</span>
          </CommandItem>
          
          <CommandItem onSelect={() => runCommand(() => setCurrentView('goals' as ViewType))}>
            <Target className="mr-2 h-4 w-4" />
            <span>Add New Goal</span>
          </CommandItem>
          
          <CommandItem onSelect={() => runCommand(() => toggleTheme())}>
            {themeMode === 'light' ? <Moon className="mr-2 h-4 w-4" /> : <Sun className="mr-2 h-4 w-4" />}
            <span>Toggle Theme</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Recent Documents">
          {documents.slice(0, 5).map((doc: Document) => (
            <CommandItem 
              key={doc.id} 
              onSelect={() => runCommand(() => {
                setCurrentDocument(doc);
                setCurrentView('editor' as ViewType);
              })}
            >
              <FileText className="mr-2 h-4 w-4" />
              <span>{doc.title}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Navigation">
          <CommandItem onSelect={() => runCommand(() => setCurrentView('home' as ViewType))}>
            <Search className="mr-2 h-4 w-4" />
            <span>Go to Dashboard</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => setCurrentView('library' as ViewType))}>
            <LayoutDashboard className="mr-2 h-4 w-4" />
            <span>Browse Library</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}