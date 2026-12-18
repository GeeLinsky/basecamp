import { Suspense, lazy, useEffect } from "react"
import { Loader2 } from "lucide-react"
import { Routes, Route, useLocation, Navigate } from "react-router-dom"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import HomePage from "./pages/HomePage"
import PageNotFoundPage from "./pages/PageNotFoundPage"
import { useConfigContext } from "./context/ConfigContext"
import { Toaster } from "sonner"
import { IS_DEV } from "@/utils/env"

// The dashboard apps load only when someone opens them, so the front page does not download their code
const ComponentsShowcasePage = lazy(() => import("./pages/dashboard/ComponentShowcasePage"))
const DashboardLayout = lazy(() => import("./layout/DashboardLayout"))
const SettingsPage = lazy(() => import("./pages/dashboard/SettingsPage"))
const FuelUpPage = lazy(() => import("./pages/dashboard/FuelUpPage"))
const FuelUpStatsPage = lazy(() => import("./pages/dashboard/FuelUpStatsPage"))
const TimesUpPage = lazy(() => import("./pages/dashboard/TimesUpPage"))
const ZoneOutPage = lazy(() => import("./pages/dashboard/ZoneOutPage"))
const LightsOutPage = lazy(() => import("./pages/dashboard/LightsOutPage"))
const PeakOutPage = lazy(() => import("./pages/dashboard/PeakOutPage"))
const SteepUpPage = lazy(() => import("./pages/dashboard/SteepUpPage"))
const UsersPage = lazy(() => import("./pages/dashboard/UsersPage"))
const AuthCallbackPage = lazy(() => import("./pages/AuthCallbackPage"))

function RouteFallback() {
  return (
    <div className="flex min-h-svh items-center justify-center" role="status" aria-label="Loading">
      <Loader2 className="size-6 animate-spin text-muted-foreground" />
    </div>
  )
}

const App = () => {
  const { isDark, colorMode, theme, devtoolsEnabled } = useConfigContext()
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  useEffect(() => {
    const root = window.document.documentElement

    if (isDark) {
      root.classList.add("dark")
    } else {
      root.classList.remove("dark")
    }
    localStorage.setItem("color", colorMode)
  }, [isDark, colorMode])

  useEffect(() => {
    const prevTheme = localStorage.getItem("theme")
    if (prevTheme) document.body.classList.remove(prevTheme)

    document.body.classList.add(`${theme}`)
    localStorage.setItem("theme", `${theme}`)
  }, [theme])

  return (
    <>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />

          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route path="fuelup" element={<FuelUpPage />} />
            <Route path="fuelup/stats" element={<FuelUpStatsPage />} />
            <Route path="timesup" element={<TimesUpPage />} />
            <Route path="zoneout" element={<ZoneOutPage />} />
            <Route path="lightsout" element={<LightsOutPage />} />
            <Route path="peakout" element={<PeakOutPage />} />
            <Route path="steepup" element={<SteepUpPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="component-showcase" element={<ComponentsShowcasePage />} />

            <Route index element={<Navigate to="/404" replace />} />
          </Route>

          <Route path="/404" element={<PageNotFoundPage />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </Suspense>

      <Toaster richColors theme={isDark ? "dark" : "light"} />

      {IS_DEV && devtoolsEnabled && <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-right" />}
    </>
  )
}

export default App
