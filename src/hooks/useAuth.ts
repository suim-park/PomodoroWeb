import { useState, useEffect, useCallback } from 'react';
import { User, UserSession } from '../types';

// Generate a unique device/session ID for this browser/device
const getDeviceId = (): string => {
  let deviceId = localStorage.getItem('pomodoro-device-id');
  if (!deviceId) {
    deviceId = 'device_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('pomodoro-device-id', deviceId);
  }
  return deviceId;
};

const DEVICE_ID = getDeviceId();
const STORAGE_KEY_USERS = `pomodoro-users-${DEVICE_ID}`;
const STORAGE_KEY_CURRENT_USER = `pomodoro-current-user-${DEVICE_ID}`;
const STORAGE_KEY_USER_SESSIONS = `pomodoro-user-sessions-${DEVICE_ID}`;

export const useAuth = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load users and current user from localStorage
  useEffect(() => {
    try {
      // Check for legacy data (without device ID) and migrate it
      const legacyUsers = localStorage.getItem('pomodoro-users');
      const legacyCurrentUser = localStorage.getItem('pomodoro-current-user');
      
      if (legacyUsers && !localStorage.getItem(STORAGE_KEY_USERS)) {
        // Migrate legacy users to device-specific storage
        localStorage.setItem(STORAGE_KEY_USERS, legacyUsers);
        localStorage.removeItem('pomodoro-users');
      }
      
      if (legacyCurrentUser && !localStorage.getItem(STORAGE_KEY_CURRENT_USER)) {
        // Migrate legacy current user to device-specific storage
        localStorage.setItem(STORAGE_KEY_CURRENT_USER, legacyCurrentUser);
        localStorage.removeItem('pomodoro-current-user');
      }

      const savedUsers = localStorage.getItem(STORAGE_KEY_USERS);
      if (savedUsers) {
        const parsedUsers = JSON.parse(savedUsers).map((user: any) => ({
          ...user,
          createdAt: new Date(user.createdAt),
          lastActiveAt: new Date(user.lastActiveAt)
        }));
        setUsers(parsedUsers);
      }

      const savedCurrentUser = localStorage.getItem(STORAGE_KEY_CURRENT_USER);
      if (savedCurrentUser) {
        const parsedCurrentUser = JSON.parse(savedCurrentUser);
        setCurrentUser({
          ...parsedCurrentUser,
          createdAt: new Date(parsedCurrentUser.createdAt),
          lastActiveAt: new Date(parsedCurrentUser.lastActiveAt)
        });
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Save users to localStorage
  useEffect(() => {
    if (users.length > 0) {
      localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
    }
  }, [users]);

  // Save current user to localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(currentUser));
    }
  }, [currentUser]);

  const createUser = useCallback((name: string, email?: string) => {
    const newUser: User = {
      id: Date.now().toString(),
      name: name.trim(),
      email: email?.trim(),
      createdAt: new Date(),
      lastActiveAt: new Date()
    };

    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    
    return newUser;
  }, []);

  const loginUser = useCallback((userId: string) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      const updatedUser = {
        ...user,
        lastActiveAt: new Date()
      };
      setCurrentUser(updatedUser);
      setUsers(prev => prev.map(u => u.id === userId ? updatedUser : u));
    }
  }, [users]);

  const logoutUser = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const updateUser = useCallback((userId: string, updates: Partial<User>) => {
    const updatedUser = {
      ...users.find(u => u.id === userId)!,
      ...updates,
      lastActiveAt: new Date()
    };

    setUsers(prev => prev.map(u => u.id === userId ? updatedUser : u));
    
    if (currentUser?.id === userId) {
      setCurrentUser(updatedUser);
    }
  }, [users, currentUser]);

  const deleteUser = useCallback((userId: string) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
    
    if (currentUser?.id === userId) {
      setCurrentUser(null);
    }

    // Clean up user-specific data with device ID
    const userSessionsKey = `${STORAGE_KEY_USER_SESSIONS}-${userId}`;
    localStorage.removeItem(userSessionsKey);
    localStorage.removeItem(`pomodoro-settings-${DEVICE_ID}-${userId}`);
    localStorage.removeItem(`pomodoro-tasks-${DEVICE_ID}-${userId}`);
    localStorage.removeItem(`pomodoro-sessions-${DEVICE_ID}-${userId}`);
  }, [currentUser]);

  const getUserDataKey = useCallback((userId: string, dataType: string) => {
    return `pomodoro-${dataType}-${DEVICE_ID}-${userId}`;
  }, []);

  const saveUserData = useCallback((userId: string, dataType: string, data: any) => {
    const key = getUserDataKey(userId, dataType);
    localStorage.setItem(key, JSON.stringify(data));
  }, [getUserDataKey]);

  const loadUserData = useCallback((userId: string, dataType: string) => {
    const key = getUserDataKey(userId, dataType);
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }, [getUserDataKey]);

  return {
    currentUser,
    users,
    isLoading,
    createUser,
    loginUser,
    logoutUser,
    updateUser,
    deleteUser,
    saveUserData,
    loadUserData,
    getUserDataKey
  };
};
