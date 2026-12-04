import { createBrowserRouter } from 'react-router';
import { SiteLayout } from '../layouts/SiteLayout';

// Pages are lazy-loaded per route (code splitting). Each page module exports `Component`. Every page sits in the
// site layout (header with the account state, S1.4-P1).
export const router = createBrowserRouter([
  {
    element: <SiteLayout />,
    children: [
      { path: '/', lazy: () => import('../pages/home/HomePage') },
      { path: '/sign-up', lazy: () => import('../pages/sign-up/SignUpPage') },
      { path: '/sign-in', lazy: () => import('../pages/sign-in/SignInPage') },
      { path: '/verify-email', lazy: () => import('../pages/verify-email/VerifyEmailPage') },
      { path: '/forgot-password', lazy: () => import('../pages/forgot-password/ForgotPasswordPage') },
      { path: '/reset-password', lazy: () => import('../pages/reset-password/ResetPasswordPage') },
      { path: '/account', lazy: () => import('../pages/account/AccountPage') },
      { path: '/riders/:username', lazy: () => import('../pages/public-rider/PublicRiderPage') },
      { path: '*', lazy: () => import('../pages/not-found/NotFoundPage') },
    ],
  },
]);
