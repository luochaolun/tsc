
export interface Category {
  id: string;
  name: string;
}

export interface Prompt {
  id: string;
  categoryId: string;
  title: string;
  content: string;
  createdAt: number;
}

export type ViewMode = 'viewer' | 'admin';
