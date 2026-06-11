import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isAdminUser } from '@/lib/auth';
import { slugify } from '@/lib/utils';

type Params = { params: { id: string } };

export async function PATCH(request: Request, { params }: Params) {
  const { userId } = auth();
  if (!userId || !(await isAdminUser(userId))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const updates: Record<string, unknown> = { ...body };

  if (body.title && !body.slug) {
    updates.slug = slugify(body.title);
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('posts')
    .update(updates)
    .eq('id', params.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function DELETE(_request: Request, { params }: Params) {
  const { userId } = auth();
  if (!userId || !(await isAdminUser(userId))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createAdminClient();
  const { error } = await supabase.from('posts').delete().eq('id', params.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
