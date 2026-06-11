import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isAdminUser } from '@/lib/auth';

type Params = { params: { id: string } };

export async function DELETE(_request: Request, { params }: Params) {
  const { userId } = auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const supabase = createAdminClient();

  // Fetch the comment to check ownership
  const { data: comment } = await supabase
    .from('comments')
    .select('user_id')
    .eq('id', params.id)
    .single();

  if (!comment) return NextResponse.json({ error: 'Comment not found' }, { status: 404 });

  const isOwner = comment.user_id === userId;
  const isAdmin = await isAdminUser(userId);

  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { error } = await supabase.from('comments').delete().eq('id', params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
