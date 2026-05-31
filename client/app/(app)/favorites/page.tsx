import { Star } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardBody } from '@/components/ui/Card';

export default function FavoritesPage() {
  return (
    <div>
      <PageHeader
        title="Favorites"
        description="Quick access to the snippets you starred."
      />

      <Card>
        <CardBody className="flex flex-col items-center justify-center gap-3 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface-hover text-muted">
            <Star size={24} />
          </span>
          <div>
            <p className="font-medium">No favorites yet</p>
            <p className="mt-1 text-sm text-muted">
              Star a snippet and it will show up here.
            </p>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
