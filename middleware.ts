import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';

export async function middleware(request: NextRequest) {
    const path = request.nextUrl.pathname;

    // Define pathways
    // 1. Client Portal: /client/* -> Requires Access Code Cookie
    // 2. Admin/Internal: / (root), /report/*, /reports/* -> Requires Monday.com Login

    const isClientPath = path.startsWith('/client');
    const isProtectedAdminPath = path === '/' || path.startsWith('/report');

    // Check Access Code (for Clients)
    const hasAccessCode = request.cookies.has('site_access_token');

    // Check NextAuth Session (for Admins)
    const session = await auth();
    const isAuthenticatedAdmin = !!session?.user;

    // --- CLIENT PORTAL PROTECTION ---
    if (isClientPath) {
        if (!hasAccessCode) {
            const url = request.nextUrl.clone();
            url.pathname = '/login';
            return NextResponse.redirect(url);
        }
        return NextResponse.next();
    }

    // --- ADMIN PROTECTION ---
    if (isProtectedAdminPath) {
        if (!isAuthenticatedAdmin) {
            const url = request.nextUrl.clone();
            url.pathname = '/login';
            return NextResponse.redirect(url);
        }
        return NextResponse.next();
    }

    // --- LOGIN PAGE ---
    // If logged in as Admin -> Go to Dashboard
    if (path === '/login' && isAuthenticatedAdmin) {
        const url = request.nextUrl.clone();
        url.pathname = '/';
        return NextResponse.redirect(url);
    }
    // If has Access Code -> we don't necessarily redirect to home because home is for Admins.
    // But we might redirect to their last visited client page if we knew it, or just let them stay.
    // For now, let's keep them on login or redirect to a default if they manually went to login?
    // Actually, if they have an access code, they might still want to login as admin. So let them stay.

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public folder files (like concept-logo.png)
         */
        '/((?!api|_next/static|_next/image|favicon.ico|concept-logo.png).*)',
    ],
};
