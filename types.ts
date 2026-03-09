
export enum KnowledgeArea {
  STRATEGY_ANALYSIS = 'Strategy Analysis',
  ELICITATION_COLLABORATION = 'Elicitation & Collaboration',
  REQUIREMENTS_LIFE_CYCLE = 'Requirements Life Cycle Management',
  PLANNING_MONITORING = 'Business Analysis Planning & Monitoring',
  REQUIREMENTS_ANALYSIS = 'Requirements Analysis & Design Definition',
  SOLUTION_EVALUATION = 'Solution Evaluation'
}

export type UserRole = 'Super Admin' | 'Content Manager' | 'Support Staff';

export type SystemModule = 'DASHBOARD' | 'QUESTIONS' | 'USERS' | 'EXAM_CONFIG' | 'MARKETING' | 'SYSTEM';

export type PermissionAction = 'VIEW' | 'CREATE' | 'EDIT' | 'DELETE' | 'FULL_ACCESS';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  adminName: string;
  action: string;
  details: string;
  type: 'info' | 'warning' | 'security';
}

export interface Device {
  id: string;
  name: string;
  type: 'Mobile' | 'Desktop' | 'Tablet';
  browser: string;
  ipAddress: string;
  location: string;
  lastActive: string;
  isOnline: boolean;
}

export interface Topic {
  id: string;
  name: string;
  description?: string;
}

export interface Tag {
  id: string;
  name: string;
  color?: string;
}

export interface Question {
  id: string;
  content: string;
  knowledgeArea: KnowledgeArea;
  topicId?: string;
  tags?: string[];
  options: string[];
  correctAnswer: number;
  explanation: string;
  status: 'draft' | 'published' | 'archived';
}

export interface User {
  id: string;
  name: string;
  email: string;
  target: 'CBAP' | 'CCBA';
  subscription: 'Free' | 'Premium';
  status: 'Active' | 'Banned';
  joinDate: string;
  devices: Device[];
}

export interface Transaction {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  status: 'Completed' | 'Pending' | 'Failed';
  date: string;
}

export type CouponSegment = 'ALL' | 'NEW_USER' | 'VIP';

export interface Coupon {
  id: string;
  code: string;
  discount: number;
  type: 'percentage' | 'fixed';
  description: string;
  status: 'active' | 'expired';
  expiryDate?: string;
  startDate?: string;
  maxDiscountAmount?: number;
  totalUsageLimit?: number;
  currentUsageCount: number;
  limitPerUser: number;
  customerSegment: CouponSegment;
}

export interface ExamSet {
  id: string;
  name: string;
  description: string;
  timeLimit: number; // in minutes
  structure: Record<string, number>; // KnowledgeArea name -> number of questions
  totalQuestions: number;
  status: 'active' | 'inactive';
  createdAt: string;
}
