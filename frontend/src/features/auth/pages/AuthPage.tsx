import { zodResolver } from "@hookform/resolvers/zod"
import { Check, Loader2 } from "lucide-react"
import { useEffect, useState, type ReactNode } from "react"
import { useForm } from "react-hook-form"
import { Link, useSearchParams } from "react-router-dom"

import { paths } from "@/app/router/paths"
import { getApiErrorMessage } from "@/shared/api/error"
import { GoogleIcon } from "@/shared/components/icons/BrandIcons"
import { Logo } from "@/shared/components/brand/Logo"
import { InboxField } from "@/shared/components/matrix/InboxField"
import { LANES } from "@/shared/components/matrix/lanes"
import { ThemeToggle } from "@/shared/components/ThemeToggle"
import { Button, buttonVariants } from "@/shared/components/ui/button"
import { Separator } from "@/shared/components/ui/separator"
import { cn } from "@/shared/lib/utils"

import { useGoogleAuth } from "../hooks/use-google-auth"
import { useLogin } from "../hooks/use-login"
import { useSignup } from "../hooks/use-signup"
import {
  loginSchema,
  signupSchema,
  type LoginFormValues,
  type SignupFormValues,
} from "../schemas/auth.schema"

type AuthMode = "create" | "login"

const fieldClassName = cn(
  "flex h-10 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none transition-colors",
  "placeholder:text-muted-foreground",
  "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
  "disabled:cursor-not-allowed disabled:opacity-50",
  "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20",
  "dark:bg-input/30"
)

export function AuthPage() {
  const [mode, setMode] = useState<AuthMode>("create")
  const [formError, setFormError] = useState<string | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const isCreate = mode === "create"

  const signup = useSignup()
  const login = useLogin()
  const googleAuth = useGoogleAuth()

  useEffect(() => {
    const oauthError = searchParams.get("error")
    if (!oauthError) return
    setFormError(oauthError)
    const next = new URLSearchParams(searchParams)
    next.delete("error")
    setSearchParams(next, { replace: true })
  }, [searchParams, setSearchParams])

  const signupForm = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onTouched",
  })

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onTouched",
  })

  const isBusy = signup.isPending || login.isPending || googleAuth.isPending
  const submitPending = isCreate ? signup.isPending : login.isPending
  const activeForm = isCreate ? signupForm : loginForm

  function onSignupSubmit(values: SignupFormValues) {
    if (isBusy) return
    setFormError(null)

    const parsed = signupSchema.parse(values)
    signup.mutate(
      {
        name: parsed.name,
        email: parsed.email,
        password: parsed.password,
      },
      {
        onError: (error) => {
          setFormError(getApiErrorMessage(error, "Could not create account"))
        },
      }
    )
  }

  function onLoginSubmit(values: LoginFormValues) {
    if (isBusy) return
    setFormError(null)

    const parsed = loginSchema.parse(values)
    login.mutate(parsed, {
      onError: (error) => {
        setFormError(getApiErrorMessage(error, "Could not log in"))
      },
    })
  }

  function handleGoogleClick() {
    if (isBusy) return
    setFormError(null)
    googleAuth.mutate(undefined, {
      onError: (error) => {
        setFormError(getApiErrorMessage(error, "Could not start Google sign-in"))
      },
    })
  }

  function switchMode(next: AuthMode) {
    if (isBusy || next === mode) return
    setFormError(null)
    signupForm.reset()
    loginForm.reset()
    setMode(next)
  }

  return (
    <div className="grid min-h-svh bg-background lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col">
        <header className="flex items-center justify-between px-5 py-5 sm:px-8">
          <Link to={paths.home} className="rounded-md">
            <Logo />
          </Link>
          <ThemeToggle />
        </header>

        <main className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
          <div className="w-full max-w-sm">
            <h1 className="font-display text-[2.75rem]">
              {isCreate ? "Create your account" : "Welcome back"}
            </h1>
            <p className="mt-2 text-muted-foreground">
              {isCreate
                ? "Sign in with the Google account you use for Gmail. It takes a minute."
                : "Log in to see what's waiting for you."}
            </p>
            <div className="mt-8 space-y-5">
            <Button
              type="button"
              className="h-11 w-full gap-2.5 bg-foreground text-background hover:bg-foreground/85"
              size="lg"
              disabled={isBusy}
              onClick={handleGoogleClick}
            >
              {googleAuth.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Redirecting…
                </>
              ) : (
                <>
                  <span className="flex size-6 items-center justify-center rounded-sm bg-white">
                    <GoogleIcon className="size-4" />
                  </span>
                  Continue with Google
                </>
              )}
            </Button>

            <div className="flex items-center gap-3">
              <Separator className="flex-1" />
              <span className="text-xs text-muted-foreground">or with email</span>
              <Separator className="flex-1" />
            </div>

            {isCreate ? (
              <form
                className="space-y-3"
                onSubmit={signupForm.handleSubmit(onSignupSubmit)}
                noValidate
              >
                <Field
                  id="name"
                  label="Full name"
                  error={signupForm.formState.errors.name?.message}
                >
                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    disabled={isBusy}
                    placeholder="Ada Lovelace"
                    aria-invalid={Boolean(signupForm.formState.errors.name)}
                    className={fieldClassName}
                    {...signupForm.register("name")}
                  />
                </Field>

                <Field
                  id="signup-email"
                  label="Email"
                  error={signupForm.formState.errors.email?.message}
                >
                  <input
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    disabled={isBusy}
                    placeholder="you@company.com"
                    aria-invalid={Boolean(signupForm.formState.errors.email)}
                    className={fieldClassName}
                    {...signupForm.register("email")}
                  />
                </Field>

                <Field
                  id="signup-password"
                  label="Password"
                  error={signupForm.formState.errors.password?.message}
                >
                  <input
                    id="signup-password"
                    type="password"
                    autoComplete="new-password"
                    disabled={isBusy}
                    placeholder="At least 8 characters"
                    aria-invalid={Boolean(signupForm.formState.errors.password)}
                    className={fieldClassName}
                    {...signupForm.register("password")}
                  />
                </Field>

                <Field
                  id="confirmPassword"
                  label="Confirm password"
                  error={signupForm.formState.errors.confirmPassword?.message}
                >
                  <input
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    disabled={isBusy}
                    placeholder="Re-enter your password"
                    aria-invalid={Boolean(
                      signupForm.formState.errors.confirmPassword
                    )}
                    className={fieldClassName}
                    {...signupForm.register("confirmPassword")}
                  />
                </Field>

                {formError ? (
                  <p className="text-sm text-destructive" role="alert">
                    {formError}
                  </p>
                ) : null}

                <Button
                  type="submit"
                  className="h-11 w-full"
                  size="lg"
                  disabled={isBusy || activeForm.formState.isSubmitting}
                >
                  {submitPending ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Creating account…
                    </>
                  ) : (
                    "Create account"
                  )}
                </Button>
              </form>
            ) : (
              <form
                className="space-y-3"
                onSubmit={loginForm.handleSubmit(onLoginSubmit)}
                noValidate
              >
                <Field
                  id="login-email"
                  label="Email"
                  error={loginForm.formState.errors.email?.message}
                >
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    disabled={isBusy}
                    placeholder="you@company.com"
                    aria-invalid={Boolean(loginForm.formState.errors.email)}
                    className={fieldClassName}
                    {...loginForm.register("email")}
                  />
                </Field>

                <Field
                  id="login-password"
                  label="Password"
                  error={loginForm.formState.errors.password?.message}
                >
                  <input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    disabled={isBusy}
                    placeholder="At least 8 characters"
                    aria-invalid={Boolean(loginForm.formState.errors.password)}
                    className={fieldClassName}
                    {...loginForm.register("password")}
                  />
                </Field>

                {formError ? (
                  <p className="text-sm text-destructive" role="alert">
                    {formError}
                  </p>
                ) : null}

                <Button
                  type="submit"
                  className="h-11 w-full"
                  size="lg"
                  disabled={isBusy || activeForm.formState.isSubmitting}
                >
                  {submitPending ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Logging in…
                    </>
                  ) : (
                    "Log in"
                  )}
                </Button>
              </form>
            )}


            <p className="text-center text-sm text-muted-foreground">
              {isCreate ? "Already have an account?" : "Don't have an account?"}{" "}
              <button
                type="button"
                className="font-medium text-foreground underline-offset-4 hover:underline disabled:opacity-50"
                disabled={isBusy}
                onClick={() => switchMode(isCreate ? "login" : "create")}
              >
                {isCreate ? "Log in" : "Create account"}
              </button>
            </p>

            <Link
              to={paths.home}
              className={cn(
                buttonVariants({ variant: "ghost" }),
                "mx-auto flex w-fit",
                isBusy && "pointer-events-none opacity-50"
              )}
            >
              Back to home
            </Link>
            </div>
          </div>
        </main>
      </div>

      <AuthAside />
    </div>
  )
}

function AuthAside() {
  return (
    <aside className="relative hidden flex-col overflow-hidden bg-ink text-ink-foreground lg:flex [--border:color-mix(in_oklab,var(--ink-foreground)_10%,transparent)] [--chart-3:color-mix(in_oklab,var(--primary)_70%,white)] [--foreground:var(--ink-foreground)]">
      <div className="relative min-h-0 flex-1">
        <InboxField className="absolute inset-0 [mask-image:linear-gradient(to_bottom,black_70%,transparent)]" />
      </div>
      <div className="relative p-10 pt-0">
        <ul className="mb-8 flex flex-wrap gap-x-5 gap-y-2 text-[12px]" aria-hidden>
          {LANES.map((lane, i) => (
            <li key={lane.label} className="flex items-center gap-2">
              <span className={["size-2 bg-highlight", "size-2 bg-primary", "size-2 bg-chart-3", "size-2 bg-ink-foreground/35"][i]} />
              <span className={i === 0 ? "font-medium" : "text-ink-foreground/65"}>{lane.label}</span>
            </li>
          ))}
        </ul>
        <p className="font-display max-w-md text-[2.5rem]">
          Every reply drafted. Nothing sent without you.
        </p>
        <ul className="mt-6 space-y-2 text-sm text-ink-foreground/70">
          {["Mail, Docs, Calendar, and Meet", "Drafts use your own documents", "Disconnect any time"].map((item) => (
            <li key={item} className="flex items-center gap-2.5">
              <Check className="size-4 text-highlight" aria-hidden />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string
  label: string
  error?: string
  children: ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
