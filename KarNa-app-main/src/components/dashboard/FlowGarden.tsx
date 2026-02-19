import { useAppStore } from '@/store/appStore';
import { cn } from '@/lib/utils';
import { useMemo } from 'react';
import type { CSSProperties } from 'react';

interface PlantProps {
  growth: number;
  type: 'flower' | 'succulent' | 'fern';
  color: string;
}

function Plant({ growth, type, color }: PlantProps) {
  const isBlooming = growth >= 80;
  
  const plantVars = {
    '--stem-height': `${Math.max(20, growth * 1.2)}px`,
    '--leaf-scale': Math.min(1, growth / 50),
    '--plant-color': color,
  } as CSSProperties;

  const plantAnimation = "transition-all duration-1000 ease-in-out";
  
  if (type === 'flower') {
    return (
      // @ts-expect-error: Style object contains custom CSS properties for visualization
      <div className={cn("relative flex flex-col items-center justify-end h-32 w-16", plantAnimation)} style={plantVars}>
        {isBlooming && (
          <div className="absolute top-0 animate-in fade-in zoom-in duration-700 z-10 text-[var(--plant-color)]">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="currentColor">
              <circle cx="16" cy="8" r="6" />
              <circle cx="24" cy="16" r="6" />
              <circle cx="16" cy="24" r="6" />
              <circle cx="8" cy="16" r="6" />
              <circle cx="16" cy="16" r="5" fill="#FFD700" />
            </svg>
          </div>
        )}
        
        <div className="w-1 bg-green-500 rounded-full h-[var(--stem-height)] transition-[height] duration-1000 shadow-[0_0_8px_rgba(34,197,94,0.3)]" />
        
        <div className="absolute bottom-8 -left-3 scale-[var(--leaf-scale)] transition-transform duration-1000">
          <svg width="20" height="12" viewBox="0 0 20 12" fill="none">
            <ellipse cx="10" cy="6" rx="10" ry="6" fill="#4ADE80" />
          </svg>
        </div>
        <div className="absolute bottom-12 -right-3 -scale-x-[var(--leaf-scale)] scale-y-[var(--leaf-scale)] transition-transform duration-1000">
          <svg width="20" height="12" viewBox="0 0 20 12" fill="none">
            <ellipse cx="10" cy="6" rx="10" ry="6" fill="#4ADE80" />
          </svg>
        </div>
        <div className="w-8 h-6 bg-amber-700 rounded-b-lg mt-1 border-t-2 border-amber-800" />
      </div>
    );
  }
  
  if (type === 'succulent') {
    return (
      // @ts-expect-error: Style object contains custom CSS properties for visualization
      <div className={cn("relative flex flex-col items-center justify-end h-28 w-16", plantAnimation)} style={plantVars}>
        <div className="relative scale-[var(--leaf-scale)] transition-transform duration-1000">
          <svg width="48" height="40" viewBox="0 0 48 40" fill="none">
            <ellipse cx="24" cy="30" rx="8" ry="6" fill="var(--plant-color)" />
            <ellipse cx="16" cy="24" rx="8" ry="6" fill="var(--plant-color)" opacity="0.9" />
            <ellipse cx="32" cy="24" rx="8" ry="6" fill="var(--plant-color)" opacity="0.9" />
            <ellipse cx="24" cy="18" rx="7" ry="5" fill="var(--plant-color)" opacity="0.8" />
            <ellipse cx="18" cy="14" rx="6" ry="4" fill="var(--plant-color)" opacity="0.7" />
            <ellipse cx="30" cy="14" rx="6" ry="4" fill="var(--plant-color)" opacity="0.7" />
            <ellipse cx="24" cy="10" rx="5" ry="3" fill="var(--plant-color)" opacity="0.6" />
          </svg>
        </div>
        <div className="w-7 h-5 bg-stone-600 rounded-b-md mt-1 border-t-2 border-stone-700" />
      </div>
    );
  }
  
  return (
    // @ts-expect-error: Style object contains custom CSS properties for visualization
    <div className={cn("relative flex flex-col items-center justify-end h-32 w-16", plantAnimation)} style={plantVars}>
      <div className="scale-[var(--leaf-scale)] transition-transform duration-1000">
        <svg width="40" height="60" viewBox="0 0 40 60" fill="none">
          <path d="M20 60 Q20 40 10 20 Q15 25 20 20 Q25 25 30 20 Q20 40 20 60" fill="#22C55E" />
          <path d="M20 50 Q12 35 8 15 Q12 20 16 15 Q14 30 20 50" fill="#22C55E" opacity="0.8" />
          <path d="M20 50 Q28 35 32 15 Q28 20 24 15 Q26 30 20 50" fill="#22C55E" opacity="0.8" />
        </svg>
      </div>
      <div className="w-8 h-6 bg-amber-900 rounded-b-lg mt-1 border-t-2 border-amber-950" />
    </div>
  );
}

export function FlowGarden() {
  const { completedTasksToday } = useAppStore();
  
  const { growth, plants } = useMemo(() => {
    const calculatedGrowth = Math.min(100, (completedTasksToday / 10) * 100);
    const plantList: PlantProps[] = [
      { growth: calculatedGrowth, type: 'flower', color: '#E8B4B8' },
      { growth: Math.max(0, calculatedGrowth - 20), type: 'succulent', color: '#B8D4E8' },
      { growth: Math.max(0, calculatedGrowth - 10), type: 'fern', color: '#B8E8D4' },
    ];
    return { growth: calculatedGrowth, plants: plantList };
  }, [completedTasksToday]);

  return (
    <div className="bg-card/50 backdrop-blur-sm rounded-2xl p-8 border border-border shadow-inner">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">Flow Garden</h3>
          <p className="text-[10px] font-medium text-zinc-500 mt-1 uppercase tracking-wider">
            Visualizing your deep work momentum
          </p>
        </div>
        <div className="text-right">
          <span className="text-3xl font-black tracking-tighter text-primary">
            {completedTasksToday}
          </span>
          <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-tighter">
            Goals Done Today
          </p>
        </div>
      </div>
      
      <div className="flex items-end justify-center gap-12 py-10 bg-zinc-950/20 rounded-2xl border border-white/5 relative overflow-hidden">
        <div className="absolute bottom-10 left-0 w-full h-px bg-white/5" />
        {plants.map((plant, index) => (
          <Plant key={index} {...plant} />
        ))}
      </div>
      
      <div className="mt-6 flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
          {growth >= 100 ? "Garden at maximum bloom" : "Keep focused to grow your garden"}
        </span>
        <div className="flex items-center gap-2">
           <div className="w-24 h-1 bg-zinc-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-1000" 
                style={{ width: `${growth}%` }} 
              />
           </div>
           <span className="text-[10px] font-black text-primary">{growth.toFixed(0)}%</span>
        </div>
      </div>
    </div>
  );
}