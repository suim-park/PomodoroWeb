import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, SkipForward } from 'lucide-react';

interface SessionCompleteModalProps {
  isVisible: boolean;
  countdown: number;
  onSkipWait: () => void;
}

const SessionCompleteModal: React.FC<SessionCompleteModalProps> = ({
  isVisible,
  countdown,
  onSkipWait
}) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-sm w-full mx-4 text-center shadow-2xl"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <CheckCircle size={32} className="text-white" />
            </motion.div>

            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Session Complete!
            </h2>
            
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Next session starts in{' '}
              <span className="font-mono font-bold text-green-600 dark:text-green-400">
                {countdown}
              </span>{' '}
              seconds
            </p>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onSkipWait}
              className="flex items-center justify-center space-x-2 w-full px-4 py-3 
                         bg-blue-500 hover:bg-blue-600 text-white rounded-lg 
                         transition-colors font-medium"
            >
              <SkipForward size={20} />
              <span>Skip Wait</span>
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SessionCompleteModal;
