export interface Todo {
  id: string;
  userId: string;
  taskName: string;
  description?: string;
  status: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  createdBy?: string;
  updatedBy?: string;
  deletedBy?: string;
  deletedAt?: Date;
}
