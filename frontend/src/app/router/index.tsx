import { lazy, Suspense } from "react"
import { BrowserRouter, Outlet, Route, Routes } from "react-router-dom"

import { AppLayout } from "@/app/layouts/AppLayout"
import { AuthLayout } from "@/app/layouts/AuthLayout"
import { PublicLayout } from "@/app/layouts/PublicLayout"
import { GuestOnly, RequireAuth } from "@/app/router/guards"
import { paths } from "@/app/router/paths"
import { GoogleAuthBridge } from "@/features/auth/components/GoogleAuthBridge"

// Each area loads on demand, so visitors to the marketing page don't download
// the app, and the app doesn't download the marketing animations.
const LandingPage = lazy(() => import("@/features/landing").then((m) => ({ default: m.LandingPage })))
const AuthPage = lazy(() => import("@/features/auth").then((m) => ({ default: m.AuthPage })))
const DashboardPage = lazy(() => import("@/features/dashboard").then((m) => ({ default: m.DashboardPage })))
const InboxPage = lazy(() => import("@/features/inbox").then((m) => ({ default: m.InboxPage })))
const SettingsPage = lazy(() => import("@/features/settings").then((m) => ({ default: m.SettingsPage })))
const PrivacyPage = lazy(() => import("@/features/legal/pages/PrivacyPage").then((m) => ({ default: m.PrivacyPage })))
const TermsPage = lazy(() => import("@/features/legal/pages/TermsPage").then((m) => ({ default: m.TermsPage })))
const NotFoundPage = lazy(() => import("@/app/pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage })))

function PageFallback() {
  return <div className="min-h-svh bg-background" />
}

function Lazy() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Outlet />
    </Suspense>
  )
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Lazy />}>
          <Route element={<PublicLayout />}>
            <Route path={paths.home} element={<LandingPage />} />
            <Route path={paths.privacy} element={<PrivacyPage />} />
            <Route path={paths.terms} element={<TermsPage />} />
          </Route>

          <Route
            element={
              <GuestOnly>
                <AuthLayout />
              </GuestOnly>
            }
          >
            <Route path={paths.auth} element={<AuthPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route
          path={paths.appRoot}
          element={
            <GoogleAuthBridge>
              <RequireAuth>
                <AppLayout />
              </RequireAuth>
            </GoogleAuthBridge>
          }
        >
          <Route
            index
            element={
              <Suspense fallback={null}>
                <DashboardPage />
              </Suspense>
            }
          />
          <Route
            path="inbox/:emailId?"
            element={
              <Suspense fallback={null}>
                <InboxPage />
              </Suspense>
            }
          />
          <Route
            path="settings"
            element={
              <Suspense fallback={null}>
                <SettingsPage />
              </Suspense>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
