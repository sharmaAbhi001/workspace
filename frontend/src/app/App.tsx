import { AppProviders } from "@/app/providers/AppProviders"
import { AppRouter } from "@/app/router"
import { OfflineBanner } from "@/shared/components/system/OfflineBanner"

export default function App() {
  return (
    <AppProviders>
      <AppRouter />
      <OfflineBanner />
    </AppProviders>
  )
}
