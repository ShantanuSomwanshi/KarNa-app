import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Color from '@tiptap/extension-color';
import { TextStyle } from '@tiptap/extension-text-style';
import { useAppStore } from '@/store/appStore';
import type { EditorPaper } from '@/store/appStore';
import { Button } from '@/components/ui/button';
import {
  Bold,
  Italic,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Trash2,
  ChevronLeft,
  Palette,
  Moon,
  Sun,
  Monitor,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

const PASTEL_COLORS = [
  { name: 'Rose', value: '#E8B4B8' },
  { name: 'Sky', value: '#B8D4E8' },
  { name: 'Mint', value: '#B8E8D4' },
  { name: 'Sand', value: '#E8D4B8' },
  { name: 'Lavender', value: '#D4B8E8' },
];

const PAPER_THEMES: { id: EditorPaper; label: string; icon: typeof Sun }[] = [
  { id: 'white', label: 'White', icon: Sun },
  { id: 'sepia', label: 'Sepia', icon: Palette },
  { id: 'cool-grey', label: 'Cool Grey', icon: Monitor },
  { id: 'oled', label: 'OLED', icon: Moon },
];

const SLASH_COMMANDS = [
  { label: 'Heading 1', icon: Heading1, command: 'heading', level: 1 },
  { label: 'Heading 2', icon: Heading2, command: 'heading', level: 2 },
  { label: 'Bullet List', icon: List, command: 'bulletList' },
  { label: 'Numbered List', icon: ListOrdered, command: 'orderedList' },
];

export function EditorView() {
  const { 
    currentDocument, 
    updateDocument, 
    deleteDocument, 
    setCurrentView,
    setCurrentDocument,
    editorPaper,
    setEditorPaper
  } = useAppStore();
  
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const [slashQuery, setSlashQuery] = useState('');
  const [selectedCommandIndex, setSelectedCommandIndex] = useState(0);
  const slashMenuRef = useRef<HTMLDivElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      TextStyle,
      Color,
      Placeholder.configure({
        placeholder: 'Start writing... Type / for commands',
      }),
    ],
    content: currentDocument?.content || '',
    onUpdate: ({ editor }) => {
      if (currentDocument) {
        updateDocument(currentDocument.id, {
          content: editor.getHTML(),
          title: editor.getText().split('\n')[0].slice(0, 50) || 'Untitled',
        });
      }
    },
  }, [currentDocument?.id]);

  const filteredCommands = useMemo(() => 
    SLASH_COMMANDS.filter((cmd) =>
      cmd.label.toLowerCase().includes(slashQuery.toLowerCase())
    ), [slashQuery]
  );

  const executeCommand = useCallback((command: typeof SLASH_COMMANDS[0]) => {
    if (!editor) return;
    
    const { selection } = editor.state;
    const { $from } = selection;
    const from = $from.pos - slashQuery.length - 1;
    editor.chain().focus().deleteRange({ from, to: $from.pos }).run();
    
    if (command.command === 'heading') {
      editor.chain().focus().toggleHeading({ level: command.level as 1 | 2 }).run();
    } else if (command.command === 'bulletList') {
      editor.chain().focus().toggleBulletList().run();
    } else if (command.command === 'orderedList') {
      editor.chain().focus().toggleOrderedList().run();
    }
    
    setShowSlashMenu(false);
  }, [editor, slashQuery]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!showSlashMenu) return;
      if (event.key === 'Escape') setShowSlashMenu(false);
      else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setSelectedCommandIndex((prev) => Math.min(prev + 1, filteredCommands.length - 1));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setSelectedCommandIndex((prev) => Math.max(prev - 1, 0));
      } else if (event.key === 'Enter') {
        event.preventDefault();
        if (filteredCommands[selectedCommandIndex]) executeCommand(filteredCommands[selectedCommandIndex]);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showSlashMenu, selectedCommandIndex, filteredCommands, executeCommand]);

  useEffect(() => {
    if (!editor) return;
    const handleTextInput = () => {
      const { selection } = editor.state;
      const { $from } = selection;
      const textBefore = $from.parent.textContent.slice(0, $from.parentOffset);
      const slashMatch = textBefore.match(/\/(\w*)$/);
      if (slashMatch) {
        setShowSlashMenu(true);
        setSlashQuery(slashMatch[1]);
        setSelectedCommandIndex(0);
      } else {
        setShowSlashMenu(false);
      }
    };
    editor.on('update', handleTextInput);
    return () => { editor.off('update', handleTextInput); };
  }, [editor]);

  const getPaperClass = () => {
    switch (editorPaper) {
      case 'sepia': return 'bg-[#f4ecd8] text-[#433422]';
      case 'cool-grey': return 'bg-[#2c2e33] text-[#dcdcdc]';
      case 'oled': return 'bg-black text-white';
      default: return 'bg-white text-black';
    }
  };

  if (!currentDocument) {
    return (
      <div className="h-full flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-muted-foreground mb-4 font-medium">Choose a canvas to start your deep work.</p>
          <Button variant="outline" onClick={() => setCurrentView('library')}>Go to Library</Button>
        </div>
      </div>
    );
  }

  // Determine current text color for the preview circle
  const currentColor = editor?.getAttributes('textStyle').color || 'currentColor';

  return (
    <div className="h-full flex flex-col transition-colors duration-500">
      <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card shadow-sm">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => { setCurrentDocument(null); setCurrentView('library'); }}>
            <ChevronLeft className="w-4 h-4 mr-2" />
            Library
          </Button>
          <div className="h-4 w-px bg-border" />
          <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground truncate max-w-[200px]">
            {currentDocument.title}
          </span>
        </div>
        
        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-8 text-[10px] uppercase font-bold tracking-wider">
                <Palette className="w-3 h-3 mr-2" />
                Paper: {editorPaper}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              {PAPER_THEMES.map((theme) => (
                <DropdownMenuItem key={theme.id} onClick={() => setEditorPaper(theme.id)} className="text-xs">
                  <theme.icon className="w-3 h-3 mr-2" />
                  {theme.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          
          <Button 
            variant="ghost" 
            size="icon" 
            title="Delete Document" 
            aria-label="Delete Document"
            className="h-8 w-8 text-muted-foreground hover:text-destructive transition-colors"
            onClick={() => { deleteDocument(currentDocument.id); setCurrentDocument(null); setCurrentView('library'); }}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
      
      <div className={cn("flex-1 overflow-auto transition-all duration-700", getPaperClass())}>
        <div className="max-w-3xl mx-auto min-h-full py-20 px-10 md:px-0 relative">
          <EditorContent editor={editor} className="prose prose-sm md:prose-base dark:prose-invert max-w-none focus:outline-none" />
          
          {showSlashMenu && filteredCommands.length > 0 && (
            <div 
              ref={slashMenuRef} 
              className="absolute z-50 mt-2 w-56 bg-card border border-border rounded-lg shadow-xl overflow-hidden py-1"
            >
              {filteredCommands.map((command, index) => (
                <button 
                  key={command.label} 
                  onClick={() => executeCommand(command)}
                  className={cn("w-full flex items-center gap-3 px-4 py-2.5 text-left text-xs transition-colors",
                    index === selectedCommandIndex ? 'bg-primary text-primary-foreground' : 'hover:bg-accent')}
                >
                  <command.icon className="w-3 h-3" />
                  {command.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {editor && editor.isFocused && !editor.state.selection.empty && (
        <div className="fixed bottom-12 left-1/2 -translate-x-1/2 bg-card border border-border shadow-2xl rounded-full px-2 py-1 flex items-center gap-1 z-50 animate-in fade-in zoom-in duration-200">
          <Button 
            variant="ghost" 
            size="icon" 
            title="Bold" 
            aria-label="Bold"
            className={cn("h-8 w-8 rounded-full", editor.isActive('bold') && 'bg-accent')}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <Bold className="w-3 h-3" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            title="Italic" 
            aria-label="Italic"
            className={cn("h-8 w-8 rounded-full", editor.isActive('italic') && 'bg-accent')}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <Italic className="w-3 h-3" />
          </Button>
          <div className="w-px h-3 bg-border mx-1" />
          <Button 
            variant="ghost" 
            size="icon" 
            title="Heading 1" 
            aria-label="Heading 1"
            className={cn("h-8 w-8 rounded-full", editor.isActive('heading', { level: 1 }) && 'bg-accent')}
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          >
            <Heading1 className="w-3 h-3" />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                title="Text Color" 
                aria-label="Text Color"
                className="h-8 w-8 rounded-full"
              >
                <div 
                  className="w-3 h-3 rounded-full border border-border" 
                  style={{ backgroundColor: currentColor }} 
                />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="center" className="flex gap-2 p-2 bg-card rounded-xl">
              {PASTEL_COLORS.map((color) => (
                <button 
                  key={color.value} 
                  title={color.name}
                  aria-label={`Set color to ${color.name}`}
                  className="w-5 h-5 rounded-full hover:scale-125 transition-transform shadow-sm"
                  style={{ backgroundColor: color.value }} 
                  onClick={() => editor.chain().focus().setColor(color.value).run()} 
                />
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
    </div>
  );
}