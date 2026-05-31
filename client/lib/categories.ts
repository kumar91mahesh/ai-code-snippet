import { api } from './api';
import type { Category } from './types';

export function listCategories() {
  return api<{ count: number; categories: Category[] }>('/categories');
}

export function createCategory(input: { name: string; color?: string }) {
  return api<{ category: Category }>('/categories', { method: 'POST', body: input });
}

export function updateCategory(id: string, input: { name?: string; color?: string }) {
  return api<{ category: Category }>(`/categories/${id}`, { method: 'PUT', body: input });
}

export function deleteCategory(id: string) {
  return api<{ message: string; id: string }>(`/categories/${id}`, { method: 'DELETE' });
}
