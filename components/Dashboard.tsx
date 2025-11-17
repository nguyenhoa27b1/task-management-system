import React from 'react';
import { Task, User, Role } from '../types';
import TaskList from './TaskList';
import PlusIcon from './icons/PlusIcon';
import UserManagement from './UserManagement';

interface DashboardProps {
  currentUser: User;
  tasks: Task[];
  users: User[];
  onSelectTask: (task: Task) => void;
  onCreateTask: () => void;
  onAddUser: (email: string, role: Role) => void;
  onUpdateUserRole: (userId: number, role: Role) => void;
  onDeleteUser: (userId: number) => void;
  onViewUserTasks: (userId: number) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
    currentUser, 
    tasks, 
    users, 
    onSelectTask, 
    onCreateTask,
    onAddUser,
    onUpdateUserRole,
    onDeleteUser,
    onViewUserTasks
}) => {
  const myTasks = tasks.filter(task => task.assignee_id === currentUser.user_id);
  const pendingTasks = myTasks.filter(task => task.status === 'Pending');
  const completedTasks = myTasks.filter(task => task.status === 'Completed');

  const calculateMonthlyScore = () => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    return completedTasks
      .filter(task => {
        if (!task.date_submit) return false;
        const submitDate = new Date(task.date_submit);
        return submitDate.getMonth() === currentMonth && submitDate.getFullYear() === currentYear;
      })
      .reduce((total, task) => total + (task.score ?? 0), 0);
  };
  
  const monthlyScore = calculateMonthlyScore();
  const isAdmin = currentUser.role === Role.ADMIN;
  
  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400">Welcome back, {currentUser.email.split('@')[0]}!</p>
          </div>
          <div className="flex items-center gap-4 mt-4 md:mt-0">
             <div className="text-center bg-white dark:bg-gray-800 p-3 rounded-lg shadow">
                 <p className="text-sm text-gray-500 dark:text-gray-400">This Month's Score</p>
                 <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{monthlyScore}</p>
             </div>
             <button onClick={onCreateTask} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-5 rounded-lg shadow-lg flex items-center gap-2">
                <PlusIcon className="w-5 h-5"/>
                <span>Create Task</span>
             </button>
          </div>
      </div>
      
      <div className="space-y-8">
        <TaskList
          title="Pending Tasks"
          tasks={pendingTasks}
          users={users}
          onSelectTask={onSelectTask}
        />
        <TaskList
          title="Completed Tasks"
          tasks={completedTasks}
          users={users}
          onSelectTask={onSelectTask}
        />
      </div>

      {isAdmin && (
        <UserManagement 
            users={users}
            onAddUser={onAddUser}
            onUpdateUserRole={onUpdateUserRole}
            onDeleteUser={onDeleteUser}
            onViewUserTasks={onViewUserTasks}
        />
      )}
    </div>
  );
};

export default Dashboard;
