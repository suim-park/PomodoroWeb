import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { PomodoroSession, SessionType } from '../types';

interface CalendarViewProps {
  sessions: PomodoroSession[];
  isVisible: boolean;
  onClose: () => void;
  onDateClick?: (date: Date) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({
  sessions,
  isVisible,
  onClose,
  onDateClick
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  const getSessionsForDate = (date: Date) => {
    return sessions.filter(session => 
      session.date.toDateString() === date.toDateString()
    );
  };

  const getWorkMinutesForDate = (date: Date) => {
    const daySessions = getSessionsForDate(date);
    return daySessions
      .filter(session => session.type === SessionType.WORK)
      .reduce((total, session) => total + session.duration, 0) / 60;
  };

  const getSessionCountForDate = (date: Date) => {
    return getSessionsForDate(date).length;
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };



  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isCurrentMonth = (date: Date) => {
    const today = new Date();
    return date.getMonth() === today.getMonth() && 
           date.getFullYear() === today.getFullYear();
  };

  const getDayIntensity = (workMinutes: number) => {
    if (workMinutes === 0) return 'bg-gray-100 dark:bg-gray-800';
    if (workMinutes < 30) return 'bg-green-100 dark:bg-green-900/30';
    if (workMinutes < 60) return 'bg-green-200 dark:bg-green-900/50';
    if (workMinutes < 120) return 'bg-green-300 dark:bg-green-800/60';
    if (workMinutes < 180) return 'bg-green-400 dark:bg-green-700/70';
    return 'bg-green-500 dark:bg-green-600/80';
  };

  const days = getDaysInMonth(currentDate);
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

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
            className="bg-white dark:bg-gray-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <CalendarIcon size={24} className="text-blue-500" />
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                  Calendar View
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <span className="text-gray-500 text-xl">×</span>
              </button>
            </div>

            <div className="p-6">
              {/* Month Navigation */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => navigateMonth('prev')}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <ChevronLeft size={20} className="text-gray-600 dark:text-gray-400" />
                  </button>
                  
                  <button
                    onClick={() => setShowDatePicker(true)}
                    className="text-lg font-semibold text-gray-900 dark:text-gray-100 min-w-[200px] text-center hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                  >
                    {formatMonthYear(currentDate)}
                  </button>
                  
                  <button
                    onClick={() => navigateMonth('next')}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <ChevronRight size={20} className="text-gray-600 dark:text-gray-400" />
                  </button>
                </div>

                <button
                  onClick={goToToday}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors text-sm font-medium"
                >
                  Today
                </button>
              </div>

              {/* Calendar Grid */}
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                {/* Week Days Header */}
                <div className="grid grid-cols-7 bg-gray-50 dark:bg-gray-700">
                  {weekDays.map(day => (
                    <div
                      key={day}
                      className="p-3 text-center text-sm font-medium text-gray-600 dark:text-gray-400 border-r border-gray-200 dark:border-gray-600 last:border-r-0"
                    >
                      {day}
                    </div>
                  ))}
                </div>

                {/* Calendar Days */}
                <div className="grid grid-cols-7">
                  {days.map((date, index) => {
                    if (!date) {
                      return (
                        <div
                          key={index}
                          className="h-24 border-r border-b border-gray-200 dark:border-gray-600 last:border-r-0"
                        />
                      );
                    }

                    const workMinutes = getWorkMinutesForDate(date);
                    const sessionCount = getSessionCountForDate(date);
                    const daySessions = getSessionsForDate(date);

                    return (
                      <motion.div
                        key={date.toISOString()}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: index * 0.01 }}
                        onClick={() => onDateClick?.(date)}
                        className={`h-24 border-r border-b border-gray-200 dark:border-gray-600 last:border-r-0 p-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors relative ${getDayIntensity(workMinutes)}`}
                      >
                        <div className="flex flex-col h-full">
                          <div className={`text-sm font-medium ${
                            isToday(date) 
                              ? 'text-blue-600 dark:text-blue-400 font-bold' 
                              : isCurrentMonth(date)
                              ? 'text-gray-900 dark:text-gray-100'
                              : 'text-gray-400 dark:text-gray-500'
                          }`}>
                            {date.getDate()}
                          </div>
                          
                          {sessionCount > 0 && (
                            <div className="flex-1 flex flex-col justify-end">
                              <div className="text-xs text-gray-600 dark:text-gray-400">
                                {sessionCount} sessions
                              </div>
                              {workMinutes > 0 && (
                                <div className="text-xs font-medium text-green-600 dark:text-green-400">
                                  {Math.round(workMinutes)}m
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Tooltip on hover */}
                        {daySessions.length > 0 && (
                          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                            <div className="font-medium mb-1">
                              {date.toLocaleDateString('en-US', { 
                                month: 'short', 
                                day: 'numeric' 
                              })}
                            </div>
                            <div>{sessionCount} sessions</div>
                            {workMinutes > 0 && (
                              <div>{Math.round(workMinutes)} minutes work</div>
                            )}
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Legend */}
              <div className="mt-6 flex items-center justify-center space-x-6 text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-gray-100 dark:bg-gray-800 rounded border"></div>
                  <span className="text-gray-600 dark:text-gray-400">No sessions</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-green-100 dark:bg-green-900/30 rounded"></div>
                  <span className="text-gray-600 dark:text-gray-400">Light work</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-green-300 dark:bg-green-800/60 rounded"></div>
                  <span className="text-gray-600 dark:text-gray-400">Moderate work</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-green-500 dark:bg-green-600/80 rounded"></div>
                  <span className="text-gray-600 dark:text-gray-400">Heavy work</span>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Date Picker Modal */}
      <AnimatePresence>
        {showDatePicker && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100] p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Select Month & Year
                </h3>
                <button
                  onClick={() => setShowDatePicker(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <span className="text-gray-500 text-xl">×</span>
                </button>
              </div>

              <div className="space-y-4">
                {/* Year Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Year
                  </label>
                  <select
                    value={currentDate.getFullYear()}
                    onChange={(e) => {
                      const newDate = new Date(currentDate);
                      newDate.setFullYear(parseInt(e.target.value));
                      setCurrentDate(newDate);
                    }}
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {Array.from({ length: 20 }, (_, i) => {
                      const year = new Date().getFullYear() - 10 + i;
                      return (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Month Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Month
                  </label>
                  <select
                    value={currentDate.getMonth()}
                    onChange={(e) => {
                      const newDate = new Date(currentDate);
                      newDate.setMonth(parseInt(e.target.value));
                      setCurrentDate(newDate);
                    }}
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {Array.from({ length: 12 }, (_, i) => {
                      const monthName = new Date(0, i).toLocaleDateString('en-US', { month: 'long' });
                      return (
                        <option key={i} value={i}>
                          {monthName}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-3 pt-4">
                  <button
                    onClick={() => setShowDatePicker(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => setShowDatePicker(false)}
                    className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AnimatePresence>
  );
};

export default CalendarView;
