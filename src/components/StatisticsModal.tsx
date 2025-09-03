import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Briefcase, Coffee, Bed, Clock, TrendingUp, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { PomodoroSession, SessionType } from '../types';

interface StatisticsModalProps {
  isVisible: boolean;
  onClose: () => void;
  sessions: PomodoroSession[];
}

const StatisticsModal: React.FC<StatisticsModalProps> = ({
  isVisible,
  onClose,
  sessions
}) => {
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showDayDetail, setShowDayDetail] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const workSessions = sessions.filter(s => s.type === SessionType.WORK);
  const totalWorkTime = workSessions.reduce((sum, session) => sum + session.duration, 0);
  const averageSessionTime = workSessions.length > 0 ? totalWorkTime / workSessions.length : 0;

  const recentSessions = sessions
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 5);

  // Get the start of the current week (Sunday)
  const getWeekStart = (offset: number) => {
    const date = new Date();
    date.setDate(date.getDate() + (offset * 7));
    const day = date.getDay();
    date.setDate(date.getDate() - day); // Go back to Sunday
    return date;
  };

  // Get the 7 days of the week (Sunday to Saturday)
  const getWeekDays = (offset: number) => {
    const weekStart = getWeekStart(offset);
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + i);
      return date;
    });
  };

  const currentWeekDays = getWeekDays(currentWeekOffset);

  const getSessionsForDate = (date: Date) => {
    return sessions.filter(session => 
      session.date.toDateString() === date.toDateString()
    );
  };

  const handleDateSelect = (selectedDate: Date) => {
    const today = new Date();
    
    // Calculate the difference in weeks
    const timeDiff = selectedDate.getTime() - today.getTime();
    const weeksDiff = Math.floor(timeDiff / (7 * 24 * 60 * 60 * 1000));
    
    setCurrentWeekOffset(weeksDiff);
    setShowDatePicker(false);
  };

  const handleDayClick = (date: Date) => {
    setSelectedDate(date);
    setShowDayDetail(true);
  };

  const getWeekLabel = () => {
    if (currentWeekOffset === 0) return 'This Week';
    if (currentWeekOffset === -1) return 'Last Week';
    if (currentWeekOffset === 1) return 'Next Week';
    return `${Math.abs(currentWeekOffset)} week${Math.abs(currentWeekOffset) > 1 ? 's' : ''} ${currentWeekOffset < 0 ? 'ago' : 'ahead'}`;
  };

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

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
        return 'text-red-500';
      case SessionType.SHORT_BREAK:
        return 'text-green-500';
      case SessionType.LONG_BREAK:
        return 'text-blue-500';
      default:
        return 'text-gray-500';
    }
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
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                Statistics
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-8">
              {/* Overall Statistics */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  Overall Statistics
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <StatCard
                    title="Total Sessions"
                    value={sessions.length.toString()}
                    icon={Clock}
                    color="blue"
                  />
                  <StatCard
                    title="Work Sessions"
                    value={workSessions.length.toString()}
                    icon={Briefcase}
                    color="red"
                  />
                  <StatCard
                    title="Total Time"
                    value={formatTime(totalWorkTime)}
                    icon={TrendingUp}
                    color="green"
                  />
                  <StatCard
                    title="Average Session"
                    value={formatTime(averageSessionTime)}
                    icon={Clock}
                    color="orange"
                  />
                </div>
              </div>

              {/* Recent Sessions */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  Recent Sessions
                </h3>
                {recentSessions.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    No sessions recorded yet
                  </div>
                ) : (
                  <div className="space-y-2">
                    {recentSessions.map((session) => {
                      const Icon = getSessionIcon(session.type);
                      return (
                        <motion.div
                          key={session.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                        >
                          <Icon size={20} className={getSessionColor(session.type)} />
                          <div className="flex-1">
                            <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                              {session.type === SessionType.WORK ? 'Work' : 
                               session.type === SessionType.SHORT_BREAK ? 'Short Break' : 'Long Break'}
                            </div>
                            {session.task && (
                              <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                {session.task.title}
                              </div>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-gray-900 dark:text-gray-100">
                              {session.date.toLocaleTimeString('en-US', { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              {formatTime(session.duration)}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Weekly Overview */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    Weekly Overview
                  </h3>
                  <div className="flex items-center space-x-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setCurrentWeekOffset(prev => prev - 1)}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      <ChevronLeft size={16} className="text-gray-500" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setShowDatePicker(true)}
                      className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400 min-w-[120px] justify-center hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      <Calendar size={14} />
                      <span>{getWeekLabel()}</span>
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setCurrentWeekOffset(prev => prev + 1)}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      <ChevronRight size={16} className="text-gray-500" />
                    </motion.button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  {currentWeekDays.map((date) => {
                    const daySessions = getSessionsForDate(date);
                    const workSessionsCount = daySessions.filter(s => s.type === SessionType.WORK).length;
                    const workTime = daySessions
                      .filter(s => s.type === SessionType.WORK)
                      .reduce((sum, s) => sum + s.duration, 0);

                    const isToday = date.toDateString() === new Date().toDateString();

                    return (
                      <motion.div
                        key={date.toISOString()}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        onClick={() => handleDayClick(date)}
                        className={`flex items-center justify-between p-3 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors ${
                          isToday 
                            ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800' 
                            : 'bg-gray-50 dark:bg-gray-700'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`text-sm font-medium ${
                            isToday 
                              ? 'text-blue-900 dark:text-blue-100' 
                              : 'text-gray-900 dark:text-gray-100'
                          }`}>
                            {formatDate(date)}
                          </div>
                          {isToday && (
                            <span className="text-xs bg-blue-500 text-white px-2 py-1 rounded-full">
                              Today
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {workSessionsCount} sessions
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {formatTime(workTime)}
                          </div>
                          <div className={`w-2 h-2 rounded-full ${
                            workSessionsCount > 0 ? 'bg-green-500' : 'bg-gray-300'
                          }`} />
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Date Picker Modal */}
              <AnimatePresence>
                {showDatePicker && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60"
                    onClick={() => setShowDatePicker(false)}
                  >
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.9, opacity: 0 }}
                      className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-sm w-full mx-4 shadow-2xl"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                          Select Date
                        </h3>
                        <button
                          onClick={() => setShowDatePicker(false)}
                          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        >
                          <X size={20} className="text-gray-500" />
                        </button>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Choose a date to view its week:
                          </label>
                          <input
                            type="date"
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                                     bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100
                                     focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            onChange={(e) => {
                              if (e.target.value) {
                                handleDateSelect(new Date(e.target.value));
                              }
                            }}
                          />
                        </div>
                        
                        <div className="flex space-x-2">
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => {
                              setCurrentWeekOffset(0);
                              setShowDatePicker(false);
                            }}
                            className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                          >
                            This Week
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => {
                              setCurrentWeekOffset(-1);
                              setShowDatePicker(false);
                            }}
                            className="flex-1 px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors"
                          >
                            Last Week
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Day Detail Modal */}
              <AnimatePresence>
                {showDayDetail && selectedDate && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100] p-4"
                    onClick={() => setShowDayDetail(false)}
                  >
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.9, opacity: 0 }}
                      className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto shadow-2xl"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {selectedDate.toLocaleDateString('en-US', { 
                              weekday: 'long', 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })}
                          </h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Session Timeline
                          </p>
                        </div>
                        <button
                          onClick={() => setShowDayDetail(false)}
                          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        >
                          <X size={20} className="text-gray-500" />
                        </button>
                      </div>

                      <div className="p-6">
                        {(() => {
                          const daySessions = getSessionsForDate(selectedDate)
                            .sort((a, b) => a.date.getTime() - b.date.getTime()); // Timeline order
                          
                          if (daySessions.length === 0) {
                            return (
                              <div className="text-center py-12">
                                <Clock size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                                <p className="text-gray-500 dark:text-gray-400">
                                  No sessions recorded for this day
                                </p>
                              </div>
                            );
                          }

                          return (
                            <div className="space-y-4">
                              {daySessions.map((session, index) => {
                                const Icon = getSessionIcon(session.type);
                                const isLast = index === daySessions.length - 1;
                                
                                return (
                                  <motion.div
                                    key={session.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="relative"
                                  >
                                    {/* Timeline line */}
                                    {!isLast && (
                                      <div className="absolute left-6 top-12 w-0.5 h-16 bg-gray-200 dark:bg-gray-600" />
                                    )}
                                    
                                    <div className="flex items-start space-x-4">
                                      {/* Timeline dot */}
                                      <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${
                                        session.type === SessionType.WORK 
                                          ? 'bg-red-100 dark:bg-red-900/30' 
                                          : session.type === SessionType.SHORT_BREAK
                                          ? 'bg-green-100 dark:bg-green-900/30'
                                          : 'bg-blue-100 dark:bg-blue-900/30'
                                      }`}>
                                        <Icon size={20} className={getSessionColor(session.type)} />
                                      </div>
                                      
                                      {/* Session details */}
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                          <div>
                                            <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                              {session.type === SessionType.WORK ? 'Work Session' : 
                                               session.type === SessionType.SHORT_BREAK ? 'Short Break' : 'Long Break'}
                                            </h4>
                                            {session.task && (
                                              <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                                                {session.task.title}
                                              </p>
                                            )}
                                          </div>
                                          <div className="text-right">
                                            <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                              {session.date.toLocaleTimeString('en-US', { 
                                                hour: '2-digit', 
                                                minute: '2-digit' 
                                              })}
                                            </div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                              {formatTime(session.duration)}
                                            </div>
                                          </div>
                                        </div>
                                        
                                        {/* Session progress bar */}
                                        <div className="mt-2">
                                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                            <div 
                                              className={`h-2 rounded-full ${
                                                session.type === SessionType.WORK 
                                                  ? 'bg-red-500' 
                                                  : session.type === SessionType.SHORT_BREAK
                                                  ? 'bg-green-500'
                                                  : 'bg-blue-500'
                                              }`}
                                              style={{ 
                                                width: `${Math.min(100, (session.duration / (session.type === SessionType.WORK ? 1500 : session.type === SessionType.SHORT_BREAK ? 300 : 900)) * 100)}%` 
                                              }}
                                            />
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </motion.div>
                                );
                              })}
                              
                              {/* Summary */}
                              <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                <div className="grid grid-cols-3 gap-4 text-center">
                                  <div>
                                    <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                      {daySessions.filter(s => s.type === SessionType.WORK).length}
                                    </div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">Work</div>
                                  </div>
                                  <div>
                                    <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                      {daySessions.filter(s => s.type === SessionType.SHORT_BREAK).length}
                                    </div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">Short Break</div>
                                  </div>
                                  <div>
                                    <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                      {daySessions.filter(s => s.type === SessionType.LONG_BREAK).length}
                                    </div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">Long Break</div>
                                  </div>
                                </div>
                                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600 text-center">
                                  <div className="text-sm text-gray-600 dark:text-gray-400">
                                    Total Work Time: <span className="font-semibold text-gray-900 dark:text-gray-100">
                                      {formatTime(daySessions.filter(s => s.type === SessionType.WORK).reduce((sum, s) => sum + s.duration, 0))}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ComponentType<any>;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, color }) => {
  const colorClasses = {
    blue: 'bg-blue-500 text-blue-500',
    red: 'bg-red-500 text-red-500',
    green: 'bg-green-500 text-green-500',
    orange: 'bg-orange-500 text-orange-500'
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
    >
      <div className="flex items-center space-x-3">
        <div className={`p-2 rounded-lg ${colorClasses[color as keyof typeof colorClasses].split(' ')[0]}`}>
          <Icon size={20} className="text-white" />
        </div>
        <div>
          <div className={`text-lg font-bold ${colorClasses[color as keyof typeof colorClasses].split(' ')[1]}`}>
            {value}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {title}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default StatisticsModal;
