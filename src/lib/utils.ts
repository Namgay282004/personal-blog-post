import { format } from 'date-fns';

export function formatDate(dateStr: string): string {
  return format(new Date(dateStr), 'MMMM d, yyyy');
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
