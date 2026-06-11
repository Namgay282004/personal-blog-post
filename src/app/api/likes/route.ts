import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const postId = searchParams.get('post_id');
  if (!postId) return NextResponse.json({ error: 'post_id required' }, { status: 400 });

  const supabase = createAdminClient();
  const { count } = await supabase
    .from('likes')
    .select('*', { count: 'exact', head: true })
    .eq('post_id', postId);

  const { userId } = auth();
  let userLiked = false;
  if (userId) {
    const { data } = await supabase
      .from('likes')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', userId)
      .single();
    userLiked = !!data;
  }

  return NextResponse.json({ count: count ?? 0, userLiked });
}

export async function POST(request: Request) {
  const { userId } = auth();
  if (!userId) return NextResponse.json({ error: 'Sign in to like' }, { status: 401 });

  const { post_id } = await request.json();
  if (!post_id) return NextResponse.json({ error: 'post_id required' }, { status: 400 });

  const supabase = createAdminClient();

  // Toggle: delete if exists, insert if not
  const { data: existing } = await supabase
    .from('likes')
    .select('id')
    .eq('post_id', post_id)
    .eq('user_id', userId)
    .single();

  if (existing) {
    await supabase.from('likes').delete().eq('id', existing.id);
    return NextResponse.json({ liked: false });
  }

  await supabase.from('likes').insert({ post_id, user_id: userId });
  return NextResponse.json({ liked: true });
}
