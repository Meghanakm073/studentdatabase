import api from './api';
import { Task, TaskFormData, TasksResponse, TaskResponse, ApiResponse } from '../types';

export const taskService = {
  async getTasks(): Promise<Task[]> {
    const response = await api.get<TasksResponse>('/tasks');
    return response.data.tasks || [];
  },

  async createTask(taskData: TaskFormData): Promise<Task> {
    const response = await api.post<TaskResponse>('/tasks', taskData);
    if (!response.data.success || !response.data.task) {
      throw new Error(response.data.message || 'Failed to create task');
    }
    return response.data.task;
  },

  async updateTask(id: number, taskData: TaskFormData): Promise<Task> {
    const response = await api.put<TaskResponse>(`/tasks/${id}`, taskData);
    if (!response.data.success || !response.data.task) {
      throw new Error(response.data.message || 'Failed to update task');
    }
    return response.data.task;
  },

  async deleteTask(id: number): Promise<boolean> {
    const response = await api.delete<ApiResponse>(`/tasks/${id}`);
    return response.data.success;
  },

  async toggleTaskStatus(id: number): Promise<Task> {
    const response = await api.patch<TaskResponse>(`/tasks/${id}/toggle`);
    if (!response.data.success || !response.data.task) {
      throw new Error(response.data.message || 'Failed to toggle task status');
    }
    return response.data.task;
  },
};
