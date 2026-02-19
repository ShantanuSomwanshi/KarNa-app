import { useAppStore } from '@/store/appStore';
import type { Goal, ViewType } from '@/store/appStore';
import { FlowGarden } from './FlowGarden';
import { CheckCircle2, Clock, ArrowRight, Zap, Target } from 'lucide-react';
import { format, isToday, isPast, parseISO } from 'date-fns';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function HomeDashboard() {
  const { goals, completedTasksToday, setCurrentView } = useAppStore();
  
  // Helper to safely parse dates from the local-first store
  const parseGoalDate = (dateStr: string) => {
    try {
      return parseISO(dateStr);
    } catch {
      return new Date();
    }
  };

  // Get today's priorities (goals due today that aren't done)
  const todaysGoals = goals.filter((goal: Goal) => {
    const deadline = parseGoalDate(goal.deadline);
    return isToday(deadline) && goal.status !== 'done';
  });
  
  // Get overdue goals
  const overdueGoals = goals.filter((goal: Goal) => {
    const deadline = parseGoalDate(goal.deadline);
    return isPast(deadline) && !isToday(deadline) && goal.status !== 'done';
  });

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="h-full overflow-auto custom-scrollbar bg-background selection:bg-primary/20">
      {/* Hero Header */}
      <div className="p-10 pb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-px w-8 bg-primary" />
          <span className="text-[10px] uppercase font-bold tracking-[0.3em] text-primary">
            Workspace Active
          </span>
        </div>
        <h1 className="text-4xl font-black tracking-tighter text-foreground">
          {getGreeting()}, KarNa.
        </h1>
        <p className="text-muted-foreground mt-2 font-medium">
          {format(new Date(), 'EEEE, MMMM do')} — You've completed {completedTasksToday} tasks today.
        </p>
      </div>
      
      {/* Interactive Flow Garden Section */}
      <div className="px-10 mb-10">
        <div className="bg-card/50 border border-border rounded-2xl overflow-hidden shadow-sm">
           <FlowGarden />
        </div>
      </div>
      
      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 px-10 pb-10">
        
        {/* Today's Priorities Card */}
        <div className="bg-card rounded-2xl p-6 border border-border shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Zap className="w-4 h-4 text-yellow-500 fill-yellow-500" />
              Priority Focus
            </h3>
            <Button 
              variant="ghost" 
              size="sm"
              className="h-8 text-[10px] uppercase font-bold tracking-wider"
              onClick={() => setCurrentView('goals' as ViewType)}
            >
              Board <ArrowRight className="w-3 h-3 ml-2" />
            </Button>
          </div>
          
          {todaysGoals.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center opacity-40">
              <CheckCircle2 className="w-10 h-10 mb-4" />
              <p className="text-xs font-bold uppercase tracking-widest">Clear for deep work</p>
            </div>
          ) : (
            <div className="space-y-3">
              {todaysGoals.map((goal: Goal) => (
                <div 
                  key={goal.id}
                  className="group flex items-center gap-4 p-4 rounded-xl bg-secondary/30 border border-transparent hover:border-border transition-all cursor-default"
                >
                  <div className={cn(
                    "w-1.5 h-8 rounded-full",
                    goal.status === 'in-progress' ? 'bg-yellow-500' : 'bg-blue-500'
                  )} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate">
                      {goal.title}
                    </p>
                    <p className="text-[10px] uppercase tracking-tighter text-muted-foreground font-bold">
                      {goal.label || 'Unlabeled'}
                    </p>
                  </div>
                  <Target className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Overdue Items Card */}
        <div className="bg-card rounded-2xl p-6 border border-border shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold uppercase tracking-widest text-destructive flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Overdue Sync
            </h3>
            <span className="text-[10px] font-black bg-destructive/10 text-destructive px-2 py-1 rounded">
              {overdueGoals.length} MISSING
            </span>
          </div>
          
          {overdueGoals.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center opacity-40">
              <CheckCircle2 className="w-10 h-10 mb-4 text-primary" />
              <p className="text-xs font-bold uppercase tracking-widest">No backlogs detected</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[300px] overflow-auto custom-scrollbar pr-2">
              {overdueGoals.map((goal: Goal) => (
                <div 
                  key={goal.id}
                  className="flex items-center gap-4 p-4 rounded-xl bg-destructive/5 border border-destructive/10"
                >
                  <div className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate">
                      {goal.title}
                    </p>
                    <p className="text-[10px] text-destructive font-black uppercase">
                      Lapsed {format(parseGoalDate(goal.deadline), 'MMM d')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {/* Quick Status Metrics Footer */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 px-10 pb-16">
        {[
          { label: 'Total Ambitions', value: goals.length },
          { label: 'Completed', value: goals.filter(g => g.status === 'done').length },
          { label: 'Underway', value: goals.filter(g => g.status === 'in-progress').length },
          { label: 'To Begin', value: goals.filter(g => g.status === 'todo').length },
        ].map((stat) => (
          <div 
            key={stat.label}
            className="bg-card/30 rounded-2xl p-6 border border-border flex flex-col items-center justify-center shadow-sm"
          >
            <p className="text-3xl font-black tracking-tighter text-primary">{stat.value}</p>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mt-2">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}