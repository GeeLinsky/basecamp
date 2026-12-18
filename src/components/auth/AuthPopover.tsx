import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Link } from "react-router-dom"
import {
  ArrowLeft,
  ArrowRight,
  Blocks,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Moon,
  Settings,
  Timer,
  User,
  Users,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { UserAvatar } from "@/components/UserAvatar"
import { useAdmin } from "@/hooks/use-admin"
import { useAuth } from "@/context/AuthContext"
import { useUserDisplay } from "@/hooks/use-user-display"
import { createClient } from "@/lib/supabase/client"

const supabase = createClient()

const CONTACT_EMAIL = "garrett@geelinsky.com"

/**
 * The account button on the front page. Signed out, it opens a sign-in card (with a password reset flow). Signed in,
 * it opens a small launcher for the dashboard apps.
 */
export default function AuthPopover() {
  const { user, loading: authLoading, signOut } = useAuth()
  const { displayName } = useUserDisplay()
  const { isAdmin } = useAdmin()
  const [open, setOpen] = useState(false)

  if (authLoading) {
    return (
      <Button variant="outline" size="icon" className="size-10 sm:size-8" disabled>
        <Loader2 className="h-4 w-4 animate-spin" />
      </Button>
    )
  }

  const trigger = user ? (
    <button
      aria-label="Account menu"
      className="size-10 sm:size-8 cursor-pointer overflow-hidden rounded-full border-2 border-border transition-colors hover:border-primary"
    >
      <UserAvatar className="h-full w-full" fallbackClassName="text-xs" />
    </button>
  ) : (
    <Button variant="outline" size="icon" className="size-10 sm:size-8" aria-label="Sign in">
      <User className="h-4 w-4" />
    </Button>
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      {!user ? (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild>{trigger}</PopoverTrigger>
            </TooltipTrigger>
            {/* The tooltip would sit on top of the open card, so it only exists while the card is closed */}
            {!open && (
              <TooltipContent>
                <p>Sign In</p>
              </TooltipContent>
            )}
          </Tooltip>
        </TooltipProvider>
      ) : (
        <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      )}

      <PopoverContent align="start" className="w-[min(21rem,calc(100vw-2rem))] p-0">
        {user ? (
          <AccountMenu
            name={displayName || "User"}
            email={user.email ?? ""}
            isAdmin={isAdmin}
            onNavigate={() => setOpen(false)}
            onSignOut={async () => {
              await signOut()
              setOpen(false)
            }}
          />
        ) : (
          <SignInCard onSuccess={() => setOpen(false)} />
        )}
      </PopoverContent>
    </Popover>
  )
}

/* ----------------------------------------------------------------------------------------------------------------
 * Signed in
 * ------------------------------------------------------------------------------------------------------------- */

const APPS: { to: string; label: string; icon: LucideIcon; adminOnly?: boolean }[] = [
  { to: "/dashboard/fuelup", label: "FuelUp", icon: Flame },
  { to: "/dashboard/timesup", label: "TimesUp", icon: Timer },
  { to: "/dashboard/lightsout", label: "LightsOut", icon: Moon },
  { to: "/dashboard/users", label: "Users", icon: Users, adminOnly: true },
  { to: "/dashboard/component-showcase", label: "Component Showcase", icon: Blocks },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
]

function AccountMenu({
  name,
  email,
  isAdmin,
  onNavigate,
  onSignOut,
}: {
  name: string
  email: string
  isAdmin: boolean
  onNavigate: () => void
  onSignOut: () => void
}) {
  return (
    <div>
      <div className="flex items-center gap-3 border-b bg-muted/40 p-4">
        <UserAvatar className="size-11" />
        <div className="min-w-0">
          <p className="truncate font-semibold">{name}</p>
          <p className="truncate text-xs text-muted-foreground">{email}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 p-3">
        {APPS.filter(app => !app.adminOnly || isAdmin).map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            onClick={onNavigate}
            className="group flex flex-col gap-2 rounded-[var(--radius)] border bg-card p-3 text-sm font-medium transition hover:-translate-y-0.5 hover:border-primary/50 hover:bg-primary/5 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <span className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <Icon className="size-4" />
            </span>
            {label}
          </Link>
        ))}
      </div>

      <div className="border-t p-2">
        <Button variant="ghost" size="sm" className="w-full justify-start text-muted-foreground" onClick={onSignOut}>
          <LogOut />
          Sign Out
        </Button>
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------------------------------------------------------
 * Signed out
 * ------------------------------------------------------------------------------------------------------------- */

function SignInCard({ onSuccess }: { onSuccess: () => void }) {
  const [mode, setMode] = useState<"sign-in" | "forgot">("sign-in")

  return (
    <div>
      <div className="flex flex-col items-center gap-3 px-6 pt-7 pb-2 text-center">
        <span className="flex size-12 items-center justify-center rounded-[calc(var(--radius)*1.5)] bg-primary/10 text-primary ring-1 ring-primary/20">
          {mode === "sign-in" ? <Lock className="size-5" /> : <KeyRound className="size-5" />}
        </span>
        <div>
          <p className="text-lg font-bold tracking-tight">{mode === "sign-in" ? "Welcome" : "Reset your password"}</p>
          <p className="text-sm text-muted-foreground">
            {mode === "sign-in" ? "Sign in to continue" : "We'll email you a link to choose a new one"}
          </p>
        </div>
      </div>

      <div className="px-6 pb-6">
        {mode === "sign-in" ? (
          <SignInFields onSuccess={onSuccess} onForgot={() => setMode("forgot")} />
        ) : (
          <ForgotPasswordForm onBack={() => setMode("sign-in")} />
        )}
      </div>

      <div className="flex items-start gap-2.5 border-t bg-muted/40 px-6 py-4 text-xs text-muted-foreground">
        <Mail className="mt-0.5 size-3.5 shrink-0" />
        <p>
          Need an account? Send an email to{" "}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="font-medium text-foreground underline underline-offset-2 hover:text-primary"
          >
            {CONTACT_EMAIL}
          </a>
        </p>
      </div>
    </div>
  )
}

/** A text field with a small icon on the left, and room on the right for a button such as show/hide password. */
function IconField({
  icon: Icon,
  trailing,
  ...props
}: React.ComponentProps<typeof Input> & { icon: LucideIcon; trailing?: React.ReactNode }) {
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input {...props} className={`pl-9 ${trailing ? "pr-10" : ""}`} />
      {trailing && <div className="absolute top-1/2 right-1 -translate-y-1/2">{trailing}</div>}
    </div>
  )
}

const signInSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
})

type SignInValues = z.infer<typeof signInSchema>

function SignInFields({ onSuccess, onForgot }: { onSuccess: () => void; onForgot: () => void }) {
  const [showPassword, setShowPassword] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
  })

  const onSubmit = async (values: SignInValues) => {
    const { error } = await supabase.auth.signInWithPassword(values)

    if (error) {
      toast.error(error.message)
    } else {
      onSuccess()
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="sign-in-email">Email</Label>
        <IconField
          icon={Mail}
          id="sign-in-email"
          type="email"
          autoComplete="username"
          placeholder="you@example.com"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
        {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="sign-in-password">Password</Label>
          <button
            type="button"
            onClick={onForgot}
            className="cursor-pointer text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            Forgot password?
          </button>
        </div>
        <IconField
          icon={Lock}
          id="sign-in-password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          aria-invalid={!!errors.password}
          trailing={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword(v => !v)}
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </Button>
          }
          {...register("password")}
        />
        {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
      </div>

      <Button
        type="submit"
        className="w-full bg-foreground text-background hover:bg-foreground/85"
        disabled={isSubmitting}
      >
        {isSubmitting ? <Loader2 className="animate-spin" /> : null}
        Sign In
        {!isSubmitting && <ArrowRight />}
      </Button>
    </form>
  )
}

const forgotSchema = z.object({
  email: z.string().email("Invalid email"),
})

type ForgotValues = z.infer<typeof forgotSchema>

function ForgotPasswordForm({ onBack }: { onBack: () => void }) {
  const [sent, setSent] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
  })

  const onSubmit = async (values: ForgotValues) => {
    const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo: `${window.location.origin}/auth/callback`,
    })

    if (error) {
      toast.error(error.message)
    } else {
      localStorage.setItem("pending_password_recovery", "true")
      setSent(true)
    }
  }

  if (sent) {
    return (
      <div className="mt-4 space-y-4 text-center" role="status">
        <CheckCircle2 className="mx-auto size-8 text-primary" />
        <p className="text-sm">Check your email for a password reset link.</p>
        <BackLink onBack={onBack} />
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="forgot-email">Email</Label>
        <IconField
          icon={Mail}
          id="forgot-email"
          type="email"
          autoComplete="username"
          placeholder="you@example.com"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
        {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
      </div>
      <Button
        type="submit"
        className="w-full bg-foreground text-background hover:bg-foreground/85"
        disabled={isSubmitting}
      >
        {isSubmitting && <Loader2 className="animate-spin" />}
        Send Reset Link
      </Button>
      <BackLink onBack={onBack} />
    </form>
  )
}

function BackLink({ onBack }: { onBack: () => void }) {
  return (
    <button
      type="button"
      onClick={onBack}
      className="mx-auto flex cursor-pointer items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeft className="size-3" />
      Back to sign in
    </button>
  )
}
