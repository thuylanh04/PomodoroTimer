import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { CalendarIcon, TrendingUpIcon, TimerIcon, CheckCircleIcon } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface StatisticsProps {
  tasks: Array<{ id: string; title: string; completed: boolean; pomodoros: number; createdAt: Date }>;
  completedPomodoros: { date: string; count: number }[];
}

export function Statistics({ tasks, completedPomodoros }: StatisticsProps) {
  const today = new Date().toDateString();
  const thisWeek = new Date();
  thisWeek.setDate(thisWeek.getDate() - 7);

  // Calculate today's stats
  const todayPomodoros = completedPomodoros
    .filter(p => new Date(p.date).toDateString() === today)
    .reduce((sum, p) => sum + p.count, 0);

  // Calculate this week's stats
  const thisWeekPomodoros = completedPomodoros
    .filter(p => new Date(p.date) >= thisWeek)
    .reduce((sum, p) => sum + p.count, 0);

  // Calculate total stats
  const totalPomodoros = tasks.reduce((sum, task) => sum + task.pomodoros, 0);
  const completedTasks = tasks.filter(task => task.completed).length;
  const activeTasks = tasks.filter(task => !task.completed).length;

  // Prepare daily chart data (last 7 days)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const dateStr = date.toISOString().split('T')[0];
    const dayData = completedPomodoros.find(p => p.date === dateStr);
    return {
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      pomodoros: dayData?.count || 0,
      date: dateStr
    };
  });

  // Prepare task completion data
  const taskCompletionData = [
    { name: 'Completed', value: completedTasks, color: '#22c55e' },
    { name: 'Active', value: activeTasks, color: '#3b82f6' }
  ];

  // Top performing tasks
  const topTasks = tasks
    .filter(task => task.pomodoros > 0)
    .sort((a, b) => b.pomodoros - a.pomodoros)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <h2>Statistics & Progress</h2>
      
      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <TimerIcon className="w-8 h-8 mx-auto mb-2 text-primary" />
            <p className="text-2xl font-bold">{todayPomodoros}</p>
            <p className="text-sm text-muted-foreground">Today</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <CalendarIcon className="w-8 h-8 mx-auto mb-2 text-blue-500" />
            <p className="text-2xl font-bold">{thisWeekPomodoros}</p>
            <p className="text-sm text-muted-foreground">This Week</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <TrendingUpIcon className="w-8 h-8 mx-auto mb-2 text-green-500" />
            <p className="text-2xl font-bold">{totalPomodoros}</p>
            <p className="text-sm text-muted-foreground">Total</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <CheckCircleIcon className="w-8 h-8 mx-auto mb-2 text-emerald-500" />
            <p className="text-2xl font-bold">{completedTasks}</p>
            <p className="text-sm text-muted-foreground">Completed Tasks</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Progress Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Progress (Last 7 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={last7Days}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="pomodoros" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Task Completion Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Task Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={taskCompletionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  dataKey="value"
                >
                  {taskCompletionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center space-x-4 mt-4">
              {taskCompletionData.map((item, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm">{item.name}: {item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Performing Tasks */}
      <Card>
        <CardHeader>
          <CardTitle>Top Performing Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          {topTasks.length > 0 ? (
            <div className="space-y-3">
              {topTasks.map((task, index) => (
                <div key={task.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Badge variant="outline">#{index + 1}</Badge>
                    <div>
                      <p>{task.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {task.completed ? 'Completed' : 'In Progress'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{task.pomodoros}</p>
                    <p className="text-sm text-muted-foreground">Pomodoros</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              No task data available yet. Complete some Pomodoros to see your top performing tasks!
            </p>
          )}
        </CardContent>
      </Card>

      {/* Productivity Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Productivity Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-muted rounded-lg">
              <h4>Average Daily Pomodoros</h4>
              <p className="text-2xl font-bold text-primary">
                {completedPomodoros.length > 0 
                  ? (completedPomodoros.reduce((sum, p) => sum + p.count, 0) / completedPomodoros.length).toFixed(1)
                  : '0'
                }
              </p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <h4>Task Completion Rate</h4>
              <p className="text-2xl font-bold text-green-500">
                {tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0}%
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}