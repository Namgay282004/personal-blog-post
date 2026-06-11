'use client';

import { useUser } from '@clerk/nextjs';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { UserRole } from '@/types';

type UseRoleReturn = {
  role: UserRole | null;
  isAdmin: boolean;
  isLoading: boolean;
};

export function useRole(): UseRoleReturn {
  const { user, isLoaded } = useUser();
  const [role, setRole]       = useState<UserRole | null>(null);
  const [isLoading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoaded) return;

    if (!user) {
      setRole(null);
      setLoading(false);
      return;
    }

    // Fast client-side check: email matches NEXT_PUBLIC_ADMIN_EMAIL env var.
    // This works immediately without needing the webhook / profiles row.
    const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL;
    const isEmailAdmin =
      !!adminEmail &&
      user.emailAddresses.some((e) => e.emailAddress === adminEmail);

    if (isEmailAdmin) {
      setRole('admin');
      setLoading(false);
      return;
    }

    // Otherwise fall back to the profiles table (populated once webhook runs)
    const supabase = createClient();
    supabase
      .from('profiles')
      .select('role')
      .eq('clerk_id', user.id)
      .single()
      .then(({ data }) => {
        setRole((data?.role as UserRole) ?? 'user');
        setLoading(false);
      });
  }, [user, isLoaded]);

  return { role, isAdmin: role === 'admin', isLoading };
}
