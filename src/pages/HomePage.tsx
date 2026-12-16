import { useState } from "react"
import { Helmet } from "react-helmet-async"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { LogOut, Loader2, User, Flame, Timer, Moon, Blocks, Settings, Users } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Link } from "react-router-dom"
import { useAdmin } from "@/hooks/use-admin"
import ThemeToggle from "@/components/theme/ThemeToggle"
import ColorToggle from "@/components/color/ColorToggle"
import { useAuth } from "@/context/AuthContext"
import { UserAvatar } from "@/components/UserAvatar"
import { useUserDisplay } from "@/hooks/use-user-display"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import ProfileDesign from "@/pages/home/ProfileDesign"

const supabase = createClient()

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
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <div>
              <ThemeToggle triggerVariant="outline" triggerClassName="h-8 w-8" />
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>Change Theme</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <ColorToggle variant="outline" size="icon" className="h-8 w-8" />
    </>
  )
}

function AuthPopover() {
  const { user, loading: authLoading, signOut } = useAuth()
  const { displayName } = useUserDisplay()
  const { isAdmin } = useAdmin()
  const [open, setOpen] = useState(false)

  if (authLoading) {
    return (
      <Button variant="outline" size="icon" className="h-8 w-8" disabled>
        <Loader2 className="h-4 w-4 animate-spin" />
      </Button>
    )
  }

  const trigger = user ? (
    <button className="h-8 w-8 rounded-full overflow-hidden border-2 border-border hover:border-primary transition-colors cursor-pointer">
      <UserAvatar className="h-full w-full" fallbackClassName="text-xs" />
    </button>
  ) : (
    <Button variant="outline" size="icon" className="h-8 w-8">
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
            <TooltipContent>
              <p>Sign In</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ) : (
        <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      )}

      <PopoverContent align="start" className="w-72">
        {user ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <UserAvatar className="h-10 w-10" />
              <div className="text-sm min-w-0">
                <p className="font-medium truncate">{displayName || "User"}</p>
                <p className="text-muted-foreground text-xs truncate">{user.email}</p>
              </div>
            </div>

            <Separator />

            <div className="space-y-1">
              <Button variant="ghost" size="sm" className="w-full justify-start" asChild onClick={() => setOpen(false)}>
                <Link to="/dashboard/fuelup">
                  <Flame className="h-4 w-4 mr-2" />
                  FuelUp
                </Link>
              </Button>
              <Button variant="ghost" size="sm" className="w-full justify-start" asChild onClick={() => setOpen(false)}>
                <Link to="/dashboard/timesup">
                  <Timer className="h-4 w-4 mr-2" />
                  TimesUp
                </Link>
              </Button>
              <Button variant="ghost" size="sm" className="w-full justify-start" asChild onClick={() => setOpen(false)}>
                <Link to="/dashboard/lightsout">
                  <Moon className="h-4 w-4 mr-2" />
                  LightsOut
                </Link>
              </Button>
              {isAdmin && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start"
                  asChild
                  onClick={() => setOpen(false)}
                >
                  <Link to="/dashboard/users">
                    <Users className="h-4 w-4 mr-2" />
                    Users
                  </Link>
                </Button>
              )}
              <Button variant="ghost" size="sm" className="w-full justify-start" asChild onClick={() => setOpen(false)}>
                <Link to="/dashboard/component-showcase">
                  <Blocks className="h-4 w-4 mr-2" />
                  Component Showcase
                </Link>
              </Button>
              <Button variant="ghost" size="sm" className="w-full justify-start" asChild onClick={() => setOpen(false)}>
                <Link to="/dashboard/settings">
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </Link>
              </Button>
            </div>

            <Separator />

            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start"
              onClick={async () => {
                await signOut()
                setOpen(false)
              }}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        ) : (
          <div>
            <div className="text-center mb-3">
              <p className="text-sm font-medium">Welcome</p>
              <p className="text-xs text-muted-foreground">Sign in to continue</p>
              <p className="text-xs text-muted-foreground mt-1">
                Need an account? Send an email to{" "}
                <a href="mailto:garrett@geelinsky.com" className="underline hover:text-foreground transition-colors">
                  garrett@geelinsky.com
                </a>
              </p>
            </div>

            <SignInForm onSuccess={() => setOpen(false)} />
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

const signInSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
})

type SignInValues = z.infer<typeof signInSchema>

function SignInForm({ onSuccess }: { onSuccess: () => void }) {
  const [mode, setMode] = useState<"sign-in" | "forgot">("sign-in")

  if (mode === "forgot") {
    return <ForgotPasswordForm onBack={() => setMode("sign-in")} />
  }

  return <SignInFields onSuccess={onSuccess} onForgot={() => setMode("forgot")} />
}

function SignInFields({ onSuccess, onForgot }: { onSuccess: () => void; onForgot: () => void }) {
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
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 mt-3">
      <div className="space-y-1.5">
        <Label htmlFor="sign-in-email">Email</Label>
        <Input id="sign-in-email" type="email" aria-invalid={!!errors.email} {...register("email")} />
        {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
      </div>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="sign-in-password">Password</Label>
          <button
            type="button"
            onClick={onForgot}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            Forgot password?
          </button>
        </div>
        <Input id="sign-in-password" type="password" aria-invalid={!!errors.password} {...register("password")} />
        {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
      </div>
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
        Sign In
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
      <div className="mt-3 space-y-3 text-center">
        <p className="text-sm">Check your email for a password reset link.</p>
        <button
          type="button"
          onClick={onBack}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          Back to sign in
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 mt-3">
      <div className="space-y-1.5">
        <Label htmlFor="forgot-email">Email</Label>
        <Input id="forgot-email" type="email" aria-invalid={!!errors.email} {...register("email")} />
        {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
      </div>
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
        Send Reset Link
      </Button>
      <button
        type="button"
        onClick={onBack}
        className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
      >
        Back to sign in
      </button>
    </form>
  )
}
