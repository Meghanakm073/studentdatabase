export type Priority = 'LOW' | 'MEDIUM' | 'HIGH';
export type Status = 'TODO' | 'COMPLETED';

export interface User {
  id: number;
  name: string;
  email: string;
  created_at?: string;
}

export interface Task {
  id: number;
  user_id: number;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  due_date: string;
  created_at?: string;
  updated_at?: string;
}

export interface TaskFormData {
  title: string;
  description: string;
  priority: Priority;
  due_date: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  [key: string]: any;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: User;
}

export interface TaskResponse {
  success: boolean;
  message?: string;
  task?: Task;
}

export interface TasksResponse {
  success: boolean;
  message?: string;
  tasks?: Task[];
}
