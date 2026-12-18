import { Helmet } from "react-helmet-async"
import ThemeToggle from "@/components/theme/ThemeToggle"
import ColorModeButton from "@/components/color/ColorModeButton"
import AuthPopover from "@/components/auth/AuthPopover"
import ProfileDesign from "@/pages/home/ProfileDesign"

export default function HomePage() {
  return (
    <>
      <Helmet>
        <title>Garrett Polinsky</title>
        <meta name="description" content="Senior Software Engineer at Lattice." />
      </Helmet>
      <ProfileDesign auth={<AuthPopover />} theme={<ThemeControls />} />
    </>
  )
}

function ThemeControls() {
  return (
    <>
      <ThemeToggle triggerVariant="outline" triggerClassName="size-10 sm:size-8" />
      <ColorModeButton variant="outline" size="icon" className="size-10 sm:size-8" />
    </>
  )
}
