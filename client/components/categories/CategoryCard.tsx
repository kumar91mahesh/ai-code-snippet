'use client';

import { useRouter } from 'next/navigation';
import { Folder, Pencil, Trash2, Code2, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { timeAgo } from '@/lib/format';
import type { Category } from '@/lib/types';

interface CategoryCardProps {
  category: Category;
  count: number | undefined; // snippet count (undefined while loading)
  onEdit: (c: Category) => void;
  onDelete: (c: Category) => void;
}

export default function CategoryCard({ category, count, onEdit, onDelete }: CategoryCardProps) {
  const router = useRouter();

  function open() {
    router.push(`/snippets?category=${category._id}`);
  }

  return (
    <Card className="group flex flex-col">
      <button onClick={open} className="flex flex-1 items-start gap-3 p-4 text-left">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${category.color}22`, color: category.color }}
        >
          <Folder size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <h3 className="truncate font-medium">{category.name}</h3>
            <ChevronRight
              size={15}
              className="text-muted opacity-0 transition-opacity group-hover:opacity-100"
            />
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
            <Code2 size={13} />
            {count === undefined ? '…' : `${count} ${count === 1 ? 'snippet' : 'snippets'}`}
          </p>
        </div>
      </button>

      <div className="flex items-center justify-between border-t border-border px-4 py-2">
        <span className="text-xs text-muted">Updated {timeAgo(category.updatedAt)}</span>
        <div className="flex items-center gap-0.5">
          <button
            onClick={() => onEdit(category)}
            className="rounded-md p-1.5 text-muted hover:bg-surface-hover hover:text-foreground"
            aria-label="Edit category"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={() => onDelete(category)}
            className="rounded-md p-1.5 text-muted hover:bg-surface-hover hover:text-red-400"
            aria-label="Delete category"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </Card>
  );
}
