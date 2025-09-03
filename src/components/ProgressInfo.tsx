import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle } from 'lucide-react';

interface ProgressInfoProps {
  completedSessions: number;
  autoStartNext: boolean;
  onToggleAutoStart: () => void;
}

const ProgressInfo: React.FC<ProgressInfoProps> = ({
  completedSessions,
  autoStartNext,
  onToggleAutoStart
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="w-full max-w-md mx-auto bg-gray-50 dark:bg-gray-800 rounded-xl p-6 space-y-4"
    >
      {/* Completed Sessions */}
      <div className="flex items-center space-x-3">
        <CheckCircle size={20} className="text-green-500" />
        <span className="text-gray-900 dark:text-gray-100 font-medium">
          Completed Sessions: {completedSessions}
        </span>
      </div>

      {/* Auto Start Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="text-gray-900 dark:text-gray-100 font-medium">
            Auto Start Next
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Automatically start the next session
          </div>
        </div>
        
        <button
          onClick={onToggleAutoStart}
          className={`flex items-center justify-center w-6 h-6 rounded border-2 transition-all duration-200
                     flex-shrink-0 ${
                       autoStartNext 
                         ? 'bg-green-500 border-green-500 hover:bg-green-600' 
                         : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                     }`}
        >
          {autoStartNext && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="text-white text-sm font-bold"
            >
              ✓
            </motion.div>
          )}
        </button>
      </div>
    </motion.div>
  );
};

export default ProgressInfo;
