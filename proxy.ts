import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

// Everything needs a signed-in user unless it is listed here.
const isPublicRoute = createRouteMatcher([
  '/welcome',
  '/sign-in(.*)',
  '/sign-up(.*)',
]);

export default clerkMiddleware(async (auth, req) => {
  if (req.nextUrl.pathname === '/') {
    const { userId } = await auth();
    // The front page for visitors and Home for users share one address
    if (!userId) return NextResponse.rewrite(new URL('/welcome', req.url));
    return;
  }
  if (req.nextUrl.pathname === '/welcome') {
    const { userId } = await auth();
    if (userId) return NextResponse.redirect(new URL('/', req.url));
  }
  if (!isPublicRoute(req)) await auth.protect();
});

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always check meetings, even if the ID looks like a file name
    '/meeting/:path*',
    '/(api|trpc)(.*)',
  ],
};
