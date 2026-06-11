import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import PostCard from '@/components/blog/PostCard';
import NewsletterSignup from '@/components/ui/NewsletterSignup';
import { ArrowRight, Mail, BookOpen, Rss } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/components/ui/SocialIcons';
import type { Post } from '@/types';

export const metadata = {
  title: "Namgay's Blog Home",
  description: 'I’m a Software Engineering undergraduate student documenting my evolution as a developer. This blog is my digital sandbox; filled with exhaustive breakdowns of backend architecture, database mechanics, and modern web development. Translating complex computing concepts into clear, visual, and practical ideas.',
};

export default async function HomePage() {
  const supabase = createClient();
  const { data: posts } = await supabase
    .from('posts')
    .select('id, title, slug, excerpt, cover_image_url, created_at, tags, status')
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(4);

  return (
    <div>
      {/* ── Hero ───────────────────────────────────────── */}
      <section className="relative min-h-[calc(100vh-4rem)] flex items-center overflow-hidden">
        {/* Static dot grid */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.045] dark:opacity-[0.06]"
          style={{
            backgroundImage: 'radial-gradient(circle, #B45309 1.5px, transparent 1.5px)',
            backgroundSize: '26px 26px',
          }}
        />

        {/* Warm ambient glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-amber-400/10 dark:bg-amber-500/10 blur-[100px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-40 bottom-0 w-[500px] h-[400px] rounded-full bg-amber-300/5 dark:bg-amber-600/5 blur-3xl"
        />

        <div className="relative z-10 container mx-auto px-6 max-w-6xl py-16">
          <div className="flex items-center">

            {/* ── Left column ── */}
            <div className="animate-fade-in-up max-w-2xl">
              {/* Headline */}
              <h1 className="font-serif text-6xl sm:text-7xl lg:text-8xl font-bold leading-[1.0] tracking-tight mb-6">
                Ideas,{' '}
                <em className="text-amber-600 dark:text-amber-400 italic">Code</em>
                <br />
                <span>&amp;&nbsp;Stories</span>
              </h1>

              <p className="text-base sm:text-lg text-muted leading-relaxed mb-10 max-w-lg">
                Hi, I&apos;m{' '}
                <span className="font-semibold text-foreground">Namgay Wangchuk</span> I’m a Software Engineering undergraduate student documenting my evolution as a developer. This blog is my digital sandbox; filled with exhaustive breakdowns of backend architecture, database mechanics, and modern web development. Translating complex computing concepts into clear, visual, and practical ideas.
              </p>

              {/* CTA buttons */}
              <div className="flex flex-wrap gap-3 mb-10">
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-sm font-semibold hover:bg-stone-700 dark:hover:bg-white transition-colors shadow-md shadow-stone-300/30 dark:shadow-none"
                >
                  <BookOpen size={15} />
                  Read Blog
                </Link>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-border text-foreground text-sm font-semibold hover:bg-stone-100 dark:hover:bg-stone-800/60 transition-colors"
                >
                  About Me <ArrowRight size={14} />
                </Link>
              </div>

              {/* Social links */}
              <div className="flex items-center gap-5 text-muted">
                <a
                  href="https://github.com/Namgay282004"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-foreground transition-colors"
                  aria-label="GitHub"
                >
                  <GithubIcon size={20} />
                </a>
                <a
                  href="https://www.linkedin.com/in/namgay-wangchuk-b58729379"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-foreground transition-colors"
                  aria-label="LinkedIn"
                >
                  <LinkedinIcon size={20} />
                </a>
                <a
                  href="mailto:02230290.cst@rub.edu.bt"
                  className="hover:text-foreground transition-colors"
                  aria-label="Email"
                >
                  <Mail size={20} />
                </a>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── Featured Posts ───────────────────────────────── */}
      <section className="container mx-auto px-4 py-20 max-w-5xl">
        <div className="flex items-center justify-between mb-10">
          <div className="animate-fade-in-up">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-1">
              {'// Recent transmissions'}
            </p>
            <h2 className="font-serif text-3xl font-bold text-foreground">Featured Posts</h2>
          </div>
          <Link
            href="/blog"
            className="flex items-center gap-1.5 text-sm text-amber-700 dark:text-amber-400 hover:underline font-medium underline-offset-2"
          >
            View all <ArrowRight size={14} />
          </Link>
        </div>

        {posts && posts.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {(posts as unknown as Post[]).map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border py-20 text-center text-muted">
            No posts yet — check back soon.
          </div>
        )}
      </section>

      {/* ── Newsletter ──────────────────────────────────── */}
      <section className="bg-amber-50 dark:bg-stone-900/60 border-y border-border">
        <div className="container mx-auto px-4 py-16 max-w-2xl text-center">
          <Rss className="mx-auto mb-4 text-amber-600 dark:text-amber-400" size={26} />
          <h2 className="font-serif text-2xl font-bold text-foreground mb-3">
            Stay in the loop
          </h2>
          <p className="text-muted mb-7 text-sm leading-relaxed">
            New posts on web development, tools, and college projects — delivered straight to
            your inbox. No spam, ever.
          </p>
          <NewsletterSignup />
        </div>
      </section>
    </div>
  );
}
