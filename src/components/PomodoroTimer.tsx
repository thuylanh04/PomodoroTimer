import React, { useState, useEffect, useCallback } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { SegmentedButton, SegmentedButtonItem } from './ui/segmented-button';
import { PlayIcon, PauseIcon, SquareIcon, SkipForwardIcon, SparklesIcon } from 'lucide-react';
import { useCapacitorNotifications, useCapacitorHaptics } from '../hooks/useCapacitor';

export type TimerType = 'pomodoro' | 'shortBreak' | 'longBreak';

export interface TimerSettings {
  pomodoroDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  autoStartBreaks: boolean;
  autoStartPomodoros: boolean;
  longBreakInterval: number;
}

interface PomodoroTimerProps {
  settings: TimerSettings;
  tasks: Array<{ id: string; title: string; completed: boolean; pomodoros: number }>;
  selectedTaskId: string | null;
  onPomodoroComplete: (taskId: string | null) => void;
  onPlaySound: (type: 'complete' | 'start') => void;
}

export function PomodoroTimer({ 
  settings, 
  tasks, 
  selectedTaskId, 
  onPomodoroComplete, 
  onPlaySound 
}: PomodoroTimerProps) {
  const [timerType, setTimerType] = useState<TimerType>('pomodoro');
  const [timeLeft, setTimeLeft] = useState(settings.pomodoroDuration * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [completedPomodoros, setCompletedPomodoros] = useState(0);
  
  // Capacitor integrations
  const { scheduleNotification } = useCapacitorNotifications();
  const { vibrate } = useCapacitorHaptics();

  const getDuration = useCallback((type: TimerType) => {
    switch (type) {
      case 'pomodoro':
        return settings.pomodoroDuration * 60;
      case 'shortBreak':
        return settings.shortBreakDuration * 60;
      case 'longBreak':
        return settings.longBreakDuration * 60;
    }
  }, [settings]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getNextTimerType = useCallback(() => {
    if (timerType === 'pomodoro') {
      const isLongBreak = (completedPomodoros + 1) % settings.longBreakInterval === 0;
      return isLongBreak ? 'longBreak' : 'shortBreak';
    }
    return 'pomodoro';
  }, [timerType, completedPomodoros, settings.longBreakInterval]);

  const startNextSession = useCallback(() => {
    const nextType = getNextTimerType();
    setTimerType(nextType);
    setTimeLeft(getDuration(nextType));
    
    const shouldAutoStart = nextType === 'pomodoro' ? settings.autoStartPomodoros : settings.autoStartBreaks;
    setIsRunning(shouldAutoStart);
    
    if (shouldAutoStart) {
      onPlaySound('start');
    }
  }, [getNextTimerType, getDuration, settings, onPlaySound]);

  useEffect(() => {
    setTimeLeft(getDuration(timerType));
  }, [getDuration, timerType]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      onPlaySound('complete');
      
      // Capacitor: Send notification and haptic feedback
      const sessionName = timerType === 'pomodoro' ? 'Focus Session' : 
                         timerType === 'shortBreak' ? 'Short Break' : 'Long Break';
      scheduleNotification(
        `${sessionName} Complete! 🎉`,
        timerType === 'pomodoro' 
          ? 'Great work! Time for a break.' 
          : 'Break is over. Ready to focus?'
      );
      vibrate('success');
      
      if (timerType === 'pomodoro') {
        setCompletedPomodoros(prev => prev + 1);
        onPomodoroComplete(selectedTaskId);
      }
      
      // Auto-start next session after a brief delay
      setTimeout(() => {
        startNextSession();
      }, 1000);
    }
    
    return () => clearInterval(interval);
  }, [isRunning, timeLeft, timerType, selectedTaskId, onPomodoroComplete, onPlaySound, startNextSession, scheduleNotification, vibrate]);

  const handleStart = () => {
    setIsRunning(true);
    onPlaySound('start');
    vibrate('light'); // Haptic feedback on start
  };

  const handlePause = () => {
    setIsRunning(false);
    vibrate('light'); // Haptic feedback on pause
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(getDuration(timerType));
  };

  const handleSkip = () => {
    setIsRunning(false);
    setTimeLeft(0);
  };

  const handleTimerTypeChange = (type: TimerType) => {
    setTimerType(type);
    setTimeLeft(getDuration(type));
    setIsRunning(false);
  };

  const progress = ((getDuration(timerType) - timeLeft) / getDuration(timerType)) * 100;
  const selectedTask = tasks.find(task => task.id === selectedTaskId);

  const getTimerGradient = () => {
    switch (timerType) {
      case 'pomodoro':
        return 'from-primary to-chart-1';
      case 'shortBreak':
        return 'from-chart-2 to-chart-4';
      case 'longBreak':
        return 'from-chart-3 to-chart-5';
    }
  };

  const getTimerIcon = () => {
    return timerType === 'pomodoro' ? '🍅' : '☕';
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="border-0 bg-gradient-to-br from-card/90 to-card/50 backdrop-blur-xl shadow-2xl rounded-3xl overflow-hidden">
        <CardHeader className="text-center pb-8 pt-12">
          <div className="flex items-center justify-center mb-6">
            <div className={`p-6 rounded-full bg-gradient-to-br ${getTimerGradient()} shadow-lg animate-pulse-slow`}>
              <span className="text-4xl">{getTimerIcon()}</span>
            </div>
          </div>
          
          <CardTitle className="text-3xl mb-6 bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
            {timerType === 'pomodoro' ? 'Focus Time' : 
             timerType === 'shortBreak' ? 'Short Break' : 'Long Break'}
          </CardTitle>
          
          <Select value={timerType} onValueChange={handleTimerTypeChange}>
            <SelectTrigger className="w-full max-w-xs mx-auto h-14 rounded-2xl border-2 border-border/50 bg-muted/30 backdrop-blur">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-2xl border-0 bg-card/95 backdrop-blur-xl shadow-2xl">
              <SelectItem value="pomodoro" className="rounded-xl py-3">🍅 Pomodoro Session</SelectItem>
              <SelectItem value="shortBreak" className="rounded-xl py-3">☕ Short Break</SelectItem>
              <SelectItem value="longBreak" className="rounded-xl py-3">🌴 Long Break</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        
        <CardContent className="space-y-10 pb-12">
          {/* Timer Display */}
          <div className="text-center space-y-8">
            <div className="relative">
              <div className={`text-8xl font-mono bg-gradient-to-br ${getTimerGradient()} bg-clip-text text-transparent filter drop-shadow-lg`}>
                {formatTime(timeLeft)}
              </div>
              {isRunning && (
                <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 to-chart-1/20 rounded-full blur-xl animate-pulse" />
              )}
            </div>
            
            <div className="space-y-4">
              <Progress 
                value={progress} 
                className={`w-full h-4 bg-muted/50 rounded-full overflow-hidden`}
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>0:00</span>
                <span>{formatTime(getDuration(timerType))}</span>
              </div>
            </div>
          </div>
          
          {/* Current Task Display */}
          {selectedTask && timerType === 'pomodoro' && (
            <div className="bg-gradient-to-r from-muted/50 to-accent/30 rounded-3xl p-6 border border-border/50">
              <div className="flex items-center space-x-3 mb-2">
                <SparklesIcon className="w-5 h-5 text-primary" />
                <p className="text-sm font-medium text-muted-foreground">Currently working on</p>
              </div>
              <p className="text-lg font-medium">{selectedTask.title}</p>
            </div>
          )}
          
          {/* Control Buttons */}
          <div className="flex justify-center px-4">
            <SegmentedButton className="bg-card/80 backdrop-blur-xl border border-border/50 shadow-xl w-full max-w-lg sm:w-auto segmented-button-container flex-col sm:flex-row gap-1 sm:gap-0">
              {!isRunning ? (
                <SegmentedButtonItem
                  onClick={handleStart}
                  active={true}
                  className={`bg-gradient-to-r ${getTimerGradient()} text-white hover:shadow-lg hover:scale-[1.02] transition-all duration-300 border-0 min-w-0 sm:min-w-[140px] segmented-button-item`}
                  data-active="true"
                >
                  <PlayIcon className="w-5 h-5 mr-2" />
                  <span className="font-medium">Start Focus</span>
                </SegmentedButtonItem>
              ) : (
                <SegmentedButtonItem
                  onClick={handlePause}
                  active={true}
                  className="bg-orange-500 text-white hover:bg-orange-600 hover:shadow-lg hover:scale-[1.02] transition-all duration-300 border-0 min-w-0 sm:min-w-[140px] segmented-button-item"
                  data-active="true"
                >
                  <PauseIcon className="w-5 h-5 mr-2" />
                  <span className="font-medium">Pause</span>
                </SegmentedButtonItem>
              )}
              
              <SegmentedButtonItem
                onClick={handleReset}
                className="hover:bg-muted/60 hover:scale-[1.02] transition-all duration-300 min-w-0 sm:min-w-[120px] segmented-button-item"
              >
                <SquareIcon className="w-4 h-4 mr-2" />
                <span className="font-medium">Reset</span>
              </SegmentedButtonItem>
              
              <SegmentedButtonItem
                onClick={handleSkip}
                className="hover:bg-muted/60 hover:scale-[1.02] transition-all duration-300 min-w-0 sm:min-w-[120px] segmented-button-item"
              >
                <SkipForwardIcon className="w-4 h-4 mr-2" />
                <span className="font-medium">Skip</span>
              </SegmentedButtonItem>
            </SegmentedButton>
          </div>
          
          {/* Session Info */}
          <div className="grid grid-cols-2 gap-6">
            <div className="text-center p-4 bg-gradient-to-br from-primary/10 to-chart-1/10 rounded-2xl">
              <p className="text-2xl font-bold bg-gradient-to-r from-primary to-chart-1 bg-clip-text text-transparent">
                {completedPomodoros}
              </p>
              <p className="text-sm text-muted-foreground">Completed Today</p>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-chart-2/10 to-chart-4/10 rounded-2xl">
              <p className="text-sm text-muted-foreground mb-1">Next Session</p>
              <p className="font-medium">
                {getNextTimerType() === 'pomodoro' ? '🍅 Focus Time' : 
                 getNextTimerType() === 'shortBreak' ? '☕ Short Break' : '🌴 Long Break'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}