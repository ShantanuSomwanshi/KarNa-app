import { DndContext, closestCenter } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core'; // Added 'type' here
import { 
  SortableContext, 
  verticalListSortingStrategy,
  useSortable 
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useAppStore } from '../store/appStore';
import type { Goal, GoalStatus } from '../store/appStore'; // Added 'type' here
import { Card } from './ui/card';

// Small component for individual items to make them draggable
const SortableGoal = ({ goal }: { goal: Goal }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: goal.id });
  
  // Computed styles to satisfy linter and handle dnd-kit logic
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="mb-2">
      <Card className="p-3 bg-zinc-900 border-zinc-700 hover:border-zinc-500 cursor-grab active:cursor-grabbing">
        <p className="text-sm text-zinc-200">{goal.title}</p>
        {goal.label && (
          <span className="text-[10px] mt-2 inline-block px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">
            {goal.label}
          </span>
        )}
      </Card>
    </div>
  );
};

export const Kanban = () => {
  const { goals, moveGoal } = useAppStore();

  const columns: GoalStatus[] = ['todo', 'in-progress', 'done'];

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      // Logic to determine which column the item was dropped into
      const newStatus = over.id as GoalStatus;
      if (columns.includes(newStatus)) {
        moveGoal(active.id as string, newStatus);
      }
    }
  };

  return (
    <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <div className="flex gap-4 p-4 h-full bg-black overflow-x-auto">
        {columns.map((status) => (
          <div key={status} className="flex-1 min-w-[250px] flex flex-col">
            <h3 className="capitalize text-xs font-bold text-zinc-500 mb-4 px-2 flex justify-between">
              {status.replace('-', ' ')}
              <span className="bg-zinc-800 px-1.5 rounded text-zinc-400">
                {goals.filter(g => g.status === status).length}
              </span>
            </h3>
            
            <div className="flex-1 bg-zinc-950/50 rounded-lg p-2 border border-dashed border-zinc-800">
              <SortableContext 
                id={status}
                items={goals.filter(g => g.status === status).map(g => g.id)}
                strategy={verticalListSortingStrategy}
              >
                {goals
                  .filter((g) => g.status === status)
                  .map((goal) => (
                    <SortableGoal key={goal.id} goal={goal} />
                  ))}
              </SortableContext>
            </div>
          </div>
        ))}
      </div>
    </DndContext>
  );
};