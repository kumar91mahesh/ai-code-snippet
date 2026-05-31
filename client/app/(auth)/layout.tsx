import Link from 'next/link';
import { Terminal, Search, Star, Copy, FolderTree } from 'lucide-react';

const features = [
  { icon: Search, text: 'Search across titles and code instantly' },
  { icon: FolderTree, text: 'Organize with categories and tags' },
  { icon: Star, text: 'Star your most-used snippets' },
  { icon: Copy, text: 'One-click copy, with usage tracking' },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left: brand / marketing panel (hidden on small screens) */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-surface p-10 lg:flex">
        {/* Accent glow */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />

        <Link href="/dashboard" className="relative flex items-center gap-2 text-lg font-semibold">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white">
            <Terminal size={18} />
          </span>
          Snippet Vault
        </Link>

        <div className="relative">
          <h2 className="text-2xl font-semibold leading-tight">
            Your private vault for
            <br />
            code snippets.
          </h2>
          <ul className="mt-8 space-y-4">
            {features.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-muted">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/15 text-accent">
                  <Icon size={16} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-muted/60">© {new Date().getFullYear()} Snippet Vault</p>
      </div>

      {/* Right: the form */}
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          {/* Brand shown only on small screens where the left panel is hidden */}
          <Link
            href="/dashboard"
            className="mb-8 flex items-center justify-center gap-2 text-lg font-semibold lg:hidden"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white">
              <Terminal size={18} />
            </span>
            Snippet Vault
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}
