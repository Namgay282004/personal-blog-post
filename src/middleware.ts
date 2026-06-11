import { authMiddleware } from '@clerk/nextjs/server';

export default authMiddleware({
  publicRoutes: [
    '/',
    '/about',
    '/blog',
    '/blog/(.*)',
    '/sign-in',
    '/sign-in/(.*)',
    '/sign-up',
    '/sign-up/(.*)',
    '/api/posts',
    '/api/posts/(.*)',
    '/api/likes',
    '/api/comments',
  ],
  ignoredRoutes: ['/api/webhooks/(.*)'],
});

export const config = {
  matcher: ['/((?!.+\\.[\\w]+$|_next).*)', '/', '/(api|trpc)(.*)'],
};
