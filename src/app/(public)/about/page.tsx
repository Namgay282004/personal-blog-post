import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail, Code2, Coffee, GraduationCap } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/components/ui/SocialIcons';

export const metadata: Metadata = {
  title: 'About',
  description: 'About Namgay Wangchuk — software engineering student at CST, Rinchending.',
};

const stack = ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'PostgreSQL', 'Node.js', 'Git'];

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-14 max-w-2xl">
      {/* Header label */}
      <p className="text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-2">
        {'// About'}
      </p>

      {/* Profile row */}
      <div className="flex items-center gap-5 mb-8">
        <div className="h-20 w-20 flex-shrink-0 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-200/50 dark:shadow-amber-900/30">
          <span className="font-serif text-white text-3xl font-bold select-none">N</span>
        </div>
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground">
            Namgay Wangchuk
          </h1>
          <p className="text-amber-700 dark:text-amber-400 font-medium mt-1 text-sm flex items-center gap-1.5">
            <GraduationCap size={14} /> 3rd Year · Software Engineering · CST, Rinchending
          </p>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-amber-400/60 via-amber-200/30 to-transparent dark:from-amber-600/40 dark:via-amber-900/20 mb-8" />

      {/* Bio */}
      <div className="space-y-4 text-muted leading-relaxed mb-10">
        <p className="flex gap-3">
          <Code2 size={18} className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
          <span>
            Hi! I&apos;m a third year Software Engineering student at the College of Science and
            Technology, Rinchending, Royal University of Bhutan. I&apos;m passionate about
            full-stack web development and love turning ideas into real products.
          </span>
        </p>
        <p className="flex gap-3">
          <Coffee size={18} className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
          <span>
            I started this blog to share what I&apos;m learning; tutorials, project write-ups,
            and whatever catches my curiosity. Feel free to reach out if you want to chat
            about code or collaborate on something.
          </span>
        </p>
      </div>

      {/* Tech stack */}
      <div className="mb-10">
        <h2 className="font-serif text-lg font-bold text-foreground mb-4">Tech Stack</h2>
        <div className="flex flex-wrap gap-2">
          {stack.map((tech) => (
            <span
              key={tech}
              className="px-3 py-1.5 rounded-xl text-sm bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/30 font-medium"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Links */}
      <div className="flex flex-wrap items-center gap-4">
        <a
          href="https://github.com/Namgay282004"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-sm text-muted hover:text-foreground transition-colors"
        >
          <GithubIcon size={16} /> GitHub
        </a>
        <a
          href="https://www.linkedin.com/in/namgay-wangchuk-b58729379"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-sm text-muted hover:text-foreground transition-colors"
        >
          <LinkedinIcon size={16} /> LinkedIn
        </a>
        <a
          href="mailto:02230290.cst@rub.edu.bt"
          className="flex items-center gap-2 text-sm text-muted hover:text-foreground transition-colors"
        >
          <Mail size={16} /> 02230290.cst@rub.edu.bt
        </a>
      </div>

      <div className="mt-10 pt-8 border-t border-border">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm font-medium text-amber-700 dark:text-amber-400 hover:underline underline-offset-2"
        >
          ← Browse the blog
        </Link>
      </div>
    </div>
  );
}
