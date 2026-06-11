'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, FileText, PlusCircle, MessageSquare, LogOut, PenLine } from 'lucide-react';
import { SignOutButton } from '@clerk/nextjs';

const links = [
  { href: '/admin/dashboard', label: 'Dashboard',  icon: LayoutDashboard },
  { href: '/admin/posts',     label: 'All Posts',   icon: FileText },
  { href: '/admin/posts/new', label: 'New Post',    icon: PlusCircle },
  { href: '/admin/comments',  label: 'Comments',    icon: MessageSquare },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === '/admin/dashboard' ? pathname === href : pathname.startsWith(href);

  return (
    <aside className="w-56 min-h-screen bg-card border-r border-border flex flex-col shrink-0">
      <div className="p-5 border-b border-border flex items-center gap-2">
        <PenLine size={16} className="text-amber-600 dark:text-amber-400" />
        <span className="font-serif font-bold text-base text-foreground tracking-tight">
          Admin Panel
        </span>
      </div>
      <nav className="flex-1 p-3 space-y-0.5">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive(href)
                ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400'
                : 'text-muted hover:text-foreground hover:bg-stone-100 dark:hover:bg-stone-800/40'
            }`}
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}
      </nav>
      <div className="p-3 border-t border-border">
        <SignOutButton>
          <button className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 w-full transition-colors">
            <LogOut size={16} />
            Sign out
          </button>
        </SignOutButton>
      </div>
    </aside>
  );
}
