import { auth, currentUser } from '@clerk/nextjs/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function getUserRole(userId: string): Promise<'admin' | 'user' | null> {
  if (!userId) return null;
  const supabase = createAdminClient();
  const { data } = await supabase
    .from('profiles')
    .select('role')
    .eq('clerk_id', userId)
    .single();
  return (data?.role as 'admin' | 'user') ?? null;
}

export async function isAdminUser(userId: string | null | undefined): Promise<boolean> {
  if (!userId) return false;

  // 1. Fast env-var user ID match
  if (process.env.ADMIN_USER_ID && userId === process.env.ADMIN_USER_ID) return true;

  // 2. Email match — works without webhook / profile row
  const adminEmail = (process.env.ADMIN_EMAIL ?? '').toLowerCase().trim();
  if (adminEmail) {
    try {
      const user = await currentUser();
      if (user?.emailAddresses?.some(
        (e) => e.emailAddress.toLowerCase() === adminEmail
      )) return true;
    } catch {
      // Clerk API unavailable — fall through to DB check
    }
  }

  // 3. Database profile role check (populated by webhook once it's set up)
  const role = await getUserRole(userId);
  return role === 'admin';
}

export async function requireAdmin(): Promise<string> {
  const { userId } = auth();
  if (!userId || !(await isAdminUser(userId))) {
    throw new Error('Unauthorized');
  }
  return userId;
}
