import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings, BarChart3, Calendar, User, LogOut } from 'lucide-react';
import { usePomodoroTimer } from './hooks/usePomodoroTimer';
import { useTheme } from './hooks/useTheme';
import { useAuth } from './hooks/useAuth';
import { SessionType } from './types';

// Components
import TimerDisplay from './components/TimerDisplay';
import TaskManager from './components/TaskManager';
import ControlButtons from './components/ControlButtons';
import SessionCompleteModal from './components/SessionCompleteModal';
import ProgressInfo from './components/ProgressInfo';
import SettingsModal from './components/SettingsModal';
import StatisticsModal from './components/StatisticsModal';
import CalendarView from './components/CalendarView';
import DayDetailModal from './components/DayDetailModal';
import UserSelector from './components/UserSelector';
import FeedbackButton from './components/FeedbackButton';

function App() {
  const [showSettings, setShowSettings] = useState(false);
  const [showStatistics, setShowStatistics] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showDayDetail, setShowDayDetail] = useState(false);
  const [showUserSelector, setShowUserSelector] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [countdownToNext, setCountdownToNext] = useState(0);
  const [sessionCompletedAt, setSessionCompletedAt] = useState<Date | null>(null);

  const { 
    currentUser, 
    users, 
    isLoading: authLoading,
    createUser, 
    loginUser, 
    logoutUser, 
    deleteUser, 
    updateUser 
  } = useAuth();

  const {
    isActive,
    timeRemaining,
    currentSessionType,
    completedSessions,
    currentCycle,
    isSessionComplete,
    autoStartNext,
    hasStartedSession,
    tasks,
    currentTask,
    sessions,
    settings,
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
    getCurrentDuration,
    isWorkTime
  } = usePomodoroTimer(currentUser);

  const { theme, setTheme } = useTheme();

  // Calculate progress
  const progress = 1.0 - (timeRemaining / getCurrentDuration());

  // Update countdown for auto-start
  useEffect(() => {
    const interval = setInterval(() => {
      if (isSessionComplete && !isActive) {
        if (sessionCompletedAt) {
          const elapsed = Math.floor((Date.now() - sessionCompletedAt.getTime()) / 1000);
          const remaining = Math.max(0, 3 - elapsed);
          setCountdownToNext(remaining);

          if (remaining === 0 && autoStartNext) {
            nextSession(false); // Not skipped
            startTimer();
          }
        }
      } else {
        setCountdownToNext(0);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isSessionComplete, isActive, sessionCompletedAt, autoStartNext, nextSession, startTimer]);

  // Track session completion
  useEffect(() => {
    if (isSessionComplete) {
      setSessionCompletedAt(new Date());
    } else {
      setSessionCompletedAt(null);
    }
  }, [isSessionComplete]);

  const handleSkipWait = () => {
    nextSession(true); // Skipped
    if (autoStartNext) {
      startTimer();
    }
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    setShowDayDetail(true);
  };

  const handleCreateUser = (name: string, email?: string) => {
    createUser(name, email);
    setShowUserSelector(false);
  };

  const handleSelectUser = (userId: string) => {
    loginUser(userId);
    setShowUserSelector(false);
  };

  const handleLogout = () => {
    logoutUser();
    setShowUserSelector(true);
  };

  // Show user selector if no user is logged in
  useEffect(() => {
    if (!authLoading && !currentUser) {
      setShowUserSelector(true);
    }
  }, [authLoading, currentUser]);

  // Show loading screen while auth is loading
  if (authLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors">
      {/* Feedback Button */}
      <FeedbackButton />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Pomodoro Timer
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Cycle {currentCycle}
          </p>
          {currentUser && (
            <div className="flex items-center justify-center space-x-2 mt-2">
              <User size={16} className="text-gray-500 dark:text-gray-400" />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {currentUser.name}
              </span>
            </div>
          )}
        </motion.div>

        {/* Navigation */}
        <div className="flex justify-end space-x-4 mb-8">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowCalendar(true)}
            className="p-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 
                       rounded-full transition-colors"
            title="Calendar View"
          >
            <Calendar size={20} className="text-gray-600 dark:text-gray-400" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowStatistics(true)}
            className="p-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 
                       rounded-full transition-colors"
            title="Statistics"
          >
            <BarChart3 size={20} className="text-gray-600 dark:text-gray-400" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowSettings(true)}
            className="p-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 
                       rounded-full transition-colors"
            title="Settings"
          >
            <Settings size={20} className="text-gray-600 dark:text-gray-400" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowUserSelector(true)}
            className="p-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 
                       rounded-full transition-colors"
            title="Switch User"
          >
            <User size={20} className="text-gray-600 dark:text-gray-400" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleLogout}
            className="p-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 
                       rounded-full transition-colors"
            title="Logout"
          >
            <LogOut size={20} className="text-gray-600 dark:text-gray-400" />
          </motion.button>
        </div>

        {/* Main Content */}
        <div className="max-w-2xl mx-auto space-y-8">
          {/* Task Manager */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <TaskManager
              tasks={tasks}
              currentTask={currentTask}
              onAddTask={addTask}
              onToggleTask={toggleTask}
              onRemoveTask={removeTask}
              onSetCurrentTask={setCurrentTask}
              onReorderTasks={reorderTasks}
            />
          </motion.div>

          {/* Timer Display */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <TimerDisplay
              timeRemaining={timeRemaining}
              sessionType={currentSessionType}
              isActive={isActive}
              currentTask={currentTask?.title}
              progress={progress}
            />
          </motion.div>

          {/* Control Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <ControlButtons
              isActive={isActive}
              hasStartedSession={hasStartedSession}
              onStart={startTimer}
              onPause={pauseTimer}
              onReset={resetTimer}
              onSkip={skipToNext}
              onResetCycle={resetCycle}
            />
          </motion.div>

          {/* Progress Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <ProgressInfo
              completedSessions={completedSessions}
              autoStartNext={autoStartNext}
              onToggleAutoStart={toggleAutoStart}
            />
          </motion.div>
        </div>
      </div>

      {/* Modals */}
      <SessionCompleteModal
        isVisible={isSessionComplete && countdownToNext > 0}
        countdown={countdownToNext}
        onSkipWait={handleSkipWait}
      />

      <SettingsModal
        isVisible={showSettings}
        onClose={() => setShowSettings(false)}
        currentSettings={settings}
        currentTheme={theme}
        onUpdateSettings={updateSettings}
        onUpdateTheme={setTheme}
      />

      <StatisticsModal
        isVisible={showStatistics}
        onClose={() => setShowStatistics(false)}
        sessions={sessions}
      />

      <CalendarView
        isVisible={showCalendar}
        onClose={() => setShowCalendar(false)}
        sessions={sessions}
        onDateClick={handleDateClick}
      />

      <DayDetailModal
        isVisible={showDayDetail}
        onClose={() => setShowDayDetail(false)}
        date={selectedDate || new Date()}
        sessions={sessions}
      />

      {showUserSelector && (
        <UserSelector
          users={users}
          currentUser={currentUser}
          onCreateUser={handleCreateUser}
          onSelectUser={handleSelectUser}
          onDeleteUser={deleteUser}
          onUpdateUser={updateUser}
        />
      )}
    </div>
  );
}

export default App;
