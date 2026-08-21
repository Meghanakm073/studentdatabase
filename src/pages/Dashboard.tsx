import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Task, User, TaskFormData } from '../types';
import { taskService } from '../services/taskService';
import { authService } from '../services/authService';
import { Navbar } from '../components/Navbar';
import { StatsCard } from '../components/StatsCard';
import { TaskCard } from '../components/TaskCard';
import { TaskModal } from '../components/TaskModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Plus, Filter, Loader2, AlertCircle, Inbox } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const [user, setUser] = useState<User | null>(authService.getCurrentUser());
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'COMPLETED'>('ALL');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);

  // Confirm delete dialog states
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState(false);

  const navigate = useNavigate();

  // Load user details and tasks on mount
  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      setError('');
      // Fetch latest profile
      const userProfile = await authService.getMe();
      if (userProfile) {
        setUser(userProfile);
      }
      // Fetch user tasks
      const taskList = await taskService.getTasks();
      setTasks(taskList);
    } catch (err: any) {
      setError('Unable to load tasks. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  // Task Handlers
  const handleCreateOrUpdateTask = async (data: TaskFormData) => {
    if (taskToEdit) {
      const updated = await taskService.updateTask(taskToEdit.id, data);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } else {
      const created = await taskService.createTask(data);
      setTasks((prev) => [created, ...prev]);
    }
  };

  const handleToggleStatus = async (id: number) => {
    try {
      const updated = await taskService.toggleTaskStatus(id);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      alert('Failed to update task status.');
    }
  };

  const handleOpenEditModal = (task: Task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  const handleOpenCreateModal = () => {
    setTaskToEdit(null);
    setIsModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!taskToDelete) return;
    try {
      setDeleting(true);
      await taskService.deleteTask(taskToDelete.id);
      setTasks((prev) => prev.filter((t) => t.id !== taskToDelete.id));
      setTaskToDelete(null);
    } catch (err) {
      alert('Failed to delete task.');
    } finally {
      setDeleting(false);
    }
  };

  // Statistics calculations
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'COMPLETED').length;
    const pending = total - completed;
    return { total, pending, completed };
  }, [tasks]);

  // Filtered tasks calculation
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // Filter by status
      if (statusFilter === 'PENDING' && task.status !== 'TODO') return false;
      if (statusFilter === 'COMPLETED' && task.status !== 'COMPLETED') return false;

      // Filter by search query (Task title search)
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase().trim();
        return task.title.toLowerCase().includes(query);
      }

      return true;
    });
  }, [tasks, statusFilter, searchTerm]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navbar */}
      <Navbar
        user={user}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Title & Add Task Button */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Dashboard</h1>
            <p className="text-sm text-gray-500 mt-0.5">Manage your daily tasks efficiently</p>
          </div>

          <button
            onClick={handleOpenCreateModal}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm shadow-sm transition-all hover:shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Task</span>
          </button>
        </div>

        {/* Statistics Cards */}
        <StatsCard
          total={stats.total}
          pending={stats.pending}
          completed={stats.completed}
        />

        {/* Filter and Task List Section */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-2xs">
          {/* Header Controls: Title & Status Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-100 mb-6">
            <h2 className="text-lg font-bold text-gray-900">Task List</h2>

            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600 font-medium">Filter:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-3 py-1.5 bg-gray-50 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="ALL">All ({stats.total})</option>
                <option value="PENDING">Pending ({stats.pending})</option>
                <option value="COMPLETED">Completed ({stats.completed})</option>
              </select>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-2" />
              <p className="text-sm font-medium">Loading tasks...</p>
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <AlertCircle className="w-10 h-10 text-red-500 mb-2" />
              <p className="text-base font-semibold text-gray-800">{error}</p>
              <button
                onClick={fetchInitialData}
                className="mt-3 px-4 py-2 bg-indigo-50 text-indigo-600 font-medium text-sm rounded-lg hover:bg-indigo-100 transition-colors cursor-pointer"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && tasks.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
              <div className="p-4 bg-indigo-50 text-indigo-600 rounded-full mb-3">
                <Inbox className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-gray-800">No tasks yet</h3>
              <p className="text-sm text-gray-500 mt-1 max-w-sm">
                Create your first task to start organizing your workflow!
              </p>
              <button
                onClick={handleOpenCreateModal}
                className="mt-4 flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-medium text-sm rounded-lg hover:bg-indigo-700 transition-colors shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Task
              </button>
            </div>
          )}

          {/* Filtered Empty State */}
          {!loading && !error && tasks.length > 0 && filteredTasks.length === 0 && (
            <div className="py-12 text-center text-gray-500">
              <p className="text-sm">No tasks match your current filter or search criteria.</p>
            </div>
          )}

          {/* Task Grid / List */}
          {!loading && !error && filteredTasks.length > 0 && (
            <div className="grid grid-cols-1 gap-3">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggleStatus={handleToggleStatus}
                  onEdit={handleOpenEditModal}
                  onDelete={setTaskToDelete}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Task Create / Edit Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateOrUpdateTask}
        taskToEdit={taskToEdit}
      />

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={!!taskToDelete}
        message="Are you sure you want to delete this task?"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setTaskToDelete(null)}
        isLoading={deleting}
      />
    </div>
  );
};
