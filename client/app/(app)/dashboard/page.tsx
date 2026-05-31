'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Code2, Star, FolderTree, Copy, Loader2, TrendingUp, History } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardBody } from '@/components/ui/Card';
import SnippetMiniList from '@/components/dashboard/SnippetMiniList';
import { listSnippets } from '@/lib/snippets';
import { listCategories } from '@/lib/categories';
import { timeAgo } from '@/lib/format';
import type { Snippet } from '@/lib/types';

interface Stats {
  total: number;
  favorites: number;
  categories: number;
  copies: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [mostUsed, setMostUsed] = useState<Snippet[]>([]);
  const [recentlyCopied, setRecentlyCopied] = useState<Snippet[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [allRes, catRes, mostUsedRes, recentRes] = await Promise.all([
        listSnippets({ sort: 'newest' }),
        listCategories(),
        // Most used: highest copyCount, copied at least once.
        listSnippets({ copied: true, sort: 'popular', limit: 5 }),
        // Recently copied: most recent lastUsedAt, copied at least once.
        listSnippets({ copied: true, sort: 'recent', limit: 5 }),
      ]);

      setStats({
        total: allRes.total,
        favorites: allRes.snippets.filter((s) => s.favorite).length,
        categories: catRes.count,
        copies: allRes.snippets.reduce((sum, s) => sum + s.copyCount, 0),
      });
      setMostUsed(mostUsedRes.snippets);
      setRecentlyCopied(recentRes.snippets);
    } catch {
      /* surface nothing on the dashboard; pages handle their own errors */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const cards = [
    { label: 'Total Snippets', value: stats?.total, icon: Code2 },
    { label: 'Favorites', value: stats?.favorites, icon: Star },
    { label: 'Categories', value: stats?.categories, icon: FolderTree },
    { label: 'Total Copies', value: stats?.copies, icon: Copy },
  ];

  return (
    <div>
      <PageHeader title="Dashboard" description="An overview of your snippet vault." />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardBody className="flex items-center gap-4 p-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/15 text-accent">
                <Icon size={20} />
              </span>
              <div>
                <p className="text-2xl font-semibold">
                  {loading ? <Loader2 size={20} className="animate-spin text-muted" /> : value ?? 0}
                </p>
                <p className="text-xs text-muted">{label}</p>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      {/* Most used + Recently copied */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-medium">
                <TrendingUp size={15} className="text-accent" />
                Most used
              </h2>
              <Link
                href="/snippets?sort=popular"
                className="text-xs font-medium text-accent hover:underline"
              >
                View all
              </Link>
            </div>
            {loading ? (
              <div className="flex items-center justify-center py-10 text-muted">
                <Loader2 size={20} className="animate-spin" />
              </div>
            ) : (
              <SnippetMiniList
                snippets={mostUsed}
                emptyText="No snippets copied yet. Copy one to see it here."
                metric={(s) => `${s.copyCount} ${s.copyCount === 1 ? 'copy' : 'copies'}`}
                onCopied={load}
              />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-medium">
                <History size={15} className="text-accent" />
                Recently copied
              </h2>
              <Link
                href="/snippets?sort=recent"
                className="text-xs font-medium text-accent hover:underline"
              >
                View all
              </Link>
            </div>
            {loading ? (
              <div className="flex items-center justify-center py-10 text-muted">
                <Loader2 size={20} className="animate-spin" />
              </div>
            ) : (
              <SnippetMiniList
                snippets={recentlyCopied}
                emptyText="Nothing copied recently."
                metric={(s) => `Copied ${timeAgo(s.lastUsedAt)}`}
                onCopied={load}
              />
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
