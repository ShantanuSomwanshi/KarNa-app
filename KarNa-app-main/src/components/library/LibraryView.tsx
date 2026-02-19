import { useState, useMemo } from 'react';
import { useAppStore } from '@/store/appStore';
import type { Document, QuickThought, ViewType } from '@/store/appStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Plus, 
  Search, 
  Filter, 
  ArrowUpDown, 
  FileText, 
  Trash2, 
  ArrowRightLeft,
  MoreVertical,
  Clock
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { format } from 'date-fns';

type SortField = 'name' | 'date' | 'size';
type SortOrder = 'asc' | 'desc';

export function LibraryView() {
  const { 
    documents, 
    quickThoughts, 
    addDocument, 
    deleteDocument, 
    addQuickThought,
    deleteQuickThought,
    convertThoughtToDocument,
    setCurrentDocument,
    setCurrentView 
  } = useAppStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [newThought, setNewThought] = useState('');
  const [isNewDocDialogOpen, setIsNewDocDialogOpen] = useState(false);
  const [newDocTitle, setNewDocTitle] = useState('');

  const filteredDocs = useMemo(() => {
    return documents
      .filter((doc) => 
        doc.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => {
        let comparison = 0;
        switch (sortField) {
          case 'name':
            comparison = a.title.localeCompare(b.title);
            break;
          case 'date':
            comparison = new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
            break;
          case 'size':
            comparison = b.size - a.size;
            break;
        }
        return sortOrder === 'asc' ? -comparison : comparison;
      });
  }, [documents, searchQuery, sortField, sortOrder]);

  const handleCreateDocument = () => {
    if (newDocTitle.trim()) {
      addDocument(newDocTitle.trim(), '');
      setNewDocTitle('');
      setIsNewDocDialogOpen(false);
      setCurrentView('editor' as ViewType);
    }
  };

  const handleAddThought = () => {
    if (newThought.trim()) {
      addQuickThought(newThought.trim());
      setNewThought('');
    }
  };

  const handleOpenDocument = (doc: Document) => {
    setCurrentDocument(doc);
    setCurrentView('editor' as ViewType);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="h-full flex overflow-hidden bg-background">
      <div className="flex-1 flex flex-col min-w-0 border-r border-border">
        <div className="p-6 border-b border-border bg-card/30 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tighter">Library</h2>
              <p className="text-xs text-muted-foreground uppercase tracking-widest mt-1">Local Archive</p>
            </div>
            
            <Dialog open={isNewDocDialogOpen} onOpenChange={setIsNewDocDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="shadow-lg">
                  <Plus className="w-4 h-4 mr-2" />
                  New Canvas
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle className="text-xl font-bold tracking-tight">Create New Document</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <Input
                    placeholder="Enter document title..."
                    value={newDocTitle}
                    onChange={(e) => setNewDocTitle(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCreateDocument()}
                    className="bg-muted/50 border-none"
                    autoFocus
                  />
                  <Button onClick={handleCreateDocument} className="w-full">
                    Initialize Workspace
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search local database..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-background/50 border-border"
              />
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-9">
                  <Filter className="w-3.5 h-3.5 mr-2" />
                  Sort
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem onClick={() => setSortField('name')} className="text-xs">Name</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortField('date')} className="text-xs">Date Modified</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortField('size')} className="text-xs">File Size</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            <Button 
              variant="outline" 
              size="sm"
              className="h-9 w-9 p-0"
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              title={sortOrder === 'asc' ? 'Sort Descending' : 'Sort Ascending'}
            >
              <ArrowUpDown className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        <div className="flex-1 overflow-auto p-6 custom-scrollbar">
          {filteredDocs.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-muted-foreground opacity-50" />
              </div>
              <h3 className="text-lg font-semibold tracking-tight">Empty Archive</h3>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="group relative bg-card border border-border hover:border-primary/50 p-4 rounded-xl transition-all cursor-pointer shadow-sm hover:shadow-md"
                  onClick={() => handleOpenDocument(doc)}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <FileText className="w-5 h-5 text-primary" />
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem 
                          className="text-destructive focus:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteDocument(doc.id);
                          }}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Purge Locally
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  
                  <h4 className="font-bold text-sm tracking-tight line-clamp-2 mb-2 group-hover:text-primary transition-colors">
                    {doc.title}
                  </h4>
                  
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {format(new Date(doc.updatedAt), 'MMM d, yyyy')}
                    </span>
                    <span>{formatFileSize(doc.size)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <div className="w-80 bg-zinc-950/20 flex flex-col">
        <div className="p-6 border-b border-border">
          <h3 className="font-bold text-sm uppercase tracking-widest text-foreground">Quick Thoughts</h3>
        </div>
        
        <div className="p-4 bg-muted/30">
          <div className="flex gap-2">
            <Input
              placeholder="Capture a thought..."
              value={newThought}
              onChange={(e) => setNewThought(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddThought()}
              className="bg-background border-none text-xs"
            />
            <Button size="icon" className="h-9 w-9 shrink-0" onClick={handleAddThought}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        <div className="flex-1 overflow-auto p-4 space-y-3 custom-scrollbar">
          {quickThoughts.map((thought: QuickThought) => (
            <div key={thought.id} className="group bg-card border border-border p-3 rounded-lg hover:shadow-lg transition-all">
              <p className="text-xs text-foreground leading-relaxed line-clamp-4">{thought.content}</p>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
                <span className="text-[9px] font-bold text-muted-foreground uppercase">
                  {format(new Date(thought.createdAt), 'h:mm a')}
                </span>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-primary hover:bg-primary/10"
                    onClick={() => convertThoughtToDocument(thought.id)}
                    title="Convert to Canvas"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    onClick={() => deleteQuickThought(thought.id)}
                    title="Delete Thought"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}