import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Check, Circle, Trash2, GripVertical } from 'lucide-react';
import { TaskItem } from '../types';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface TaskManagerProps {
  tasks: TaskItem[];
  currentTask: TaskItem | null;
  onAddTask: (title: string) => void;
  onToggleTask: (id: string) => void;
  onRemoveTask: (id: string) => void;
  onSetCurrentTask: (title: string) => void;
  onReorderTasks: (tasks: TaskItem[]) => void;
}

const TaskManager: React.FC<TaskManagerProps> = ({
  tasks,
  currentTask,
  onAddTask,
  onToggleTask,
  onRemoveTask,
  onSetCurrentTask,
  onReorderTasks
}) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = tasks.findIndex((task) => task.id === active.id);
      const newIndex = tasks.findIndex((task) => task.id === over.id);

      const reorderedTasks = arrayMove(tasks, oldIndex, newIndex);
      onReorderTasks(reorderedTasks);
    }
  };

  const handleAddTask = () => {
    const trimmed = newTaskTitle.trim();
    if (trimmed) {
      onAddTask(trimmed);
      setNewTaskTitle('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddTask();
    }
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-4">
      {/* Task Input */}
      <div className="flex space-x-2">
        <input
          type="text"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="What are you working on?"
          className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                     bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
                     focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <button
          onClick={handleAddTask}
          disabled={!newTaskTitle.trim()}
          className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 
                     disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Plus size={20} />
        </button>
      </div>

      {/* Task List */}
      <AnimatePresence>
        {tasks.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 space-y-2"
          >
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={tasks.slice(0, 3).map(task => task.id)}
                strategy={verticalListSortingStrategy}
              >
                {tasks.slice(0, 3).map((task) => (
                  <SortableTaskRow
                    key={task.id}
                    task={task}
                    isCurrentTask={currentTask?.id === task.id}
                    onToggle={() => onToggleTask(task.id)}
                    onSelect={() => onSetCurrentTask(task.title)}
                    onDelete={() => onRemoveTask(task.id)}
                  />
                ))}
              </SortableContext>
            </DndContext>
            {tasks.length > 3 && (
              <div className="text-sm text-gray-500 dark:text-gray-400 text-center pt-2">
                {tasks.length - 3} more tasks...
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface TaskRowProps {
  task: TaskItem;
  isCurrentTask: boolean;
  onToggle: () => void;
  onSelect: () => void;
  onDelete: () => void;
}

const SortableTaskRow: React.FC<TaskRowProps> = ({
  task,
  isCurrentTask,
  onToggle,
  onSelect,
  onDelete
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className={`flex items-center space-x-3 p-3 rounded-lg transition-colors
                  ${isCurrentTask 
                    ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800' 
                    : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                  } ${isDragging ? 'opacity-50 shadow-lg' : ''}`}
    >
      {/* Drag Handle */}
      <div
        {...attributes}
        {...listeners}
        className="flex-shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 cursor-grab active:cursor-grabbing"
      >
        <GripVertical size={16} />
      </div>

      <button
        onClick={onToggle}
        className="flex-shrink-0 text-gray-400 hover:text-green-500 transition-colors"
      >
        {task.isDone ? (
          <Check size={20} className="text-green-500" />
        ) : (
          <Circle size={20} />
        )}
      </button>

      <div 
        className="flex-1 min-w-0 cursor-pointer"
        onClick={() => !task.isDone && onSelect()}
      >
        <div className={`text-sm ${task.isDone ? 'line-through text-gray-500' : 'text-gray-900 dark:text-gray-100'}`}>
          {task.title}
        </div>
        {isCurrentTask && (
          <div className="text-xs text-blue-600 dark:text-blue-400 font-medium">
            Current Focus
          </div>
        )}
      </div>

      <button
        onClick={onDelete}
        className="flex-shrink-0 text-gray-400 hover:text-red-500 transition-colors"
      >
        <Trash2 size={16} />
      </button>
    </motion.div>
  );
};

export default TaskManager;
