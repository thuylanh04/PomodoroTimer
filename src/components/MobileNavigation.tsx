"use client";

import React from 'react';
import { TimerIcon, ListTodoIcon, BarChart3Icon, SettingsIcon } from 'lucide-react';
import { cn } from './ui/utils';

interface MobileNavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const navigationItems = [
  {
    id: 'timer',
    label: 'Timer',
    icon: TimerIcon,
    gradient: 'from-primary to-chart-1',
    activeColor: 'bg-gradient-to-r from-primary to-chart-1',
  },
  {
    id: 'tasks',
    label: 'Tasks',
    icon: ListTodoIcon,
    gradient: 'from-chart-1 to-chart-2',
    activeColor: 'bg-gradient-to-r from-chart-1 to-chart-2',
  },
  {
    id: 'stats',
    label: 'Stats',
    icon: BarChart3Icon,
    gradient: 'from-chart-2 to-chart-4',
    activeColor: 'bg-gradient-to-r from-chart-2 to-chart-4',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: SettingsIcon,
    gradient: 'from-chart-3 to-chart-5',
    activeColor: 'bg-gradient-to-r from-chart-3 to-chart-5',
  },
];

export function MobileNavigation({ activeTab, onTabChange }: MobileNavigationProps) {
  return (
    <>
      {/* Bottom spacing for content */}
      <div className="h-24 md:hidden" />
      
      {/* Fixed bottom navigation */}
      <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
        <div className="mobile-nav-container">
          <div className="flex items-center justify-around px-2 py-2 safe-area-pb">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={cn(
                    "mobile-nav-button flex flex-col items-center justify-center p-2 min-w-0 flex-1 rounded-2xl",
                    "hover:bg-muted/30",
                    isActive && "mobile-nav-active"
                  )}
                >
                  <div
                    className={cn(
                      "mobile-nav-icon flex items-center justify-center w-11 h-11 rounded-2xl mb-1.5 transition-all duration-300",
                      isActive
                        ? `${item.activeColor} text-white shadow-xl`
                        : "bg-muted/40 text-muted-foreground hover:bg-muted/60"
                    )}
                  >
                    <Icon className={cn(
                      "transition-all duration-300",
                      isActive ? "w-5 h-5" : "w-4 h-4"
                    )} />
                  </div>
                  <span
                    className={cn(
                      "text-xs font-medium transition-all duration-300 leading-tight",
                      isActive 
                        ? "text-foreground scale-105 font-semibold" 
                        : "text-muted-foreground"
                    )}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}