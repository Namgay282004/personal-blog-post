import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isAdminUser } from '@/lib/auth';
import { slugify } from '@/lib/utils';

export async function POST(request: Request) {
  const { userId } = auth();
  if (!userId || !(await isAdminUser(userId))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { title, slug: rawSlug, content, excerpt, cover_image_url, tags, status } = body;

  if (!title || !content) {
    return NextResponse.json({ error: 'Title and content are required' }, { status: 400 });
  }

  const supabase = createAdminClient();
  const slug = rawSlug?.trim() || slugify(title);

  const { data, error } = await supabase
    .from('posts')
    .insert({
      title,
      slug,
      content,
      excerpt:         excerpt || null,
      cover_image_url: cover_image_url || null,
      tags:            tags ?? [],
      status:          status ?? 'draft',
      author_id:       userId,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
