import { useState, useMemo } from "react";
import { useAppStore } from "@/store/appStore";
import type { CalendarTask, Goal, ViewType } from "@/store/appStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  Target,
  Circle
} from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  parseISO,
  getYear,
  setYear,
} from "date-fns";
import { cn } from "@/lib/utils";

const MIN_YEAR = 2026;

interface DayBlockProps {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  goals: Goal[];
  tasks: CalendarTask[];
  onClick: (date: Date) => void;
}

function DayBlock({ date, isCurrentMonth, isToday, goals, tasks, onClick }: DayBlockProps) {
  const dayGoals = goals.filter((goal) => {
    const deadline = typeof goal.deadline === "string" ? parseISO(goal.deadline) : goal.deadline;
    return isSameDay(deadline, date);
  });

  const dayTasks = tasks.filter((task) => {
    const taskDate = typeof task.date === "string" ? parseISO(task.date) : task.date;
    return isSameDay(taskDate, date);
  });

  return (
    <button
      onClick={() => onClick(date)}
      className={cn(
        "aspect-square p-2 flex flex-col items-start justify-start transition-all border-r border-b border-border/40",
        "hover:bg-accent/40 hover:z-10 group relative text-left outline-none",
        !isCurrentMonth && "opacity-20 grayscale",
        isToday && "bg-primary/5"
      )}
    >
      <span className={cn(
        "text-[10px] font-bold mb-1 w-5 h-5 flex items-center justify-center rounded-full transition-colors",
        isToday ? "bg-primary text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"
      )}>
        {format(date, "d")}
      </span>

      <div className="flex flex-wrap gap-1 mt-auto w-full pb-1">
        {dayGoals.map((g) => (
          <div 
            key={g.id} 
            className={cn(
              "w-1.5 h-1.5 rounded-full", 
              g.status === 'done' ? "bg-green-500" : "bg-primary"
            )} 
          />
        ))}
        {dayTasks.map((t) => (
          <div key={t.id} className="w-1.5 h-1.5 rounded-full bg-blue-400" />
        ))}
      </div>

      <Plus className="absolute top-2 right-2 w-3 h-3 opacity-0 group-hover:opacity-40 transition-opacity text-primary" />
    </button>
  );
}

export function CalendarView() {
  const {
    goals,
    calendarTasks,
    addCalendarTask,
    updateCalendarTask,
    deleteCalendarTask,
    setCurrentView
  } = useAppStore();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const years = useMemo(() => Array.from({ length: 10 }, (_, i) => MIN_YEAR + i), []);
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const calendarStart = startOfWeek(monthStart);
    const calendarEnd = endOfWeek(monthEnd);

    const days: Date[] = [];
    let day = calendarStart;
    while (day <= calendarEnd) {
      days.push(day);
      day = addDays(day, 1);
    }
    return days;
  }, [currentDate]);

  const handleDayClick = (date: Date) => {
    setSelectedDate(date);
    setIsTaskDialogOpen(true);
    setEditingTaskId(null);
    setNewTaskTitle("");
  };

  const handleSaveTask = () => {
    if (!selectedDate || !newTaskTitle.trim()) return;

    if (editingTaskId) {
      updateCalendarTask(editingTaskId, newTaskTitle.trim());
      setEditingTaskId(null);
    } else {
      addCalendarTask({ date: selectedDate.toISOString(), title: newTaskTitle.trim() });
    }
    setNewTaskTitle("");
  };

  const tasksForDay = selectedDate
    ? calendarTasks.filter((t) => isSameDay(parseISO(t.date), selectedDate))
    : [];

  const goalsForDay = selectedDate
    ? goals.filter((g) => isSameDay(parseISO(g.deadline), selectedDate))
    : [];

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="flex items-center justify-between px-10 py-8">
        <div>
          <h2 className="text-3xl font-black tracking-tighter uppercase leading-none">Timeline</h2>
          <div className="flex items-center gap-4 mt-2">
            <span className="text-muted-foreground text-xs font-bold uppercase tracking-widest">
              {format(currentDate, "MMMM yyyy")}
            </span>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setCurrentDate(subMonths(currentDate, 1))}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setCurrentDate(addMonths(currentDate, 1))}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        <Select
          value={getYear(currentDate).toString()}
          onValueChange={(v) => setCurrentDate(setYear(currentDate, parseInt(v)))}
        >
          <SelectTrigger className="w-24 text-[10px] font-bold uppercase tracking-widest h-8 border-border/40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {years.map((y) => (
              <SelectItem key={y} value={y.toString()} className="text-xs">{y}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex-1 overflow-auto px-10 pb-10 custom-scrollbar">
        <div className="grid grid-cols-7 border-t border-l border-border/40 rounded-tl-sm overflow-hidden shadow-sm">
          {weekDays.map((d) => (
            <div key={d} className="py-3 border-r border-b border-border/40 text-center bg-muted/10">
              <span className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground/60">{d}</span>
            </div>
          ))}
          {calendarDays.map((date, index) => (
            <DayBlock
              key={index}
              date={date}
              isCurrentMonth={isSameMonth(date, currentDate)}
              isToday={isSameDay(date, new Date())}
              goals={goals}
              tasks={calendarTasks}
              onClick={handleDayClick}
            />
          ))}
        </div>
      </div>

      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="sm:max-w-md border-border/40">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold tracking-tight">
              {selectedDate && format(selectedDate, "MMMM d, yyyy")}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 pt-4">
            {goalsForDay.length > 0 && (
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold tracking-widest text-primary/70">Deadlines</Label>
                {goalsForDay.map(goal => (
                  <button 
                    key={goal.id} 
                    onClick={() => {
                      setCurrentView('goals' as ViewType);
                      setIsTaskDialogOpen(false);
                    }}
                    className="w-full flex items-center gap-3 p-2.5 rounded-lg bg-primary/5 border border-primary/10 hover:bg-primary/10 transition-colors text-left"
                  >
                    <Target className="w-3.5 h-3.5 text-primary" />
                    <span className="text-sm font-bold tracking-tight">{goal.title}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Schedule</Label>
              {tasksForDay.length === 0 && <p className="text-[11px] text-muted-foreground italic pl-1">No entries.</p>}
              <div className="space-y-1">
                {tasksForDay.map((task) => (
                  <div key={task.id} className="flex items-center gap-3 p-2 rounded-lg group hover:bg-muted/50 transition-colors">
                    <Circle className="w-2 h-2 fill-blue-400 text-blue-400 shrink-0" />
                    <span className="flex-1 text-sm font-medium truncate">{task.title}</span>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                      <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => { setEditingTaskId(task.id); setNewTaskTitle(task.title); }}>
                        <Pencil className="w-3 h-3" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => deleteCalendarTask(task.id)}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-border flex flex-col gap-3">
              <Label className="text-[10px] uppercase font-bold tracking-widest">
                {editingTaskId ? "Edit Entry" : "Quick Add"}
              </Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Capture an event..."
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSaveTask()}
                  className="bg-muted/30 border-none h-9 text-sm"
                />
                <Button onClick={handleSaveTask} size="sm" className="h-9 px-4">
                  {editingTaskId ? "Update" : "Add"}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}