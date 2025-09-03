import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sun, Moon, Smartphone, Play } from 'lucide-react';
import { TimerSettings, Theme } from '../types';

interface SettingsModalProps {
  isVisible: boolean;
  onClose: () => void;
  currentSettings: TimerSettings;
  currentTheme: Theme;
  onUpdateSettings: (settings: TimerSettings) => void;
  onUpdateTheme: (theme: Theme) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({
  isVisible,
  onClose,
  currentSettings,
  currentTheme,
  onUpdateSettings,
  onUpdateTheme
}) => {
  const [settings, setSettings] = useState<TimerSettings>(currentSettings);

  const handleSave = () => {
    onUpdateSettings(settings);
    onClose();
  };

  const updateSetting = (key: keyof TimerSettings, value: number | boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const themeOptions = [
    { value: 'system' as Theme, label: 'System', icon: Smartphone },
    { value: 'light' as Theme, label: 'Light', icon: Sun },
    { value: 'dark' as Theme, label: 'Dark', icon: Moon }
  ];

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
            className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                Pomodoro Settings
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-8">
              {/* Theme Selection */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  Appearance
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  {themeOptions.map((option) => {
                    const Icon = option.icon;
                    const isSelected = currentTheme === option.value;
                    
                    return (
                      <motion.button
                        key={option.value}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => onUpdateTheme(option.value)}
                        className={`p-4 rounded-xl border-2 transition-all ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                        }`}
                      >
                        <Icon 
                          size={24} 
                          className={`mx-auto mb-2 ${
                            isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500'
                          }`} 
                        />
                        <div className={`text-sm font-medium ${
                          isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'
                        }`}>
                          {option.label}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Timer Settings */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  Timer Settings
                </h3>
                <div className="space-y-6">
                  {/* Work Time */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-gray-900 dark:text-gray-100 font-medium">Work Time</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">Focus session duration</div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-16 h-8 bg-red-500 text-white rounded-lg flex items-center justify-center font-semibold">
                        {Math.floor(settings.workDuration / 60)}m
                      </div>
                      <div className="flex flex-col space-y-1">
                        <button
                          onClick={() => updateSetting('workDuration', Math.min(60 * 60, settings.workDuration + 60))}
                          className="w-8 h-6 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded text-sm font-bold"
                        >
                          +
                        </button>
                        <button
                          onClick={() => updateSetting('workDuration', Math.max(60, settings.workDuration - 60))}
                          className="w-8 h-6 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded text-sm font-bold"
                        >
                          -
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Short Break */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-gray-900 dark:text-gray-100 font-medium">Short Break</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">Quick rest duration</div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-16 h-8 bg-green-500 text-white rounded-lg flex items-center justify-center font-semibold">
                        {Math.floor(settings.shortBreakDuration / 60)}m
                      </div>
                      <div className="flex flex-col space-y-1">
                        <button
                          onClick={() => updateSetting('shortBreakDuration', Math.min(30 * 60, settings.shortBreakDuration + 60))}
                          className="w-8 h-6 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded text-sm font-bold"
                        >
                          +
                        </button>
                        <button
                          onClick={() => updateSetting('shortBreakDuration', Math.max(60, settings.shortBreakDuration - 60))}
                          className="w-8 h-6 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded text-sm font-bold"
                        >
                          -
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Long Break */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-gray-900 dark:text-gray-100 font-medium">Long Break</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">Extended rest duration</div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-16 h-8 bg-blue-500 text-white rounded-lg flex items-center justify-center font-semibold">
                        {Math.floor(settings.longBreakDuration / 60)}m
                      </div>
                      <div className="flex flex-col space-y-1">
                        <button
                          onClick={() => updateSetting('longBreakDuration', Math.min(60 * 60, settings.longBreakDuration + 60))}
                          className="w-8 h-6 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded text-sm font-bold"
                        >
                          +
                        </button>
                        <button
                          onClick={() => updateSetting('longBreakDuration', Math.max(5 * 60, settings.longBreakDuration - 60))}
                          className="w-8 h-6 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded text-sm font-bold"
                        >
                          -
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Sessions Until Long Break */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-gray-900 dark:text-gray-100 font-medium">Long Break Interval</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">Work sessions before long break</div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-8 bg-orange-500 text-white rounded-lg flex items-center justify-center font-bold">
                        {settings.sessionsUntilLongBreak}
                      </div>
                      <div className="flex flex-col space-y-1">
                        <button
                          onClick={() => updateSetting('sessionsUntilLongBreak', Math.min(10, settings.sessionsUntilLongBreak + 1))}
                          className="w-8 h-6 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded text-sm font-bold"
                        >
                          +
                        </button>
                        <button
                          onClick={() => updateSetting('sessionsUntilLongBreak', Math.max(2, settings.sessionsUntilLongBreak - 1))}
                          className="w-8 h-6 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded text-sm font-bold"
                        >
                          -
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Sound Settings */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-gray-900 dark:text-gray-100 font-medium">Sound Notifications</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">Play sound when sessions complete</div>
                    </div>
                    <button
                      onClick={() => updateSetting('soundEnabled', !settings.soundEnabled)}
                      className={`flex items-center justify-center w-12 h-6 rounded-full transition-all duration-300
                                 relative overflow-hidden flex-shrink-0 ${
                                   settings.soundEnabled 
                                     ? 'bg-green-500 hover:bg-green-600' 
                                     : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
                                 }`}
                    >
                      <motion.div
                        animate={{ x: settings.soundEnabled ? 24 : 2 }}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        className="w-4 h-4 bg-white dark:bg-gray-200 rounded-full shadow-md
                                   absolute left-0 top-1"
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 dark:border-gray-700">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSave}
                className="w-full flex items-center justify-center space-x-2 px-6 py-3 
                           bg-green-500 hover:bg-green-600 text-white rounded-lg 
                           transition-colors font-medium"
              >
                <Play size={20} />
                <span>Start Pomodoro</span>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SettingsModal;
