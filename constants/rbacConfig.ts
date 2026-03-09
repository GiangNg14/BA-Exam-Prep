
import { UserRole, SystemModule, PermissionAction } from '../types';

export interface ModulePermission {
  module: SystemModule;
  actions: PermissionAction[];
}

export const RBAC_CONFIG: Record<UserRole, ModulePermission[]> = {
  'Super Admin': [
    { module: 'DASHBOARD', actions: ['FULL_ACCESS'] },
    { module: 'QUESTIONS', actions: ['FULL_ACCESS'] },
    { module: 'USERS', actions: ['FULL_ACCESS'] },
    { module: 'EXAM_CONFIG', actions: ['FULL_ACCESS'] },
    { module: 'MARKETING', actions: ['FULL_ACCESS'] },
    { module: 'SYSTEM', actions: ['FULL_ACCESS'] },
  ],
  'Content Manager': [
    { module: 'DASHBOARD', actions: ['VIEW'] },
    { module: 'QUESTIONS', actions: ['VIEW', 'CREATE', 'EDIT', 'DELETE'] },
    { module: 'EXAM_CONFIG', actions: ['VIEW', 'EDIT'] },
  ],
  'Support Staff': [
    { module: 'DASHBOARD', actions: ['VIEW'] },
    { module: 'USERS', actions: ['VIEW', 'EDIT'] },
    { module: 'MARKETING', actions: ['VIEW', 'EDIT'] },
  ]
};
