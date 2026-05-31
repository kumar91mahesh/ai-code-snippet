import { api } from './api';
import type {
  Snippet,
  SnippetInput,
  SnippetFilters,
  SnippetListResponse,
} from './types';

function buildQuery(filters: SnippetFilters = {}): string {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.category) params.set('category', filters.category);
  if (filters.language) params.set('language', filters.language);
  if (filters.favorite) params.set('favorite', 'true');
  if (filters.copied) params.set('copied', 'true');
  if (filters.sort) params.set('sort', filters.sort);
  if (filters.limit) params.set('limit', String(filters.limit));
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export function listSnippets(filters?: SnippetFilters) {
  return api<SnippetListResponse>(`/snippets${buildQuery(filters)}`);
}

export function getSnippet(id: string) {
  return api<{ snippet: Snippet }>(`/snippets/${id}`);
}

export function createSnippet(input: SnippetInput) {
  return api<{ snippet: Snippet }>('/snippets', { method: 'POST', body: input });
}

export function updateSnippet(id: string, input: Partial<SnippetInput>) {
  return api<{ snippet: Snippet }>(`/snippets/${id}`, { method: 'PUT', body: input });
}

export function deleteSnippet(id: string) {
  return api<{ message: string; id: string }>(`/snippets/${id}`, { method: 'DELETE' });
}

export function toggleFavorite(id: string) {
  return api<{ snippet: Snippet }>(`/snippets/${id}/favorite`, { method: 'PATCH' });
}

export function recordCopy(id: string) {
  return api<{ snippet: Snippet }>(`/snippets/${id}/copy`, { method: 'PATCH' });
}
