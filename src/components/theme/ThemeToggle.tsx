import { useMemo, useRef, useState } from "react"
import { Check, Monitor, Moon, Palette, Search, Shuffle, Sun } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Input } from "@/components/ui/input"
import { useConfigContext, type ColorMode } from "@/context/ConfigContext"
import { cn } from "@/lib/utils"
import { themes } from "./themes"

const MODES: { value: ColorMode; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
]

/**
 * Theme picker: every theme is shown as a small preview of its own colors, fonts and corner shape, so you can pick
 * by sight instead of by name. Each preview sits inside an element that carries the theme's class, which is how it
 * can show that theme's real colors while the rest of the popover keeps the current one.
 */
export default function ThemeSelector({
  triggerVariant = "ghost",
  triggerClassName,
}: { triggerVariant?: "ghost" | "outline"; triggerClassName?: string } = {}) {
  const { theme, setTheme, colorMode, setColorMode } = useConfigContext()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const grid = useRef<HTMLDivElement>(null)

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? themes.filter(t => t.label.toLowerCase().includes(q)) : themes
  }, [query])

  const current = themes.find(t => t.value === theme)

  const shuffle = () => {
    const others = themes.filter(t => t.value !== theme)
    setTheme(others[Math.floor(Math.random() * others.length)].value)
  }

  return (
    <Popover
      open={open}
      onOpenChange={next => {
        setOpen(next)
        if (!next) setQuery("")
      }}
    >
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <PopoverTrigger asChild>
              <Button variant={triggerVariant} size="icon" className={triggerClassName} aria-label="Change theme">
                <Palette />
              </Button>
            </PopoverTrigger>
          </TooltipTrigger>
          {/* The tooltip would sit on top of the open picker, so it only exists while the picker is closed */}
          {!open && (
            <TooltipContent>
              <p>Change theme</p>
            </TooltipContent>
          )}
        </Tooltip>
      </TooltipProvider>
      <PopoverContent
        align="end"
        className="w-[min(23rem,calc(100vw-2rem))] space-y-4 p-4"
        onOpenAutoFocus={() => {
          // Bring the theme you are on into view, since the list is long
          requestAnimationFrame(() =>
            grid.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: "center" }),
          )
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h4 className="leading-none font-semibold">Theme</h4>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {current?.label ?? "Custom"} · {themes.length} themes
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={shuffle}>
            <Shuffle />
            Shuffle
          </Button>
        </div>

        <div role="radiogroup" aria-label="Color mode" className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1">
          {MODES.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={colorMode === value}
              onClick={() => setColorMode(value)}
              className={cn(
                "flex cursor-pointer items-center justify-center gap-1.5 rounded-md py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                colorMode === value
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-4" />
              {label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={`Search ${themes.length} themes`}
            aria-label="Search themes"
            className="pl-9"
          />
        </div>

        <div ref={grid} className="-m-1 grid max-h-72 grid-cols-3 gap-1.5 overflow-y-auto p-1">
          {visible.map(t => (
            <ThemeSwatch
              key={t.value}
              value={t.value}
              label={t.label}
              selected={t.value === theme}
              onSelect={setTheme}
            />
          ))}
          {visible.length === 0 && (
            <p className="col-span-3 py-6 text-center text-sm text-muted-foreground">No theme matches “{query}”.</p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

function ThemeSwatch({
  value,
  label,
  selected,
  onSelect,
}: {
  value: string
  label: string
  selected: boolean
  onSelect: (value: string) => void
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={label}
      onClick={() => onSelect(value)}
      className={cn(
        "group cursor-pointer rounded-lg p-1 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        selected && "ring-2 ring-primary",
      )}
    >
      {/* Everything inside this box uses the swatch's theme, not the current one */}
      <div
        className={cn(
          value,
          "relative overflow-hidden rounded-[var(--radius)] border border-border bg-background p-2 text-foreground transition-transform group-hover:-translate-y-0.5",
        )}
      >
        <span className="block font-sans text-base leading-none font-bold">Aa</span>
        <span className="mt-2 flex gap-1">
          <span className="size-3.5 rounded-full bg-primary" />
          <span className="size-3.5 rounded-full border border-border bg-secondary" />
          <span className="size-3.5 rounded-full border border-border bg-accent" />
          <span className="size-3.5 rounded-full bg-chart-1" />
        </span>
        {selected && <Check className="absolute top-1.5 right-1.5 size-3.5 text-primary" />}
      </div>
      <span className="mt-1 block truncate px-0.5 text-[11px] text-muted-foreground group-hover:text-foreground">
        {label}
      </span>
    </button>
  )
}
