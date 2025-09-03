import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, Briefcase, Coffee, Bed } from 'lucide-react';
import { PomodoroSession, SessionType } from '../types';

interface DayDetailModalProps {
  isVisible: boolean;
  onClose: () => void;
  date: Date;
  sessions: PomodoroSession[];
}

const DayDetailModal: React.FC<DayDetailModalProps> = ({
  isVisible,
  onClose,
  date,
  sessions
}) => {
  const daySessions = sessions.filter(session => 
    session.date.toDateString() === date.toDateString()
  );

  const workSessions = daySessions.filter(s => s.type === SessionType.WORK);
  const shortBreakSessions = daySessions.filter(s => s.type === SessionType.SHORT_BREAK);
  const longBreakSessions = daySessions.filter(s => s.type === SessionType.LONG_BREAK);

  const totalWorkTime = workSessions.reduce((sum, session) => sum + session.duration, 0);
  const totalBreakTime = [...shortBreakSessions, ...longBreakSessions].reduce((sum, session) => sum + session.duration, 0);

  const getSessionIcon = (type: SessionType) => {
    switch (type) {
      case SessionType.WORK:
        return Briefcase;
      case SessionType.SHORT_BREAK:
        return Coffee;
      case SessionType.LONG_BREAK:
        return Bed;
      default:
        return Clock;
    }
  };

  const getSessionColor = (type: SessionType): string => {
    switch (type) {
      case SessionType.WORK:
        return 'text-red-500 bg-red-50 dark:bg-red-900/20';
      case SessionType.SHORT_BREAK:
        return 'text-green-500 bg-green-50 dark:bg-green-900/20';
      case SessionType.LONG_BREAK:
        return 'text-blue-500 bg-blue-50 dark:bg-blue-900/20';
      default:
        return 'text-gray-500 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const formatSessionTime = (date: Date): string => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      year: 'numeric',
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                  {formatDate(date)}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {daySessions.length} sessions completed
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Summary Stats */}
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                  <Briefcase size={24} className="text-red-500 mx-auto mb-2" />
                  <div className="text-lg font-bold text-red-600 dark:text-red-400">
                    {workSessions.length}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Work Sessions
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    {formatTime(totalWorkTime)}
                  </div>
                </div>

                <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <Coffee size={24} className="text-green-500 mx-auto mb-2" />
                  <div className="text-lg font-bold text-green-600 dark:text-green-400">
                    {shortBreakSessions.length}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Short Breaks
                  </div>
                </div>

                <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <Bed size={24} className="text-blue-500 mx-auto mb-2" />
                  <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                    {longBreakSessions.length}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Long Breaks
                  </div>
                </div>
              </div>

              {/* Session List */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  Session Details
                </h3>
                {daySessions.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    No sessions recorded for this day
                  </div>
                ) : (
                  <div className="space-y-3">
                    {daySessions
                      .sort((a, b) => a.date.getTime() - b.date.getTime())
                      .map((session) => {
                        const Icon = getSessionIcon(session.type);
                        return (
                          <motion.div
                            key={session.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className={`flex items-center space-x-4 p-4 rounded-lg ${getSessionColor(session.type)}`}
                          >
                            <Icon size={20} />
                            <div className="flex-1">
                              <div className="font-medium">
                                {session.type === SessionType.WORK ? 'Work Session' : 
                                 session.type === SessionType.SHORT_BREAK ? 'Short Break' : 'Long Break'}
                              </div>
                              {session.task && (
                                <div className="text-sm opacity-75 truncate">
                                  {session.task.title}
                                </div>
                              )}
                            </div>
                            <div className="text-right">
                              <div className="font-medium">
                                {formatSessionTime(session.date)}
                              </div>
                              <div className="text-sm opacity-75">
                                {formatTime(session.duration)}
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                  </div>
                )}
              </div>

              {/* Total Time Summary */}
              {daySessions.length > 0 && (
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    Daily Summary
                  </h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">Total Work Time:</span>
                      <span className="font-medium text-red-600 dark:text-red-400 ml-2">
                        {formatTime(totalWorkTime)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">Total Break Time:</span>
                      <span className="font-medium text-green-600 dark:text-green-400 ml-2">
                        {formatTime(totalBreakTime)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DayDetailModal;
