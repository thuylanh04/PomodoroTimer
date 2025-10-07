import React, { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { PomodoroTimer, TimerSettings } from './components/PomodoroTimer';
import { TaskManager, Task } from './components/TaskManager';
import { Statistics } from './components/Statistics';
import { Settings } from './components/Settings';
import { NotificationSound } from './components/NotificationSound';
import { MobileNavigation } from './components/MobileNavigation';
import { TimerIcon, ListTodoIcon, BarChart3Icon, SettingsIcon, SparklesIcon } from 'lucide-react';
import { useCapacitorNotifications } from './hooks/useCapacitor';

interface PomodoroSession {
  date: string;
  count: number;
}

interface AudioSettings {
  enabled: boolean;
  volume: number;
  completionSound: string;
  startSound: string;
}

const defaultTimerSettings: TimerSettings = {
  pomodoroDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  autoStartBreaks: false,
  autoStartPomodoros: false,
  longBreakInterval: 4,
};

const defaultAudioSettings: AudioSettings = {
  enabled: true,
  volume: 50,
  completionSound: 'bell.mp3',
  startSound: 'click.mp3',
};

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [timerSettings, setTimerSettings] = useState<TimerSettings>(defaultTimerSettings);
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(defaultAudioSettings);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [completedPomodoros, setCompletedPomodoros] = useState<PomodoroSession[]>([]);
  const [activeTab, setActiveTab] = useState('timer');
  
  // Capacitor: Request notification permissions on app start
  const { hasPermission, requestPermissions } = useCapacitorNotifications();

  // Load data from localStorage on mount
  useEffect(() => {
    const savedTasks = localStorage.getItem('pomodoro-tasks');
    const savedSettings = localStorage.getItem('pomodoro-settings');
    const savedAudioSettings = localStorage.getItem('pomodoro-audio-settings');
    const savedTheme = localStorage.getItem('pomodoro-theme');
    const savedPomodoros = localStorage.getItem('pomodoro-sessions');

    if (savedTasks) {
      const parsedTasks = JSON.parse(savedTasks);
      setTasks(parsedTasks.map((task: any) => ({
        ...task,
        createdAt: new Date(task.createdAt)
      })));
    }

    if (savedSettings) {
      setTimerSettings(JSON.parse(savedSettings));
    }

    if (savedAudioSettings) {
      setAudioSettings(JSON.parse(savedAudioSettings));
    }

    if (savedTheme) {
      const theme = JSON.parse(savedTheme);
      setIsDarkMode(theme);
      document.documentElement.classList.toggle('dark', theme);
    }

    if (savedPomodoros) {
      setCompletedPomodoros(JSON.parse(savedPomodoros));
    }
  }, []);

  // Save data to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('pomodoro-tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('pomodoro-settings', JSON.stringify(timerSettings));
  }, [timerSettings]);

  useEffect(() => {
    localStorage.setItem('pomodoro-audio-settings', JSON.stringify(audioSettings));
  }, [audioSettings]);

  useEffect(() => {
    localStorage.setItem('pomodoro-theme', JSON.stringify(isDarkMode));
    document.documentElement.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem('pomodoro-sessions', JSON.stringify(completedPomodoros));
  }, [completedPomodoros]);

  const handleTaskAdd = (newTask: Omit<Task, 'id' | 'createdAt'>) => {
    const task: Task = {
      ...newTask,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };
    setTasks(prev => [...prev, task]);
  };

  const handleTaskUpdate = (id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(task => 
      task.id === id ? { ...task, ...updates } : task
    ));
  };

  const handleTaskDelete = (id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id));
    if (selectedTaskId === id) {
      setSelectedTaskId(null);
    }
  };

  const handlePomodoroComplete = (taskId: string | null) => {
    // Update task pomodoro count
    if (taskId) {
      handleTaskUpdate(taskId, { 
        pomodoros: tasks.find(t => t.id === taskId)?.pomodoros! + 1 
      });
    }

    // Update daily pomodoro count
    const today = new Date().toISOString().split('T')[0];
    setCompletedPomodoros(prev => {
      const existing = prev.find(p => p.date === today);
      if (existing) {
        return prev.map(p => 
          p.date === today ? { ...p, count: p.count + 1 } : p
        );
      } else {
        return [...prev, { date: today, count: 1 }];
      }
    });
  };

  const playSound = (type: 'complete' | 'start') => {
    if (!audioSettings.enabled) return;

    try {
      const audio = new Audio();
      
      if (type === 'complete') {
        // Use a simple completion sound
        audio.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBz2a2/LNeSsFJn/M8dyXPwoUYbjo7K1aFw==';
      } else if (type === 'start') {
        // Use a simple click sound
        audio.src = 'data:audio/wav;base64,UklGRjQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAAAAAA=';
      }
      
      audio.volume = audioSettings.volume / 100;
      audio.play().catch(() => {
        // Fallback notification
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(type === 'complete' ? 'Pomodoro Complete! 🍅' : 'Timer Started! ⏰');
        }
      });
    } catch (error) {
      console.log('Audio playback failed');
    }
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-chart-1/20 to-transparent rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-chart-2/10 to-transparent rounded-full blur-3xl animate-pulse-slow" />
      </div>

      <div className="relative z-10">
        <div className="container mx-auto px-4 md:px-6 py-6 md:py-12 max-w-7xl">
          {/* Hero Header */}
          <div className="text-center mb-8 md:mb-16">
            <div className="inline-flex items-center justify-center p-3 md:p-4 bg-gradient-to-br from-primary/10 to-chart-1/10 rounded-3xl mb-4 md:mb-6 animate-bounce-gentle">
              <span className="text-4xl md:text-6xl">🍅</span>
            </div>
            <h1 className="bg-gradient-to-r from-primary to-chart-1 bg-clip-text text-transparent mb-3 md:mb-4 text-3xl md:text-5xl">
              Pomodoro Flow
            </h1>
            <p className="text-base md:text-xl text-muted-foreground max-w-2xl mx-auto px-4 md:px-0">
              Transform your productivity with beautifully designed focus sessions. 
              Make every minute count with the power of the Pomodoro Technique.
            </p>
          </div>

          {/* Desktop Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="hidden md:flex justify-center mb-8 md:mb-12">
              <TabsList className="grid grid-cols-4 bg-card/80 backdrop-blur-xl border border-border/50 p-3 rounded-3xl shadow-xl h-auto w-full max-w-2xl">
                <TabsTrigger 
                  value="timer" 
                  className="flex items-center justify-center space-x-2 px-3 py-3 rounded-2xl h-auto text-sm font-medium transition-all duration-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-chart-1 data-[state=active]:text-white data-[state=active]:shadow-lg hover:bg-muted/50"
                >
                  <TimerIcon className="w-5 h-5 shrink-0" />
                  <span className="text-sm">Timer</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="tasks" 
                  className="flex items-center justify-center space-x-2 px-3 py-3 rounded-2xl h-auto text-sm font-medium transition-all duration-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-chart-1 data-[state=active]:to-chart-2 data-[state=active]:text-white data-[state=active]:shadow-lg hover:bg-muted/50"
                >
                  <ListTodoIcon className="w-5 h-5 shrink-0" />
                  <span className="text-sm">Tasks</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="stats" 
                  className="flex items-center justify-center space-x-2 px-3 py-3 rounded-2xl h-auto text-sm font-medium transition-all duration-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-chart-2 data-[state=active]:to-chart-4 data-[state=active]:text-white data-[state=active]:shadow-lg hover:bg-muted/50"
                >
                  <BarChart3Icon className="w-5 h-5 shrink-0" />
                  <span className="text-sm">Stats</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="settings" 
                  className="flex items-center justify-center space-x-2 px-3 py-3 rounded-2xl h-auto text-sm font-medium transition-all duration-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-chart-3 data-[state=active]:to-chart-5 data-[state=active]:text-white data-[state=active]:shadow-lg hover:bg-muted/50"
                >
                  <SettingsIcon className="w-5 h-5 shrink-0" />
                  <span className="text-sm">Settings</span>
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="timer" className="space-y-8">
              <PomodoroTimer
                settings={timerSettings}
                tasks={tasks}
                selectedTaskId={selectedTaskId}
                onPomodoroComplete={handlePomodoroComplete}
                onPlaySound={playSound}
              />
            </TabsContent>

            <TabsContent value="tasks" className="space-y-8">
              <TaskManager
                tasks={tasks}
                selectedTaskId={selectedTaskId}
                onTaskAdd={handleTaskAdd}
                onTaskUpdate={handleTaskUpdate}
                onTaskDelete={handleTaskDelete}
                onTaskSelect={setSelectedTaskId}
              />
            </TabsContent>

            <TabsContent value="stats" className="space-y-8">
              <Statistics
                tasks={tasks}
                completedPomodoros={completedPomodoros}
              />
            </TabsContent>

            <TabsContent value="settings" className="space-y-8">
              <Settings
                settings={timerSettings}
                onSettingsUpdate={setTimerSettings}
                isDarkMode={isDarkMode}
                onThemeToggle={() => setIsDarkMode(!isDarkMode)}
                audioSettings={audioSettings}
                onAudioSettingsUpdate={setAudioSettings}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Mobile Navigation */}
      <MobileNavigation 
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <NotificationSound audioSettings={audioSettings} />
    </div>
  );
}