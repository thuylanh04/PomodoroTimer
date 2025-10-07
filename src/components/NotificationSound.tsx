import { useEffect } from 'react';

interface NotificationSoundProps {
  audioSettings: {
    enabled: boolean;
    volume: number;
    completionSound: string;
    startSound: string;
  };
}

export function NotificationSound({ audioSettings }: NotificationSoundProps) {
  const playSound = (type: 'complete' | 'start') => {
    if (!audioSettings.enabled) return;

    try {
      const audio = new Audio();
      
      if (type === 'complete') {
        // Use a simple beep for completion
        audio.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBz2a2/LNeSsFJn/M8dyXPwoUYbjo7K1aFw==';
      } else {
        // Use a simple click for start
        audio.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBz2a2/LNeSsFJn/M8dyXPwoUYbjo7K1aFw==';
      }
      
      audio.volume = audioSettings.volume / 100;
      audio.play().catch(() => {
        // Fallback notification for browsers that block audio
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(type === 'complete' ? 'Pomodoro Complete!' : 'Timer Started');
        }
      });
    } catch (error) {
      console.log('Audio playback failed');
    }
  };

  // Request notification permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  return null;
}