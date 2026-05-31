import PageHeader from '@/components/ui/PageHeader';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

export default function SettingsPage() {
  return (
    <div className="max-w-2xl">
      <PageHeader title="Settings" description="Manage your account and preferences." />

      <Card>
        <CardHeader>
          <h2 className="text-sm font-medium">Profile</h2>
        </CardHeader>
        <CardBody className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">Name</label>
            <Input placeholder="Your name" defaultValue="Mahesh Kumar" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">Email</label>
            <Input type="email" placeholder="you@example.com" defaultValue="maheshk@example.com" />
          </div>
          <div className="pt-2">
            <Button>Save changes</Button>
          </div>
        </CardBody>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <h2 className="text-sm font-medium text-red-400">Danger zone</h2>
        </CardHeader>
        <CardBody className="flex items-center justify-between">
          <p className="text-sm text-muted">Sign out of your account on this device.</p>
          <Button variant="danger">Log out</Button>
        </CardBody>
      </Card>
    </div>
  );
}
