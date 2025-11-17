import React from 'react';
import { User } from '../types';

interface HeaderProps {
  currentUser: User | null;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentUser, onLogout }) => {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-md">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0">
            <h1 className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">TaskFlow</h1>
          </div>
          {currentUser && (
            <div className="flex items-center">
               {currentUser.picture && (
                <img
                  src={currentUser.picture}
                  alt="Profile"
                  className="w-8 h-8 rounded-full mr-3"
                />
              )}
              <span className="text-gray-700 dark:text-gray-300 mr-4 hidden sm:block">
                Welcome, <span className="font-semibold">{currentUser.name || currentUser.email}</span>
              </span>
              <button
                onClick={onLogout}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-md transition duration-150 ease-in-out"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;