import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { PlusIcon, EditIcon, TrashIcon, PlayIcon, SparklesIcon, TargetIcon, CheckCircle2Icon } from 'lucide-react';
import { useCapacitorDialog, useCapacitorHaptics } from '../hooks/useCapacitor';

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  pomodoros: number;
  estimatedPomodoros: number;
  createdAt: Date;
}

interface TaskManagerProps {
  tasks: Task[];
  selectedTaskId: string | null;
  onTaskAdd: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  onTaskUpdate: (id: string, updates: Partial<Task>) => void;
  onTaskDelete: (id: string) => void;
  onTaskSelect: (id: string | null) => void;
}

export function TaskManager({
  tasks,
  selectedTaskId,
  onTaskAdd,
  onTaskUpdate,
  onTaskDelete,
  onTaskSelect
}: TaskManagerProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    estimatedPomodoros: 1
  });
  
  // Capacitor integrations
  const { showConfirm } = useCapacitorDialog();
  const { vibrate } = useCapacitorHaptics();

  const handleAddTask = () => {
    if (newTask.title.trim()) {
      onTaskAdd({
        title: newTask.title,
        description: newTask.description,
        completed: false,
        pomodoros: 0,
        estimatedPomodoros: newTask.estimatedPomodoros
      });
      setNewTask({ title: '', description: '', estimatedPomodoros: 1 });
      setIsAddDialogOpen(false);
    }
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
  };

  const handleUpdateTask = () => {
    if (editingTask) {
      onTaskUpdate(editingTask.id, {
        title: editingTask.title,
        description: editingTask.description,
        estimatedPomodoros: editingTask.estimatedPomodoros
      });
      setEditingTask(null);
    }
  };

  const handleToggleComplete = (task: Task) => {
    onTaskUpdate(task.id, { completed: !task.completed });
    if (!task.completed) {
      vibrate('success'); // Haptic feedback when completing task
    }
  };

  const handleDeleteTaskWithConfirm = async (taskId: string, taskTitle: string) => {
    const confirmed = await showConfirm(
      'Delete Task',
      `Are you sure you want to delete "${taskTitle}"? This action cannot be undone.`
    );
    if (confirmed) {
      onTaskDelete(taskId);
      vibrate('warning');
    }
  };

  const activeTasks = tasks.filter(task => !task.completed);
  const completedTasks = tasks.filter(task => task.completed);

  const getTaskProgressColor = (pomodoros: number, estimated: number) => {
    const progress = pomodoros / estimated;
    if (progress >= 1) return 'from-green-500 to-emerald-500';
    if (progress >= 0.7) return 'from-yellow-500 to-orange-500';
    return 'from-blue-500 to-purple-500';
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-chart-1 to-chart-2 bg-clip-text text-transparent">
            Task Dashboard
          </h2>
          <p className="text-muted-foreground mt-2">Organize your focus sessions with purpose</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="h-12 px-6 rounded-2xl bg-gradient-to-r from-chart-1 to-chart-2 hover:shadow-lg hover:scale-105 transition-all duration-300 border-0">
              <PlusIcon className="w-5 h-5 mr-2" />
              <span className="font-medium">New Task</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-3xl border-0 bg-card/95 backdrop-blur-xl shadow-2xl max-w-md">
            <DialogHeader className="pb-6">
              <DialogTitle className="text-2xl bg-gradient-to-r from-chart-1 to-chart-2 bg-clip-text text-transparent">
                Create New Task
              </DialogTitle>
              <DialogDescription>
                Add a new task to organize your Pomodoro focus sessions.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6">
              <div>
                <Label htmlFor="title" className="text-sm font-medium mb-2 block">Task Title</Label>
                <Input
                  id="title"
                  value={newTask.title}
                  onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="What would you like to focus on?"
                  className="h-12 rounded-2xl border-2 border-border/50 bg-muted/30"
                />
              </div>
              <div>
                <Label htmlFor="description" className="text-sm font-medium mb-2 block">Description</Label>
                <Textarea
                  id="description"
                  value={newTask.description}
                  onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Add some details about this task..."
                  className="rounded-2xl border-2 border-border/50 bg-muted/30 min-h-[100px]"
                />
              </div>
              <div>
                <Label htmlFor="estimated" className="text-sm font-medium mb-2 block">Estimated Pomodoros</Label>
                <Input
                  id="estimated"
                  type="number"
                  min="1"
                  value={newTask.estimatedPomodoros}
                  onChange={(e) => setNewTask(prev => ({ ...prev, estimatedPomodoros: parseInt(e.target.value) || 1 }))}
                  className="h-12 rounded-2xl border-2 border-border/50 bg-muted/30"
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} className="rounded-2xl">
                  Cancel
                </Button>
                <Button onClick={handleAddTask} className="rounded-2xl bg-gradient-to-r from-chart-1 to-chart-2 border-0">
                  Create Task
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Active Tasks */}
      <div>
        <div className="flex items-center space-x-3 mb-6">
          <SparklesIcon className="w-6 h-6 text-chart-1" />
          <h3 className="text-xl font-semibold">Active Tasks</h3>
          <Badge variant="secondary" className="rounded-full px-3 py-1">
            {activeTasks.length}
          </Badge>
        </div>
        
        <div className="grid gap-6">
          {activeTasks.map(task => (
            <Card 
              key={task.id} 
              className={`border-2 rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:scale-[1.02] ${
                selectedTaskId === task.id 
                  ? 'border-primary shadow-lg ring-4 ring-primary/20' 
                  : 'border-border/50 hover:border-primary/50'
              }`}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <Checkbox
                      checked={task.completed}
                      onCheckedChange={() => handleToggleComplete(task)}
                      className="mt-1 w-5 h-5 rounded-lg"
                    />
                    <div className="flex-1 space-y-3">
                      <h4 className="text-lg font-semibold">{task.title}</h4>
                      {task.description && (
                        <p className="text-muted-foreground leading-relaxed">{task.description}</p>
                      )}
                      
                      {/* Progress Bar */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-medium">
                            {task.pomodoros} / {task.estimatedPomodoros} Pomodoros
                          </span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                          <div 
                            className={`h-full bg-gradient-to-r ${getTaskProgressColor(task.pomodoros, task.estimatedPomodoros)} transition-all duration-500 rounded-full`}
                            style={{ width: `${Math.min((task.pomodoros / task.estimatedPomodoros) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        {task.pomodoros >= task.estimatedPomodoros && (
                          <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-full px-3 py-1">
                            <CheckCircle2Icon className="w-3 h-3 mr-1" />
                            Ready to Complete!
                          </Badge>
                        )}
                        <Badge variant="outline" className="rounded-full px-3 py-1">
                          <TargetIcon className="w-3 h-3 mr-1" />
                          {task.estimatedPomodoros} estimated
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 ml-4">
                    <Button
                      size="sm"
                      variant={selectedTaskId === task.id ? "default" : "outline"}
                      onClick={() => onTaskSelect(selectedTaskId === task.id ? null : task.id)}
                      className={`h-10 w-10 rounded-xl ${
                        selectedTaskId === task.id 
                          ? 'bg-gradient-to-r from-primary to-chart-1 hover:shadow-lg' 
                          : 'hover:bg-primary hover:text-primary-foreground'
                      }`}
                    >
                      <PlayIcon className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEditTask(task)}
                      className="h-10 w-10 rounded-xl hover:bg-chart-2 hover:text-white hover:border-chart-2"
                    >
                      <EditIcon className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteTaskWithConfirm(task.id, task.title)}
                      className="h-10 w-10 rounded-xl hover:bg-destructive hover:text-destructive-foreground hover:border-destructive"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          
          {activeTasks.length === 0 && (
            <Card className="border-2 border-dashed border-border/50 rounded-3xl">
              <CardContent className="p-12 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-muted to-accent rounded-full flex items-center justify-center mx-auto mb-4">
                  <SparklesIcon className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium mb-2">No active tasks</h3>
                <p className="text-muted-foreground mb-6">Create your first task to start focusing!</p>
                <Button 
                  onClick={() => setIsAddDialogOpen(true)}
                  className="rounded-2xl bg-gradient-to-r from-chart-1 to-chart-2 border-0"
                >
                  <PlusIcon className="w-4 h-4 mr-2" />
                  Create Task
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Completed Tasks */}
      {completedTasks.length > 0 && (
        <div>
          <div className="flex items-center space-x-3 mb-6">
            <CheckCircle2Icon className="w-6 h-6 text-green-500" />
            <h3 className="text-xl font-semibold">Completed Tasks</h3>
            <Badge variant="secondary" className="rounded-full px-3 py-1 bg-green-100 text-green-700">
              {completedTasks.length}
            </Badge>
          </div>
          
          <div className="grid gap-4">
            {completedTasks.map(task => (
              <Card key={task.id} className="border border-border/30 rounded-2xl opacity-75 hover:opacity-90 transition-opacity">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1">
                      <Checkbox checked={true} onCheckedChange={() => handleToggleComplete(task)} className="mt-1" />
                      <div className="flex-1">
                        <h4 className="font-medium line-through text-muted-foreground">{task.title}</h4>
                        <Badge className="mt-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-full">
                          <CheckCircle2Icon className="w-3 h-3 mr-1" />
                          Completed with {task.pomodoros} Pomodoros
                        </Badge>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onTaskDelete(task.id)}
                      className="h-8 w-8 rounded-lg hover:bg-destructive hover:text-destructive-foreground"
                    >
                      <TrashIcon className="w-3 h-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={!!editingTask} onOpenChange={() => setEditingTask(null)}>
        <DialogContent className="rounded-3xl border-0 bg-card/95 backdrop-blur-xl shadow-2xl max-w-md">
          <DialogHeader className="pb-6">
            <DialogTitle className="text-2xl bg-gradient-to-r from-chart-1 to-chart-2 bg-clip-text text-transparent">
              Edit Task
            </DialogTitle>
            <DialogDescription>
              Update your task details and estimated Pomodoro count.
            </DialogDescription>
          </DialogHeader>
          {editingTask && (
            <div className="space-y-6">
              <div>
                <Label htmlFor="edit-title" className="text-sm font-medium mb-2 block">Task Title</Label>
                <Input
                  id="edit-title"
                  value={editingTask.title}
                  onChange={(e) => setEditingTask(prev => prev ? { ...prev, title: e.target.value } : null)}
                  className="h-12 rounded-2xl border-2 border-border/50 bg-muted/30"
                />
              </div>
              <div>
                <Label htmlFor="edit-description" className="text-sm font-medium mb-2 block">Description</Label>
                <Textarea
                  id="edit-description"
                  value={editingTask.description}
                  onChange={(e) => setEditingTask(prev => prev ? { ...prev, description: e.target.value } : null)}
                  className="rounded-2xl border-2 border-border/50 bg-muted/30 min-h-[100px]"
                />
              </div>
              <div>
                <Label htmlFor="edit-estimated" className="text-sm font-medium mb-2 block">Estimated Pomodoros</Label>
                <Input
                  id="edit-estimated"
                  type="number"
                  min="1"
                  value={editingTask.estimatedPomodoros}
                  onChange={(e) => setEditingTask(prev => prev ? { ...prev, estimatedPomodoros: parseInt(e.target.value) || 1 } : null)}
                  className="h-12 rounded-2xl border-2 border-border/50 bg-muted/30"
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <Button variant="outline" onClick={() => setEditingTask(null)} className="rounded-2xl">
                  Cancel
                </Button>
                <Button onClick={handleUpdateTask} className="rounded-2xl bg-gradient-to-r from-chart-1 to-chart-2 border-0">
                  Update Task
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}