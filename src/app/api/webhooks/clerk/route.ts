import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

type ClerkUserEvent = {
  type: string;
  data: {
    id: string;
    email_addresses: { email_address: string; id: string }[];
    primary_email_address_id: string;
    first_name: string | null;
    last_name: string | null;
    username: string | null;
    image_url: string | null;
  };
};

export async function POST(request: Request) {
  const secret = process.env.CLERK_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 });
  }

  // Verify signature
  const headerPayload = headers();
  const svixId        = headerPayload.get('svix-id');
  const svixTimestamp = headerPayload.get('svix-timestamp');
  const svixSignature = headerPayload.get('svix-signature');

  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json({ error: 'Missing svix headers' }, { status: 400 });
  }

  const body = await request.text();
  const wh   = new Webhook(secret);

  let event: ClerkUserEvent;
  try {
    event = wh.verify(body, {
      'svix-id': svixId,
      'svix-timestamp': svixTimestamp,
      'svix-signature': svixSignature,
    }) as ClerkUserEvent;
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  if (event.type === 'user.created') {
    const { id, email_addresses, primary_email_address_id, first_name, last_name, username, image_url } = event.data;

    const primaryEmail = email_addresses.find((e) => e.id === primary_email_address_id)?.email_address ?? '';
    const adminEmail   = process.env.ADMIN_EMAIL ?? process.env.NEXT_PUBLIC_ADMIN_EMAIL ?? '';
    const role         = primaryEmail === adminEmail ? 'admin' : 'user';

    const displayName = [first_name, last_name].filter(Boolean).join(' ') || username || null;

    const supabase = createAdminClient();
    const { error } = await supabase.from('profiles').insert({
      clerk_id:   id,
      username:   displayName,
      email:      primaryEmail,
      role,
      avatar_url: image_url ?? null,
    });

    if (error) {
      console.error('[Webhook] Failed to create profile:', error.message);
      return NextResponse.json({ error: 'DB insert failed' }, { status: 500 });
    }

    console.log(`[Webhook] Created profile for ${primaryEmail} with role=${role}`);
  }

  if (event.type === 'user.updated') {
    const { id, first_name, last_name, username, image_url } = event.data;
    const displayName = [first_name, last_name].filter(Boolean).join(' ') || username || null;
    const supabase = createAdminClient();
    await supabase
      .from('profiles')
      .update({ username: displayName, avatar_url: image_url ?? null })
      .eq('clerk_id', id);
  }

  if (event.type === 'user.deleted') {
    const supabase = createAdminClient();
    await supabase.from('profiles').delete().eq('clerk_id', event.data.id);
  }

  return NextResponse.json({ received: true });
}
