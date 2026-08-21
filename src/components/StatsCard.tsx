import React from 'react';
import { CheckCircle2, Clock, ListTodo } from 'lucide-react';

interface StatsCardProps {
  total: number;
  pending: number;
  completed: number;
}

export const StatsCard: React.FC<StatsCardProps> = ({ total, pending, completed }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      {/* Total Tasks */}
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Tasks</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{total}</p>
        </div>
        <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
          <ListTodo className="w-6 h-6" />
        </div>
      </div>

      {/* Pending Tasks */}
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Pending</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{pending}</p>
        </div>
        <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
          <Clock className="w-6 h-6" />
        </div>
      </div>

      {/* Completed Tasks */}
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Completed</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{completed}</p>
        </div>
        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
          <CheckCircle2 className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};
