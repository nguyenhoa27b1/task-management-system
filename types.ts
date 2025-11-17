export enum Role {
  ADMIN = 'admin',
  USER = 'user',
}

export enum Priority {
  LOW = 1,
  MEDIUM = 2,
  HIGH = 3,
}

export interface User {
  user_id: number;
  email: string;
  role: Role;
  name?: string;
  picture?: string;
  // password hash would be here in a real backend
}

export interface AppFile {
  id_file: number;
  id_user: number;
  name: string;
  path: string; // a mock path or filename
  content?: string; // Base64 data URL for mock opening
}

export interface Task {
  id_task: number;
  title: string;
  description: string;
  assignee_id: number;
  assigner_id: number;
  priority: Priority;
  deadline: string; // ISO string date
  date_created: string; // ISO string date
  date_submit?: string | null;
  id_file?: number | null;
  submit_file_id?: number | null;
  score?: number | null;
  status: 'Pending' | 'Completed';
}