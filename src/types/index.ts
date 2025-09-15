export interface TaskItem {
  id: string;
  title: string;
  isDone: boolean;
  createdAt: Date;
}

export enum SessionType {
  WORK = 'work',
  SHORT_BREAK = 'shortBreak',
  LONG_BREAK = 'longBreak'
}

export interface PomodoroSession {
  id: string;
  date: Date;
  type: SessionType;
  duration: number; // in seconds
  task?: TaskItem;
}

export interface TimerSettings {
  workDuration: number; // in seconds
  shortBreakDuration: number; // in seconds
  longBreakDuration: number; // in seconds
  sessionsUntilLongBreak: number;
  soundEnabled: boolean; // enable/disable sound notifications
}

export interface AppState {
  isActive: boolean;
  timeRemaining: number;
  currentSessionType: SessionType;
  completedSessions: number;
  currentCycle: number;
  isSessionComplete: boolean;
  autoStartNext: boolean;
  hasStartedSession: boolean;
  tasks: TaskItem[];
  currentTask: TaskItem | null;
  sessions: PomodoroSession[];
  settings: TimerSettings;
  nextSessionType?: SessionType; // 추가된 속성
}

export type Theme = 'light' | 'dark' | 'system';

export interface User {
  id: string;
  name: string;
  email?: string;
  avatar?: string;
  createdAt: Date;
  lastActiveAt: Date;
}

export interface UserSession {
  userId: string;
  sessionId: string;
  startTime: Date;
  endTime?: Date;
  isActive: boolean;
}