import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useConfigContext } from "@/context/ConfigContext"
import type { ComponentProps } from "react"

/**
 * One click flips between light and dark. Choosing "System" lives in the theme picker, so this stays a simple
 * button instead of a menu with three choices.
 */
export default function ColorModeButton(props: Omit<ComponentProps<typeof Button>, "onClick" | "children">) {
  const { isDark, setColorMode } = useConfigContext()
  const next = isDark ? "light" : "dark"

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button {...props} aria-label={`Switch to ${next} mode`} onClick={() => setColorMode(next)}>
            {isDark ? <Moon /> : <Sun />}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Switch to {next} mode</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
