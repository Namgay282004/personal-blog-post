import { auth, currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import AdminSidebar from '@/components/admin/AdminSidebar';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { userId } = auth();
  if (!userId) redirect('/sign-in');

  // 1. Env-var user ID fast path
  const isEnvAdmin = userId === process.env.ADMIN_USER_ID;

  if (!isEnvAdmin) {
    // 2. Email match (works before webhook / profile row exists)
    // Wrap in try-catch so Clerk API failures don't crash to error page
    try {
      const user = await currentUser();
      const adminEmail = (process.env.ADMIN_EMAIL ?? process.env.NEXT_PUBLIC_ADMIN_EMAIL ?? '').toLowerCase();
      const isEmailAdmin =
        !!adminEmail &&
        (user?.emailAddresses?.some(
          (e) => e.emailAddress.toLowerCase() === adminEmail
        ) ?? false);

      if (isEmailAdmin) {
        // ✓ authorised via email — fall through to render
      } else {
        // 3. Database profile role check
        const supabase = createAdminClient();
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('clerk_id', userId)
          .single();

        if (profile?.role !== 'admin') redirect('/');
      }
    } catch (err) {
      // If err is a Next.js redirect, re-throw it so the framework handles it
      if ((err as { digest?: string })?.digest?.startsWith('NEXT_REDIRECT')) throw err;
      // Otherwise fall back to checking the database
      try {
        const supabase = createAdminClient();
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('clerk_id', userId)
          .single();
        if (profile?.role !== 'admin') redirect('/');
      } catch (dbErr) {
        if ((dbErr as { digest?: string })?.digest?.startsWith('NEXT_REDIRECT')) throw dbErr;
        redirect('/');
      }
    }
  }

  return (
    <div className="min-h-screen flex bg-stone-50 dark:bg-stone-950">
      <AdminSidebar />
      <main className="flex-1 p-8 overflow-auto">{children}</main>
    </div>
  );
}
