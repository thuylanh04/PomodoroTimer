import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { TimerIcon, BellIcon, PaletteIcon, VolumeXIcon } from 'lucide-react';
import { TimerSettings } from './PomodoroTimer';

interface SettingsProps {
  settings: TimerSettings;
  onSettingsUpdate: (settings: TimerSettings) => void;
  isDarkMode: boolean;
  onThemeToggle: () => void;
  audioSettings: {
    enabled: boolean;
    volume: number;
    completionSound: string;
    startSound: string;
  };
  onAudioSettingsUpdate: (settings: any) => void;
}

export function Settings({ 
  settings, 
  onSettingsUpdate, 
  isDarkMode, 
  onThemeToggle,
  audioSettings,
  onAudioSettingsUpdate
}: SettingsProps) {
  const handleTimerSettingChange = (key: keyof TimerSettings, value: number | boolean) => {
    onSettingsUpdate({
      ...settings,
      [key]: value
    });
  };

  const handleAudioSettingChange = (key: string, value: any) => {
    onAudioSettingsUpdate({
      ...audioSettings,
      [key]: value
    });
  };

  const testSound = (soundType: 'completion' | 'start') => {
    const audio = new Audio();
    if (soundType === 'completion') {
      audio.src = `/sounds/${audioSettings.completionSound}`;
    } else {
      audio.src = `/sounds/${audioSettings.startSound}`;
    }
    audio.volume = audioSettings.volume / 100;
    audio.play().catch(() => {
      // Fallback to system beep or silence if audio files not available
      console.log('Audio playback failed - using fallback');
    });
  };

  return (
    <div className="space-y-6">
      <h2>Settings</h2>
      
      {/* Timer Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TimerIcon className="w-5 h-5" />
            <span>Timer Settings</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="pomodoro-duration">Pomodoro Duration (minutes)</Label>
              <Input
                id="pomodoro-duration"
                type="number"
                min="1"
                max="60"
                value={settings.pomodoroDuration}
                onChange={(e) => handleTimerSettingChange('pomodoroDuration', parseInt(e.target.value) || 25)}
              />
            </div>
            <div>
              <Label htmlFor="short-break-duration">Short Break (minutes)</Label>
              <Input
                id="short-break-duration"
                type="number"
                min="1"
                max="30"
                value={settings.shortBreakDuration}
                onChange={(e) => handleTimerSettingChange('shortBreakDuration', parseInt(e.target.value) || 5)}
              />
            </div>
            <div>
              <Label htmlFor="long-break-duration">Long Break (minutes)</Label>
              <Input
                id="long-break-duration"
                type="number"
                min="1"
                max="60"
                value={settings.longBreakDuration}
                onChange={(e) => handleTimerSettingChange('longBreakDuration', parseInt(e.target.value) || 15)}
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="long-break-interval">Long Break Interval (after X Pomodoros)</Label>
            <Input
              id="long-break-interval"
              type="number"
              min="2"
              max="10"
              value={settings.longBreakInterval}
              onChange={(e) => handleTimerSettingChange('longBreakInterval', parseInt(e.target.value) || 4)}
            />
          </div>
          
          <Separator />
          
          <div className="space-y-4">
            <h4>Auto-start Settings</h4>
            <div className="flex items-center justify-between">
              <Label htmlFor="auto-start-breaks">Auto-start breaks</Label>
              <Switch
                id="auto-start-breaks"
                checked={settings.autoStartBreaks}
                onCheckedChange={(checked) => handleTimerSettingChange('autoStartBreaks', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="auto-start-pomodoros">Auto-start Pomodoros</Label>
              <Switch
                id="auto-start-pomodoros"
                checked={settings.autoStartPomodoros}
                onCheckedChange={(checked) => handleTimerSettingChange('autoStartPomodoros', checked)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audio Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BellIcon className="w-5 h-5" />
            <span>Audio & Notifications</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <Label htmlFor="audio-enabled">Enable audio notifications</Label>
            <Switch
              id="audio-enabled"
              checked={audioSettings.enabled}
              onCheckedChange={(checked) => handleAudioSettingChange('enabled', checked)}
            />
          </div>
          
          {audioSettings.enabled && (
            <>
              <div>
                <Label htmlFor="volume">Volume ({audioSettings.volume}%)</Label>
                <Input
                  id="volume"
                  type="range"
                  min="0"
                  max="100"
                  value={audioSettings.volume}
                  onChange={(e) => handleAudioSettingChange('volume', parseInt(e.target.value))}
                  className="mt-2"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="completion-sound">Timer completion sound</Label>
                  <div className="flex items-center space-x-2 mt-1">
                    <Select
                      value={audioSettings.completionSound}
                      onValueChange={(value) => handleAudioSettingChange('completionSound', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bell.mp3">Bell</SelectItem>
                        <SelectItem value="chime.mp3">Chime</SelectItem>
                        <SelectItem value="notification.mp3">Notification</SelectItem>
                        <SelectItem value="success.mp3">Success</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => testSound('completion')}
                    >
                      Test
                    </Button>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="start-sound">Timer start sound</Label>
                  <div className="flex items-center space-x-2 mt-1">
                    <Select
                      value={audioSettings.startSound}
                      onValueChange={(value) => handleAudioSettingChange('startSound', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="click.mp3">Click</SelectItem>
                        <SelectItem value="start.mp3">Start</SelectItem>
                        <SelectItem value="beep.mp3">Beep</SelectItem>
                        <SelectItem value="none">None</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => testSound('start')}
                    >
                      Test
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Appearance Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <PaletteIcon className="w-5 h-5" />
            <span>Appearance</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="dark-mode">Dark mode</Label>
              <p className="text-sm text-muted-foreground">Switch between light and dark themes</p>
            </div>
            <Switch
              id="dark-mode"
              checked={isDarkMode}
              onCheckedChange={onThemeToggle}
            />
          </div>
        </CardContent>
      </Card>

      {/* Motivational Messages */}
      <Card>
        <CardHeader>
          <CardTitle>Motivational Messages</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <h4>Pomodoro Completion Messages</h4>
              <p className="text-sm text-muted-foreground mt-1">
                "Great work! You've completed another focused session. Time for a well-deserved break!"
              </p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <h4>Break End Messages</h4>
              <p className="text-sm text-muted-foreground mt-1">
                "Break time's over! Ready to tackle your next task with renewed focus?"
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reset Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-destructive">Reset Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Reset all settings to their default values. This action cannot be undone.
          </p>
          <Button 
            variant="destructive"
            onClick={() => {
              onSettingsUpdate({
                pomodoroDuration: 25,
                shortBreakDuration: 5,
                longBreakDuration: 15,
                autoStartBreaks: false,
                autoStartPomodoros: false,
                longBreakInterval: 4
              });
              onAudioSettingsUpdate({
                enabled: true,
                volume: 50,
                completionSound: 'bell.mp3',
                startSound: 'click.mp3'
              });
            }}
          >
            Reset to Defaults
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}