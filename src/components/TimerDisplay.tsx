import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SessionType } from '../types';

interface TimerDisplayProps {
  timeRemaining: number;
  sessionType: SessionType;
  isActive: boolean;
  currentTask?: string;
  progress: number;
}

const TimerDisplay: React.FC<TimerDisplayProps> = ({
  timeRemaining,
  sessionType,
  isActive,
  currentTask,
  progress
}) => {
  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getSessionTypeColor = (): string => {
    switch (sessionType) {
      case SessionType.WORK:
        return '#ef4444'; // red-500
      case SessionType.SHORT_BREAK:
        return '#22c55e'; // green-500
      case SessionType.LONG_BREAK:
        return '#3b82f6'; // blue-500
      default:
        return '#ef4444';
    }
  };

  const getSessionTypeText = (): string => {
    switch (sessionType) {
      case SessionType.WORK:
        return 'Work';
      case SessionType.SHORT_BREAK:
        return 'Short Break';
      case SessionType.LONG_BREAK:
        return 'Long Break';
      default:
        return 'Work';
    }
  };

  const color = getSessionTypeColor();
  const circumference = 2 * Math.PI * 100; // radius = 100
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (progress * circumference);

  return (
    <div className="flex flex-col items-center space-y-6">
      {/* Session Type */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="text-center"
      >
        <h2 className="text-2xl font-semibold" style={{ color }}>
          {getSessionTypeText()}
        </h2>
        {currentTask && (
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 max-w-xs truncate">
            Focus: {currentTask}
          </p>
        )}
      </motion.div>

      {/* Circular Timer */}
      <div className="relative">
        <svg
          width="250"
          height="250"
          className="transform -rotate-90"
        >
          {/* Background Circle */}
          <circle
            cx="125"
            cy="125"
            r="100"
            stroke="currentColor"
            strokeWidth="8"
            fill="none"
            className="text-gray-200 dark:text-gray-700"
          />
          
          {/* Progress Circle */}
          <motion.circle
            cx="125"
            cy="125"
            r="100"
            stroke={color}
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.1, ease: "linear" }}
          />
        </svg>

        {/* Timer Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-5xl font-bold font-mono relative h-16 flex items-center justify-center" style={{ color }}>
            <AnimatePresence mode="wait">
              <motion.span
                key={Math.floor(timeRemaining / 60)} // Only animate when minutes change
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="absolute inset-0 flex items-center justify-center"
              >
                {formatTime(timeRemaining)}
              </motion.span>
            </AnimatePresence>
          </div>
          {isActive && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-sm text-gray-500 dark:text-gray-400 mt-1 h-6 flex items-center"
            >
              Running
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TimerDisplay;
