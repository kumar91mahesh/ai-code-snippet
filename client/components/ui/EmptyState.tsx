import { ReactNode } from 'react';
import { type LucideIcon } from 'lucide-react';
import { Card, CardBody } from './Card';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}

export default function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <Card className="animate-fade-in">
      <CardBody className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface-hover text-muted">
          <Icon size={24} />
        </span>
        <div>
          <p className="font-medium">{title}</p>
          {description && <p className="mt-1 text-sm text-muted">{description}</p>}
        </div>
        {action}
      </CardBody>
    </Card>
  );
}
