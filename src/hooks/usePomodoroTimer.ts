import { useState, useEffect, useRef, useCallback } from 'react';
import { SessionType, TaskItem, PomodoroSession, TimerSettings, AppState, User } from '../types';
import { useNotification } from './useNotification';

const DEFAULT_SETTINGS: TimerSettings = {
  workDuration: 25 * 60,
  shortBreakDuration: 5 * 60,
  longBreakDuration: 15 * 60,
  sessionsUntilLongBreak: 4,
  soundEnabled: true
};

export const usePomodoroTimer = (currentUser: User | null) => {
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
    setState(prev => ({ ...prev, timeRemaining: remaining }));
    if (remaining <= 0) completeSession();
  }, []);

  const completeSession = useCallback(() => {
    setState(prev => {
      const isWorkSession = prev.currentSessionType === SessionType.WORK;
      const newCompleted = isWorkSession ? prev.completedSessions + 1 : prev.completedSessions;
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
        completedSessions: newCompleted,
        sessions: newSessions
      };
    });

    if (state.settings.soundEnabled) playSound(state.currentSessionType);
    const title = state.currentSessionType === SessionType.WORK ? 'Work Session Complete!' : 'Break Time Over!';
    const body = state.currentSessionType === SessionType.WORK ? 'Time for a break. Great job!' : 'Ready to get back to work?';
    scheduleNotification(title, body);

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, [state.currentSessionType, state.settings.soundEnabled, playSound, scheduleNotification]);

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
    const title = state.currentSessionType === SessionType.WORK ? 'Work Session Complete!' : 'Break Time Over!';
    const body = state.currentSessionType === SessionType.WORK ? 'Time for a break. Great job!' : 'Ready to get back to work?';
    scheduleNotification(title, body, sessionDurationRef.current);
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

  const nextSession = useCallback((wasSkipped: boolean = false) => {
    setState(prev => {
      const safeSessionsUntilLongBreak = Math.max(prev.settings.sessionsUntilLongBreak ?? 4, 2);
      const isWork = prev.currentSessionType === SessionType.WORK;

      let newSessionType: SessionType;
      let newCycle = prev.currentCycle;

      if (isWork) {
        // wasSkipped가 true이면 직접 계산, 아니면 미리 계산된 값 사용
        if (wasSkipped) {
          newSessionType = (prev.completedSessions > 0 && prev.completedSessions % safeSessionsUntilLongBreak === 0)
            ? SessionType.LONG_BREAK
            : SessionType.SHORT_BREAK;
        } else {
          // completeSession에서 미리 계산된 값 사용
          newSessionType = (prev as any).nextSessionType || SessionType.SHORT_BREAK;
        }
      } else {
        newSessionType = SessionType.WORK;
        if (prev.currentSessionType === SessionType.LONG_BREAK) newCycle += 1;
      }

      const duration = getCurrentDuration(prev.settings, newSessionType);

      return {
        ...prev,
        currentSessionType: newSessionType,
        currentCycle: newCycle,
        timeRemaining: duration,
        isActive: false,
        isSessionComplete: false,
        hasStartedSession: false,
        nextSessionType: undefined // 사용 후 초기화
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
    nextSession(true);
  }, [nextSession]);

  const resetCycle = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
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
    const safeSettings = {
      ...newSettings,
      sessionsUntilLongBreak: Math.max(newSettings.sessionsUntilLongBreak ?? 4, 2)
    };
    setState(prev => ({
      ...prev,
      settings: safeSettings,
      timeRemaining: prev.isActive ? prev.timeRemaining : getCurrentDuration(safeSettings, prev.currentSessionType)
    }));
    localStorage.setItem('pomodoro-settings', JSON.stringify(safeSettings));
  }, [getCurrentDuration]);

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
      currentTask: prev.currentTask || newTask
    }));
  }, []);

  const toggleTask = useCallback((id: string) => {
    setState(prev => {
      const updated = prev.tasks.map(task => task.id === id ? { ...task, isDone: !task.isDone } : task);
      const incomplete = updated.filter(t => !t.isDone);
      return {
        ...prev,
        tasks: updated,
        currentTask: incomplete.length > 0 ? incomplete[incomplete.length - 1] : null
      };
    });
  }, []);

  const removeTask = useCallback((id: string) => {
    setState(prev => {
      const filtered = prev.tasks.filter(t => t.id !== id);
      const incomplete = filtered.filter(t => !t.isDone);
      return {
        ...prev,
        tasks: filtered,
        currentTask: incomplete.length > 0 ? incomplete[incomplete.length - 1] : null
      };
    });
  }, []);

  const setCurrentTask = useCallback((title: string) => {
    setState(prev => ({
      ...prev,
      currentTask: prev.tasks.find(t => t.title === title) || null
    }));
  }, []);

  const reorderTasks = useCallback((reordered: TaskItem[]) => {
    const incomplete = reordered.filter(t => !t.isDone);
    setState(prev => ({
      ...prev,
      tasks: reordered,
      currentTask: incomplete.length > 0 ? incomplete[incomplete.length - 1] : null
    }));
  }, []);

  useEffect(() => {
    if (state.isSessionComplete && state.autoStartNext && !state.isActive) {
      const timer = setTimeout(() => {
        nextSession();
        startTimer();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [state.isSessionComplete, state.autoStartNext, state.isActive, nextSession, startTimer]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // LocalStorage persistence
  useEffect(() => {
    const savedSettings = localStorage.getItem('pomodoro-settings');
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings);
      if (!parsed.sessionsUntilLongBreak || parsed.sessionsUntilLongBreak < 2) {
        parsed.sessionsUntilLongBreak = 4;
        localStorage.setItem('pomodoro-settings', JSON.stringify(parsed));
      }
      setState(prev => ({
        ...prev,
        settings: parsed,
        timeRemaining: getCurrentDuration(parsed, SessionType.WORK)
      }));
    }

    const savedCompletedSessionsCount = localStorage.getItem('pomodoro-completed-sessions');
    if (savedCompletedSessionsCount) {
      const completedSessions = parseInt(savedCompletedSessionsCount, 10) || 0;
      setState(prev => ({ ...prev, completedSessions }));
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
  }, [requestPermission, getCurrentDuration]);

  useEffect(() => {
    localStorage.setItem('pomodoro-tasks', JSON.stringify(state.tasks));
  }, [state.tasks]);

  useEffect(() => {
    localStorage.setItem('pomodoro-sessions', JSON.stringify(state.sessions));
  }, [state.sessions]);

  useEffect(() => {
    localStorage.setItem('pomodoro-completed-sessions', JSON.stringify(state.completedSessions));
  }, [state.completedSessions]);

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