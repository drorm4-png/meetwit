/**
 * Middleware for authentication and protected routes
 * Redirects unauthenticated users from protected routes to home/login
 */

import { NextRequest, NextResponse } from 'next/server';

// Routes that require authentication
const PROTECTED_ROUTES = [
  '/dashboard',
  '/settings',
  '/chat',
  '/meetings',
  '/profile/edit',
  '/rate',
  '/stripe-onboard',
];

// Routes that are public (no auth required)
const PUBLIC_ROUTES = [
  '/',
  '/page',
  '/browse',
  '/profile',
  '/login',
  '/signup',
  '/onboarding',
  '/api',
];

/**
 * Check if route is protected
 */
function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTES.some((route) => {
    if (route === pathname) return true;
    // Also match dynamic routes like /profile/[id]
    return pathname.startsWith(route + '/');
  });
}

/**
 * Check if route is public
 */
function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some((route) => {
    if (route === pathname) return true;
    return pathname.startsWith(route + '/');
  });
}

/**
 * Get auth token from request
 * Supports both cookies and Authorization header
 */
function getAuthToken(request: NextRequest): string | null {
  // Check Authorization header first
  const authHeader = request.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }

  // Fall back to cookies (Supabase session)
  const supabaseAuth = request.cookies.get('sb-auth-token')?.value;
  if (supabaseAuth) {
    return supabaseAuth;
  }

  // Check for Supabase session cookie
  const sessionCookie = request.cookies.get('sb:token')?.value;
  if (sessionCookie) {
    return sessionCookie;
  }

  // Last resort: check localStorage value passed in header (for SSR)
  const userInfo = request.headers.get('x-user-info');
  if (userInfo) {
    try {
      const user = JSON.parse(userInfo);
      return user.id ? 'valid' : null;
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Main middleware function
 */
export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Skip middleware for API routes, static files, and images
  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    pathname.match(/\.(js|css|jpg|jpeg|png|gif|svg|ico)$/)
  ) {
    return NextResponse.next();
  }

  const isProtected = isProtectedRoute(pathname);
  const authToken = getAuthToken(request);
  const isAuthenticated = !!authToken;

  // If route is protected and user is not authenticated, redirect to home
  if (isProtected && !isAuthenticated) {
    return NextResponse.redirect(new URL('/browse', request.url));
  }

  // If user is authenticated and trying to access login/signup, allow it
  // (they might want to switch accounts)
  if (isAuthenticated && (pathname === '/login' || pathname === '/signup')) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

/**
 * Configure which routes to run middleware on
 */
export const config = {
  matcher: [
    // Match all paths except static files
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
};
