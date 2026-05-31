import { redirect } from 'next/navigation';

export default function Home() {
  // Entry point — send users to the dashboard.
  // (Swap for an auth check / landing page later.)
  redirect('/dashboard');
}
