import { useEffect, useState } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { Dialog } from '@capacitor/dialog';

export const useCapacitorNotifications = () => {
  const [hasPermission, setHasPermission] = useState(false);

  useEffect(() => {
    checkAndRequestPermissions();
  }, []);

  const checkAndRequestPermissions = async () => {
    try {
      // Check notification permission
      const permStatus = await LocalNotifications.checkPermissions();
      
      if (permStatus.display === 'prompt' || permStatus.display === 'prompt-with-rationale') {
        const result = await LocalNotifications.requestPermissions();
        setHasPermission(result.display === 'granted');
      } else {
        setHasPermission(permStatus.display === 'granted');
      }
    } catch (error) {
      console.log('Notification permissions not available (web mode)');
      setHasPermission(false);
    }
  };

  const scheduleNotification = async (title: string, body: string, soundName?: string) => {
    try {
      await LocalNotifications.schedule({
        notifications: [
          {
            title,
            body,
            id: Date.now(),
            schedule: { at: new Date(Date.now() + 100) },
            sound: soundName || undefined,
            attachments: undefined,
            actionTypeId: '',
            extra: null,
          },
        ],
      });
    } catch (error) {
      console.log('Local notifications not available, using fallback');
      // Fallback to web notification
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, { body });
      }
    }
  };

  return { hasPermission, scheduleNotification, requestPermissions: checkAndRequestPermissions };
};

export const useCapacitorHaptics = () => {
  const vibrate = async (type: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error') => {
    try {
      if (type === 'success') {
        await Haptics.notification({ type: NotificationType.Success });
      } else if (type === 'warning') {
        await Haptics.notification({ type: NotificationType.Warning });
      } else if (type === 'error') {
        await Haptics.notification({ type: NotificationType.Error });
      } else {
        const style = 
          type === 'light' ? ImpactStyle.Light :
          type === 'medium' ? ImpactStyle.Medium :
          ImpactStyle.Heavy;
        await Haptics.impact({ style });
      }
    } catch (error) {
      console.log('Haptics not available');
      // Fallback to web vibration API
      if ('vibrate' in navigator) {
        const duration = type === 'light' ? 10 : type === 'medium' ? 20 : 50;
        navigator.vibrate(duration);
      }
    }
  };

  return { vibrate };
};

export const useCapacitorDialog = () => {
  const showAlert = async (title: string, message: string) => {
    try {
      await Dialog.alert({
        title,
        message,
      });
    } catch (error) {
      // Fallback to window.alert
      window.alert(`${title}\n\n${message}`);
    }
  };

  const showConfirm = async (title: string, message: string): Promise<boolean> => {
    try {
      const result = await Dialog.confirm({
        title,
        message,
        okButtonTitle: 'Confirm',
        cancelButtonTitle: 'Cancel',
      });
      return result.value;
    } catch (error) {
      // Fallback to window.confirm
      return window.confirm(`${title}\n\n${message}`);
    }
  };

  return { showAlert, showConfirm };
};
