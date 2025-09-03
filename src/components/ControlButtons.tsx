import React from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Square, SkipForward, RotateCcw } from 'lucide-react';

interface ControlButtonsProps {
  isActive: boolean;
  hasStartedSession: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onSkip: () => void;
  onResetCycle: () => void;
}

const ControlButtons: React.FC<ControlButtonsProps> = ({
  isActive,
  hasStartedSession,
  onStart,
  onPause,
  onReset,
  onSkip,
  onResetCycle
}) => {
  return (
    <div className="flex flex-col items-center space-y-6">
      {/* Main Control Buttons */}
      <div className="flex items-center space-x-4">
        {/* Play/Pause Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={isActive ? onPause : onStart}
          className="w-16 h-16 bg-blue-500 hover:bg-blue-600 text-white rounded-full 
                     flex items-center justify-center shadow-lg transition-colors"
        >
          {isActive ? <Pause size={24} /> : <Play size={24} />}
        </motion.button>

        {/* Reset Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onReset}
          className="w-16 h-16 bg-gray-500 hover:bg-gray-600 text-white rounded-full 
                     flex items-center justify-center shadow-lg transition-colors"
        >
          <Square size={24} />
        </motion.button>

        {/* Skip Button - only show if session has started */}
        {(isActive || hasStartedSession) && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onSkip}
            className="w-16 h-16 bg-orange-500 hover:bg-orange-600 text-white rounded-full 
                       flex items-center justify-center shadow-lg transition-colors"
          >
            <SkipForward size={24} />
          </motion.button>
        )}
      </div>

      {/* Reset Cycle Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onResetCycle}
        className="flex items-center space-x-2 px-4 py-2 text-red-600 dark:text-red-400 
                   bg-red-50 dark:bg-red-900/20 rounded-full hover:bg-red-100 dark:hover:bg-red-900/30 
                   transition-colors"
      >
        <RotateCcw size={16} />
        <span className="text-sm font-medium">Reset Cycle</span>
      </motion.button>
    </div>
  );
};

export default ControlButtons;
