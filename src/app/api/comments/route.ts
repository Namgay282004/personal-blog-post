import { auth, currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const postId = searchParams.get('post_id');
  if (!postId) return NextResponse.json({ error: 'post_id required' }, { status: 400 });

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('comments')
    .select('*')
    .eq('post_id', postId)
    .order('created_at', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const { userId } = auth();
  if (!userId) return NextResponse.json({ error: 'Sign in to comment' }, { status: 401 });

  const user = await currentUser();
  const body = await request.json();
  const { post_id, content, parent_comment_id } = body;

  if (!post_id || !content?.trim()) {
    return NextResponse.json({ error: 'post_id and content are required' }, { status: 400 });
  }

  const userName = user?.firstName
    ? `${user.firstName} ${user.lastName ?? ''}`.trim()
    : (user?.emailAddresses[0]?.emailAddress ?? 'Anonymous');

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('comments')
    .insert({
      post_id,
      user_id:           userId,
      user_name:         userName,
      user_avatar:       user?.imageUrl ?? null,
      content:           content.trim(),
      parent_comment_id: parent_comment_id ?? null,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
