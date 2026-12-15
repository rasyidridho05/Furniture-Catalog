import type { Furniture } from '../types/furniture';
import type { DataForm } from '../components/FormAdd';
import { apiRequest } from './apiClient';

export const getAllFurniture = () => apiRequest<Furniture[]>('/furniture');

export const createFurniture = (data: DataForm) =>
  apiRequest<Furniture>('/furniture', {
    method: 'POST',
    body: JSON.stringify(data),
    withAuth: true,
  });

export const updateFurniture = (id: number, data: DataForm) =>
  apiRequest<Furniture>(`/furniture/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
    withAuth: true,
  });

export const deleteFurniture = (id: number) =>
  apiRequest<{ message: string }>(`/furniture/${id}`, {
    method: 'DELETE',
    withAuth: true,
  });
