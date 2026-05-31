export interface Category {
  _id: string;
  name: string;
  color: string;
  userId?: string;
  createdAt?: string;
  updatedAt?: string;
}

/** Category as embedded (populated) on a snippet. */
export interface PopulatedCategory {
  _id: string;
  name: string;
  color: string;
}

export interface Snippet {
  _id: string;
  title: string;
  language: string;
  code: string;
  description: string;
  notes: string;
  tags: string[];
  favorite: boolean;
  copyCount: number;
  lastUsedAt: string | null;
  categoryId: PopulatedCategory | string | null;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface SnippetListResponse {
  count: number;
  total: number;
  page: number;
  limit: number;
  snippets: Snippet[];
}

export type SortOption = 'newest' | 'oldest' | 'alpha' | 'recent' | 'popular';

export interface SnippetFilters {
  search?: string;
  category?: string; // category id, or 'none'
  language?: string;
  favorite?: boolean;
  copied?: boolean; // only snippets copied at least once
  sort?: SortOption;
  limit?: number;
}

export interface SnippetInput {
  title: string;
  code: string;
  language?: string;
  description?: string;
  notes?: string;
  tags?: string[];
  favorite?: boolean;
  categoryId?: string | null;
}
