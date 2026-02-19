import { Home, BookOpen, FileText, Target, Calendar } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import type { ViewType } from '@/store/appStore';
import { cn } from '@/lib/utils';

const navItems: { id: ViewType; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'library', label: 'Library', icon: BookOpen },
  { id: 'editor', label: 'Editor', icon: FileText },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
];

export function Sidebar() {
  const { currentView, setCurrentView } = useAppStore();

  return (
    <div className="w-16 lg:w-56 h-full bg-sidebar border-r border-sidebar-border flex flex-col transition-all duration-300">
      {/* Branding Section */}
      <div className="p-4 flex justify-center lg:justify-start">
        <h1 className="hidden lg:block text-xl font-bold tracking-tighter text-sidebar-foreground">
          KarNa
        </h1>
        <span className="lg:hidden text-xl font-bold text-sidebar-foreground">
          K
        </span>
      </div>
      
      {/* Navigation Links */}
      <nav className="flex-1 px-2 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2 rounded-md transition-all group',
                isActive 
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground shadow-sm' 
                  : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
              )}
            >
              <Icon className={cn(
                "w-5 h-5 flex-shrink-0 transition-transform group-active:scale-95",
                isActive ? "text-sidebar-accent-foreground" : "text-sidebar-foreground/60"
              )} />
              <span className="hidden lg:inline text-sm font-medium">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
      
      {/* Footer Info */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="hidden lg:block text-[10px] uppercase tracking-widest text-sidebar-foreground/40">
          <p>Local-First Engine</p>
          <p className="mt-1">v0.1.0-alpha</p>
        </div>
      </div>
    </div>
  );
}