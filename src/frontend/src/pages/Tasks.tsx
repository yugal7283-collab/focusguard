import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAddTask,
  useCompleteTask,
  useCompletedTasks,
  useIncompleteTasks,
  useRemoveTask,
  useTasksCount,
} from "@/hooks/useQueries";
import { CheckCircle2, ListTodo, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

const SKELETON_KEYS = ["a", "b", "c"];

export function Tasks() {
  const [newTask, setNewTask] = useState("");
  const [showCompleted, setShowCompleted] = useState(false);

  const { data: incompleteTasks = [], isLoading } = useIncompleteTasks();
  const { data: completedTasks = [] } = useCompletedTasks();
  const { data: tasksCount } = useTasksCount();
  const addTask = useAddTask();
  const completeTask = useCompleteTask();
  const removeTask = useRemoveTask();

  const completed = tasksCount ? Number(tasksCount[0]) : 0;
  const total = tasksCount ? Number(tasksCount[1]) : 0;
  const progress = total > 0 ? (completed / total) * 100 : 0;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    await addTask.mutateAsync(newTask.trim());
    toast.success("Task added");
    setNewTask("");
  };

  const handleComplete = async (id: bigint) => {
    await completeTask.mutateAsync(id);
    toast.success("Task completed! 🎯");
  };

  const handleRemove = async (id: bigint) => {
    await removeTask.mutateAsync(id);
    toast.success("Task removed");
  };

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <ListTodo className="w-6 h-6 text-primary" />
            Study Tasks
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track what you need to accomplish in this session
          </p>
        </div>
        <Badge variant="secondary">
          {completed}/{total} done
        </Badge>
      </motion.div>

      {total > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-card border border-border/50 rounded-xl p-5"
        >
          <div className="flex justify-between text-xs text-muted-foreground mb-3">
            <span>Session Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress
            value={progress}
            className="h-2"
            data-ocid="tasks.progress.panel"
          />
          <p className="text-xs text-muted-foreground mt-2">
            {completed} of {total} tasks complete
          </p>
        </motion.div>
      )}

      <motion.form
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        onSubmit={handleAdd}
        className="flex gap-2"
      >
        <Input
          data-ocid="todo.input"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="Add a study task..."
          className="bg-card border-border/50 flex-1"
        />
        <Button
          type="submit"
          data-ocid="todo.add_button"
          disabled={!newTask.trim() || addTask.isPending}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="w-4 h-4 mr-1" />
          Add
        </Button>
      </motion.form>

      <div className="space-y-2">
        {isLoading ? (
          SKELETON_KEYS.map((k) => (
            <Skeleton
              key={k}
              className="h-14 rounded-xl"
              data-ocid="tasks.loading_state"
            />
          ))
        ) : incompleteTasks.length === 0 && total === 0 ? (
          <div
            data-ocid="todo.empty_state"
            className="text-center py-16 text-muted-foreground"
          >
            <CheckCircle2 className="w-10 h-10 mx-auto mb-3 opacity-20" />
            <p className="text-sm">No tasks yet</p>
            <p className="text-xs mt-1 opacity-60">
              Add study goals above to track your progress
            </p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {incompleteTasks.map((task, i) => (
              <motion.div
                key={String(task.id)}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20, height: 0 }}
                transition={{ delay: i * 0.04 }}
                data-ocid={`todo.item.${i + 1}`}
                className="flex items-center gap-4 bg-card border border-border/40 rounded-xl px-5 py-3.5 group card-glow transition-all"
              >
                <Checkbox
                  data-ocid={`todo.checkbox.${i + 1}`}
                  checked={false}
                  onCheckedChange={() => handleComplete(task.id)}
                  className="border-primary/40 data-[state=checked]:bg-primary"
                />
                <span className="flex-1 text-sm">{task.title}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  data-ocid={`todo.delete_button.${i + 1}`}
                  onClick={() => handleRemove(task.id)}
                  className="opacity-0 group-hover:opacity-100 w-8 h-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {completedTasks.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="space-y-2"
        >
          <button
            type="button"
            data-ocid="tasks.completed.toggle"
            onClick={() => setShowCompleted(!showCompleted)}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
            {showCompleted ? "Hide" : "Show"} {completedTasks.length} completed
          </button>
          <AnimatePresence>
            {showCompleted &&
              completedTasks.map((task, i) => (
                <motion.div
                  key={String(task.id)}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-4 bg-muted/30 border border-border/30 rounded-xl px-5 py-3 group"
                  data-ocid={`tasks.completed.item.${i + 1}`}
                >
                  <Checkbox
                    checked={true}
                    disabled
                    className="border-accent/40 data-[state=checked]:bg-accent"
                  />
                  <span className="flex-1 text-sm text-muted-foreground line-through">
                    {task.title}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    data-ocid={`tasks.completed.delete_button.${i + 1}`}
                    onClick={() => handleRemove(task.id)}
                    className="opacity-0 group-hover:opacity-100 w-8 h-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </motion.div>
              ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
