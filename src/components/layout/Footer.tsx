import Link from 'next/link';
import { Mail } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/components/ui/SocialIcons';

export default function Footer() {
  return (
    <footer className="border-t border-border mt-auto">
      <div className="container mx-auto px-4 max-w-5xl py-12">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <p className="font-serif font-bold text-lg text-foreground mb-2">
              Namgay<span className="text-amber-600 dark:text-amber-400">.</span>
            </p>
            <p className="text-sm text-muted leading-relaxed">
              A developer&apos;s space for sharing thoughts on web development, design patterns,
              and the tools I love building with.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted mb-3">
              Navigation
            </p>
            <div className="flex flex-col gap-2">
              {([['/', 'Home'], ['/blog', 'Blog'], ['/about', 'About']] as const).map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  className="text-sm text-muted hover:text-foreground transition-colors w-fit"
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Connect */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted mb-3">
              Connect
            </p>
            <div className="flex flex-col gap-2">
              <a
                href="https://github.com/Namgay282004"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-muted hover:text-foreground transition-colors w-fit"
              >
                <GithubIcon size={14} /> GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/namgay-wangchuk-b58729379"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-muted hover:text-foreground transition-colors w-fit"
              >
                <LinkedinIcon size={14} /> LinkedIn
              </a>
              <a
                href="mailto:02230290.cst@rub.edu.bt"
                className="flex items-center gap-2 text-sm text-muted hover:text-foreground transition-colors w-fit"
              >
                <Mail size={14} /> Email
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted">
          <span>© {new Date().getFullYear()} Namgay Wangchuk</span>
          <span>Built with Next.js · Supabase · Clerk · Vercel</span>
        </div>
      </div>
    </footer>
  );
}
