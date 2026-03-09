
import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthUser, UserRole, SystemModule, PermissionAction } from '../types';
import { RBAC_CONFIG } from '../constants/rbacConfig';

interface AuthContextType {
  user: AuthUser | null;
  login: (email: string, role: UserRole) => void;
  logout: () => void;
  updateUserProfile: (updates: Partial<AuthUser>) => void;
  isAuthenticated: boolean;
  hasPermission: (module: SystemModule, action?: PermissionAction) => boolean;
  refreshPermissions: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [currentRbac, setCurrentRbac] = useState(RBAC_CONFIG);

  const loadRbac = () => {
    const savedRbac = localStorage.getItem('itba_rbac_config');
    if (savedRbac) {
      setCurrentRbac(JSON.parse(savedRbac));
    } else {
      setCurrentRbac(RBAC_CONFIG);
    }
  };

  useEffect(() => {
    const savedUser = localStorage.getItem('itba_admin_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    loadRbac();
  }, []);

  const login = (email: string, role: UserRole) => {
    const mockUser: AuthUser = {
      id: Math.random().toString(36).substr(2, 9),
      name: email.split('@')[0].toUpperCase(),
      email,
      role,
      avatar: `https://ui-avatars.com/api/?name=${email}&background=random`
    };
    setUser(mockUser);
    localStorage.setItem('itba_admin_user', JSON.stringify(mockUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('itba_admin_user');
  };

  const updateUserProfile = (updates: Partial<AuthUser>) => {
    if (!user) return;
    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    localStorage.setItem('itba_admin_user', JSON.stringify(updatedUser));
  };

  const hasPermission = (module: SystemModule, action: PermissionAction = 'VIEW'): boolean => {
    if (!user) return false;
    const permissions = currentRbac[user.role];
    const modulePerm = permissions.find(p => p.module === module);
    if (!modulePerm) return false;
    
    return modulePerm.actions.includes('FULL_ACCESS') || modulePerm.actions.includes(action);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      logout, 
      updateUserProfile,
      isAuthenticated: !!user, 
      hasPermission,
      refreshPermissions: loadRbac 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
