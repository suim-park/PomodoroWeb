import { useState, useEffect, useRef, useCallback } from 'react';
import { SessionType, TaskItem, PomodoroSession, TimerSettings, AppState } from '../types';
import { useNotification } from './useNotification';

const DEFAULT_SETTINGS: TimerSettings = {
  workDuration: 25 * 60, // 25 minutes
  shortBreakDuration: 5 * 60, // 5 minutes
  longBreakDuration: 15 * 60, // 15 minutes
  sessionsUntilLongBreak: 4,
  soundEnabled: true // enable sound notifications by default
};

export const usePomodoroTimer = () => {
  const [state, setState] = useState<AppState>({
    isActive: false,
    timeRemaining: DEFAULT_SETTINGS.workDuration,
    currentSessionType: SessionType.WORK,
    completedSessions: 0,
    currentCycle: 1,
    isSessionComplete: false,
    autoStartNext: false,
    hasStartedSession: false,
    tasks: [],
    currentTask: null,
    sessions: [],
    settings: DEFAULT_SETTINGS
  });

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<Date | null>(null);
  const sessionDurationRef = useRef<number>(0);
  const { requestPermission, scheduleNotification, playSound } = useNotification();

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('pomodoro-settings');
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      setState(prev => ({
        ...prev,
        settings,
        timeRemaining: getCurrentDuration(settings, SessionType.WORK)
      }));
    }

    const savedTasks = localStorage.getItem('pomodoro-tasks');
    if (savedTasks) {
      const tasks = JSON.parse(savedTasks).map((task: any) => ({
        ...task,
        createdAt: new Date(task.createdAt)
      }));
      setState(prev => ({ ...prev, tasks }));
    }

    const savedSessions = localStorage.getItem('pomodoro-sessions');
    if (savedSessions) {
      const sessions = JSON.parse(savedSessions).map((session: any) => ({
        ...session,
        date: new Date(session.date),
        task: session.task ? { ...session.task, createdAt: new Date(session.task.createdAt) } : undefined
      }));
      setState(prev => ({ ...prev, sessions }));
    }

    requestPermission();
  }, [requestPermission]);

  // Save tasks to localStorage whenever tasks change
  useEffect(() => {
    localStorage.setItem('pomodoro-tasks', JSON.stringify(state.tasks));
  }, [state.tasks]);

  // Save sessions to localStorage whenever sessions change
  useEffect(() => {
    localStorage.setItem('pomodoro-sessions', JSON.stringify(state.sessions));
  }, [state.sessions]);

  const getCurrentDuration = useCallback((settings: TimerSettings, sessionType: SessionType): number => {
    switch (sessionType) {
      case SessionType.WORK:
        return settings.workDuration;
      case SessionType.SHORT_BREAK:
        return settings.shortBreakDuration;
      case SessionType.LONG_BREAK:
        return settings.longBreakDuration;
      default:
        return settings.workDuration;
    }
  }, []);

  const updateCountdown = useCallback(() => {
    if (!startTimeRef.current) return;

    const elapsed = (Date.now() - startTimeRef.current.getTime()) / 1000;
    const remaining = Math.max(sessionDurationRef.current - elapsed, 0);

    setState(prev => ({
      ...prev,
      timeRemaining: remaining
    }));

    if (remaining <= 0) {
      completeSession();
    }
  }, []);

  const completeSession = useCallback(() => {
    setState(prev => {
      const newSession: PomodoroSession = {
        id: Date.now().toString(),
        date: startTimeRef.current || new Date(),
        type: prev.currentSessionType,
        duration: sessionDurationRef.current,
        task: prev.currentTask || undefined
      };

      const newSessions = [...prev.sessions, newSession];

      return {
        ...prev,
        isActive: false,
        timeRemaining: 0,
        isSessionComplete: true,
        sessions: newSessions
        // Don't increment completedSessions here - it will be handled in nextSession
      };
    });

    // Play sound and show notification (only if sound is enabled)
    if (state.settings.soundEnabled) {
      playSound(state.currentSessionType);
    }
    
    const notificationTitle = state.currentSessionType === SessionType.WORK 
      ? 'Work Session Complete!' 
      : 'Break Time Over!';
    const notificationBody = state.currentSessionType === SessionType.WORK 
      ? 'Time for a break. Great job!' 
      : 'Ready to get back to work?';

    scheduleNotification(notificationTitle, notificationBody);

    // Clear timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, [state.currentSessionType, playSound, scheduleNotification]);

  const startTimer = useCallback(() => {
    if (state.isActive) return;

    startTimeRef.current = new Date();
    sessionDurationRef.current = getCurrentDuration(state.settings, state.currentSessionType);
    
    setState(prev => ({
      ...prev,
      isActive: true,
      timeRemaining: sessionDurationRef.current,
      hasStartedSession: true,
      isSessionComplete: false
    }));

    timerRef.current = setInterval(updateCountdown, 1000);

    // Schedule notification
    const notificationTitle = state.currentSessionType === SessionType.WORK 
      ? 'Work Session Complete!' 
      : 'Break Time Over!';
    const notificationBody = state.currentSessionType === SessionType.WORK 
      ? 'Time for a break. Great job!' 
      : 'Ready to get back to work?';

    scheduleNotification(notificationTitle, notificationBody, sessionDurationRef.current);
  }, [state.isActive, state.currentSessionType, state.settings, getCurrentDuration, updateCountdown, scheduleNotification]);

  const pauseTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    setState(prev => ({ ...prev, isActive: false }));
  }, []);

  const resetTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    const duration = getCurrentDuration(state.settings, state.currentSessionType);
    setState(prev => ({
      ...prev,
      isActive: false,
      timeRemaining: duration,
      hasStartedSession: false,
      isSessionComplete: false
    }));
    
    startTimeRef.current = null;
  }, [state.settings, state.currentSessionType, getCurrentDuration]);

  const nextSession = useCallback((isSkipped: boolean = false) => {
    setState(prev => {
      let newSessionType: SessionType;
      let newCycle = prev.currentCycle;
      let newCompletedSessions = prev.completedSessions;

      switch (prev.currentSessionType) {
        case SessionType.WORK:
          // Only increment completed sessions if the work session was actually completed (not skipped)
          if (!isSkipped) {
            newCompletedSessions = prev.completedSessions + 1;
          }
          // Check if it's time for long break based on completed sessions
          if (newCompletedSessions % prev.settings.sessionsUntilLongBreak === 0) {
            newSessionType = SessionType.LONG_BREAK;
          } else {
            newSessionType = SessionType.SHORT_BREAK;
          }
          break;
        case SessionType.SHORT_BREAK:
          // Short break completed, go back to work
          newSessionType = SessionType.WORK;
          break;
        case SessionType.LONG_BREAK:
          // Long break completed, go back to work and increment cycle
          newSessionType = SessionType.WORK;
          newCycle += 1;
          break;
        default:
          newSessionType = SessionType.WORK;
          break;
      }

      const duration = getCurrentDuration(prev.settings, newSessionType);

      return {
        ...prev,
        currentSessionType: newSessionType,
        currentCycle: newCycle,
        completedSessions: newCompletedSessions,
        timeRemaining: duration,
        isActive: false,
        isSessionComplete: false,
        hasStartedSession: false
      };
    });

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    startTimeRef.current = null;
  }, [getCurrentDuration]);

  const skipToNext = useCallback(() => {
    setState(prev => ({ ...prev, isSessionComplete: false }));
    nextSession(true); // Pass true to indicate this is a skipped session
  }, [nextSession]);

  const resetCycle = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    setState(prev => ({
      ...prev,
      completedSessions: 0,
      currentCycle: 1,
      currentSessionType: SessionType.WORK,
      timeRemaining: getCurrentDuration(prev.settings, SessionType.WORK),
      isActive: false,
      isSessionComplete: false,
      hasStartedSession: false
    }));
    
    startTimeRef.current = null;
  }, [getCurrentDuration]);

  const toggleAutoStart = useCallback(() => {
    setState(prev => ({ ...prev, autoStartNext: !prev.autoStartNext }));
  }, []);

  const updateSettings = useCallback((newSettings: TimerSettings) => {
    setState(prev => ({
      ...prev,
      settings: newSettings,
      timeRemaining: prev.isActive ? prev.timeRemaining : getCurrentDuration(newSettings, prev.currentSessionType)
    }));
    localStorage.setItem('pomodoro-settings', JSON.stringify(newSettings));
  }, [getCurrentDuration]);

  // Task management
  const addTask = useCallback((title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;

    const newTask: TaskItem = {
      id: Date.now().toString(),
      title: trimmed,
      isDone: false,
      createdAt: new Date()
    };

    setState(prev => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
      currentTask: prev.currentTask || newTask // Only set as current if no current task exists
    }));
  }, []);

  const toggleTask = useCallback((id: string) => {
    setState(prev => {
      const updatedTasks = prev.tasks.map(task =>
        task.id === id ? { ...task, isDone: !task.isDone } : task
      );

      // Get all incomplete tasks
      const incompleteTasks = updatedTasks.filter(task => !task.isDone);
      
      let newCurrentTask = null;
      
      if (incompleteTasks.length > 0) {
        // If there are incomplete tasks, set the last one as current focus
        newCurrentTask = incompleteTasks[incompleteTasks.length - 1];
      } else {
        // If all tasks are completed, no current focus
        newCurrentTask = null;
      }

      return {
        ...prev,
        tasks: updatedTasks,
        currentTask: newCurrentTask
      };
    });
  }, []);

    const removeTask = useCallback((id: string) => {
    setState(prev => {
      const newTasks = prev.tasks.filter(task => task.id !== id);
      
      // Get all incomplete tasks after removal
      const incompleteTasks = newTasks.filter(task => !task.isDone);
      
      let newCurrentTask = null;
      
      if (incompleteTasks.length > 0) {
        // If there are incomplete tasks, set the last one as current focus
        newCurrentTask = incompleteTasks[incompleteTasks.length - 1];
      } else {
        // If no incomplete tasks, no current focus
        newCurrentTask = null;
      }
      
      return {
        ...prev,
        tasks: newTasks,
        currentTask: newCurrentTask
      };
    });
  }, []);

  const setCurrentTask = useCallback((title: string) => {
    setState(prev => {
      const task = prev.tasks.find(t => t.title === title);
      return {
        ...prev,
        currentTask: task || null
      };
    });
  }, []);

  const reorderTasks = useCallback((reorderedTasks: TaskItem[]) => {
    setState(prev => {
      // Always set the last (bottom) incomplete task as current focus
      const incompleteTasks = reorderedTasks.filter(task => !task.isDone);
      const newCurrentTask = incompleteTasks.length > 0 ? incompleteTasks[incompleteTasks.length - 1] : null;
      
      return { 
        ...prev, 
        tasks: reorderedTasks,
        currentTask: newCurrentTask
      };
    });
  }, []);

  // Auto-start next session when countdown reaches 0
  useEffect(() => {
    if (state.isSessionComplete && state.autoStartNext && !state.isActive) {
      const timer = setTimeout(() => {
        nextSession();
        startTimer();
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [state.isSessionComplete, state.autoStartNext, state.isActive, nextSession, startTimer]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  return {
    ...state,
    startTimer,
    pauseTimer,
    resetTimer,
    nextSession,
    skipToNext,
    resetCycle,
    toggleAutoStart,
    updateSettings,
    addTask,
    toggleTask,
    removeTask,
    setCurrentTask,
    reorderTasks,
    getCurrentDuration: () => getCurrentDuration(state.settings, state.currentSessionType),
    isWorkTime: state.currentSessionType === SessionType.WORK
  };
};
