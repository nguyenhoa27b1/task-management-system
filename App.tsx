import React, { useState, useEffect } from 'react';
import { User, Task, Role, Priority, AppFile } from './types';
import Login from './components/Login';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import TaskModal from './components/TaskModal';
import UserTasksModal from './components/UserTasksModal';

const MOCK_USERS: User[] = [
  { user_id: 1, email: 'admin@example.com', role: Role.ADMIN, name: 'Admin User' },
  { user_id: 2, email: 'user@example.com', role: Role.USER, name: 'Test User' },
  { user_id: 3, email: 'jane.doe@example.com', role: Role.USER, name: 'Jane Doe' },
];

const MOCK_FILES: AppFile[] = [
  { id_file: 1, id_user: 3, name: 'api_docs_v1.pdf', path: '/uploads/api_docs_v1.pdf' },
  { id_file: 2, id_user: 1, name: 'landing_page_mockup_v2.fig', path: '/uploads/landing_page_mockup_v2.fig' },
];

const MOCK_TASKS: Task[] = [
    {
        id_task: 1,
        title: 'Design new landing page',
        description: 'Create a modern and responsive design for the new landing page using Figma. Focus on user engagement and clear call-to-actions.',
        assignee_id: 2,
        assigner_id: 1,
        priority: Priority.HIGH,
        deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        date_created: new Date().toISOString(),
        id_file: 2,
        status: 'Pending',
    },
    {
        id_task: 2,
        title: 'Develop user authentication',
        description: 'Implement JWT-based authentication for the backend API. Include registration, login, and logout endpoints.',
        assignee_id: 3,
        assigner_id: 1,
        priority: Priority.HIGH,
        deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        date_created: new Date().toISOString(),
        status: 'Pending',
    },
    {
        id_task: 3,
        title: 'Setup CI/CD pipeline',
        description: 'Configure a continuous integration and deployment pipeline using GitHub Actions to automate testing and deployment.',
        assignee_id: 2,
        assigner_id: 1,
        priority: Priority.MEDIUM,
        deadline: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        date_created: new Date().toISOString(),
        status: 'Pending',
    },
    {
        id_task: 4,
        title: 'Write API documentation',
        description: 'Document all API endpoints using Swagger/OpenAPI. Ensure all parameters and responses are clearly described.',
        assignee_id: 3,
        assigner_id: 1,
        priority: Priority.LOW,
        deadline: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        date_created: new Date().toISOString(),
        date_submit: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        score: 1,
        submit_file_id: 1,
        status: 'Completed',
    },
    {
        id_task: 5,
        title: 'Organize project files',
        description: 'Personal task to organize project assets and documents in the shared drive.',
        assignee_id: 2,
        assigner_id: 2,
        priority: Priority.LOW,
        deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
        date_created: new Date().toISOString(),
        status: 'Pending',
    }
];

const readFileAsDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(file);
    });
};

interface GoogleProfile {
    email: string;
    name: string;
    picture: string;
}

const App: React.FC = () => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [users, setUsers] = useState<User[]>(MOCK_USERS);
    const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);
    const [files, setFiles] = useState<AppFile[]>(MOCK_FILES);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [isUserTasksModalOpen, setIsUserTasksModalOpen] = useState(false);
    const [viewingUser, setViewingUser] = useState<User | null>(null);

    const handleLogin = (email: string): boolean => {
        const user = users.find(u => u.email === email);
        if (user) {
            setCurrentUser(user);
            return true;
        }
        return false;
    };

    const handleGoogleLogin = (profile: GoogleProfile): boolean => {
        if (!profile || !profile.email) {
            return false;
        }

        const specialAdminEmail = 'nguyenhoa27b1@gmail.com';
        const profileEmail = profile.email.toLowerCase();
        
        let user = users.find(u => u.email.toLowerCase() === profileEmail);

        if (!user) {
            // Create a new user if one doesn't exist
            const newUser: User = {
                user_id: Date.now(), // mock ID
                email: profile.email,
                name: profile.name,
                picture: profile.picture,
                role: profileEmail === specialAdminEmail ? Role.ADMIN : Role.USER,
            };
            setUsers(prevUsers => [...prevUsers, newUser]);
            user = newUser;
        } else {
            // Update existing user's name, picture, and potentially role
            const updatedUser = { 
                ...user, 
                name: profile.name, 
                picture: profile.picture,
                // If this user is the special admin, ensure their role is admin.
                // Otherwise, keep their existing role.
                role: profileEmail === specialAdminEmail ? Role.ADMIN : user.role,
            };
            setUsers(prevUsers => prevUsers.map(u => u.user_id === updatedUser.user_id ? updatedUser : u));
            user = updatedUser;
        }
        
        setCurrentUser(user);
        return true;
    };

    const handleLogout = () => {
        // @ts-ignore
        if (window.google) {
            // @ts-ignore
            google.accounts.id.disableAutoSelect();
        }
        setCurrentUser(null);
    };
    
    const handleSelectTask = (task: Task) => {
        if (isUserTasksModalOpen) {
            handleCloseUserTasksModal();
        }
        setSelectedTask(task);
        setIsModalOpen(true);
    };

    const handleCreateTask = () => {
        setSelectedTask(null);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedTask(null);
    };

    const handleViewUserTasks = (userId: number) => {
        const user = users.find(u => u.user_id === userId);
        if (user) {
            setViewingUser(user);
            setIsUserTasksModalOpen(true);
        }
    };

    const handleCloseUserTasksModal = () => {
        setIsUserTasksModalOpen(false);
        setViewingUser(null);
    };

    const handleSaveTask = async (
        taskData: Omit<Task, 'id_task' | 'date_created'> & { id_task?: number },
        descriptionFile?: File | null
    ) => {
        let fileId: number | undefined | null = taskData.id_file;

        if (descriptionFile) {
            const fileContent = await readFileAsDataURL(descriptionFile);
            const newFile: AppFile = {
                id_file: Date.now() + Math.random(),
                id_user: currentUser!.user_id,
                name: descriptionFile.name,
                path: `/uploads/${descriptionFile.name}`,
                content: fileContent,
            };
            setFiles(prevFiles => [...prevFiles, newFile]);
            fileId = newFile.id_file;
        }

        if (taskData.id_task) { // Update existing task
            setTasks(tasks.map(t => t.id_task === taskData.id_task ? { ...t, ...taskData, id_file: fileId } : t));
        } else { // Create new task
            const newTask: Task = {
                ...taskData,
                id_task: Date.now(), // mock ID
                date_created: new Date().toISOString(),
                id_file: fileId,
            };
            setTasks([...tasks, newTask]);
        }
        handleCloseModal();
    };
    
    const handleDeleteTask = (taskId: number) => {
        setTasks(tasks.filter(t => t.id_task !== taskId));
        handleCloseModal();
    };

    const handleSubmitTask = async (taskId: number, file: File) => {
        const task = tasks.find(t => t.id_task === taskId);
        if (!task || !currentUser) return;

        const date_submit = new Date();
        const deadline = new Date(task.deadline);
        let score = 0;
        if (date_submit < deadline) score = 1;
        if (date_submit > deadline) score = -1;

        const fileContent = await readFileAsDataURL(file);
        const newFile: AppFile = {
            id_file: Date.now(),
            id_user: currentUser.user_id,
            name: file.name,
            path: `/uploads/submissions/${file.name}`,
            content: fileContent,
        };
        setFiles(prevFiles => [...prevFiles, newFile]);

        const updatedTask: Task = {
            ...task,
            status: 'Completed',
            date_submit: date_submit.toISOString(),
            score: score,
            submit_file_id: newFile.id_file,
        };

        setTasks(tasks.map(t => t.id_task === taskId ? updatedTask : t));
        handleCloseModal();
    };

    const handleOpenFile = (fileId: number) => {
        const file = files.find(f => f.id_file === fileId);
        if (file && file.content) {
            const newWindow = window.open();
            if (newWindow) {
                newWindow.location.href = file.content;
            }
        } else {
            alert("Mock file content is not available. Please upload a file during this session to view it.");
        }
    };

    const handleAddUser = (email: string, role: Role) => {
        const newUser: User = {
            user_id: Date.now(), // mock ID
            email,
            role
        };
        setUsers([...users, newUser]);
    };
    
    const handleUpdateUserRole = (userId: number, role: Role) => {
        setUsers(users.map(u => u.user_id === userId ? {...u, role} : u));
    };

    const handleDeleteUser = (userId: number) => {
        if (userId === 1) { // Prevent deleting super admin
            alert("Cannot delete the super admin account.");
            return;
        }
        setUsers(users.filter(u => u.user_id !== userId));
        // Optionally, reassign tasks from the deleted user
    };

    if (!currentUser) {
        return <Login onLogin={handleLogin} onGoogleLogin={handleGoogleLogin} />;
    }

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
            <Header currentUser={currentUser} onLogout={handleLogout} />
            <main>
                <Dashboard
                    currentUser={currentUser}
                    tasks={tasks}
                    users={users}
                    onSelectTask={handleSelectTask}
                    onCreateTask={handleCreateTask}
                    onAddUser={handleAddUser}
                    onUpdateUserRole={handleUpdateUserRole}
                    onDeleteUser={handleDeleteUser}
                    onViewUserTasks={handleViewUserTasks}
                />
            </main>
            <TaskModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                task={selectedTask}
                currentUser={currentUser}
                users={users}
                files={files}
                onSave={handleSaveTask}
                onDelete={handleDeleteTask}
                onSubmitTask={handleSubmitTask}
                onOpenFile={handleOpenFile}
            />
            <UserTasksModal
                isOpen={isUserTasksModalOpen}
                onClose={handleCloseUserTasksModal}
                user={viewingUser}
                tasks={tasks}
                users={users}
                onSelectTask={handleSelectTask}
            />
        </div>
    );
};

export default App;