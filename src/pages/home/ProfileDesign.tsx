import { useEffect, useState } from "react"
import { ArrowUpRight, Check, Copy, Download, Mail, MapPin, Shuffle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useConfigContext } from "@/context/ConfigContext"
import { themes } from "@/components/theme/themes"
import headshot from "@/assets/images/garrett-headshot.jpeg"
import { profile } from "./profile"
import { formatDuration, formatMonth, formatPeriod, monthsBetween, totalMonths } from "./dates"
import LocalTime from "./LocalTime"
import Topo from "./Topo"
import type { HomeSlots } from "./types"

/** Large corner radius that still follows each theme: a sharp theme gets sharp corners. */
const BIG_RADIUS = "rounded-[calc(var(--radius)*2.5)]"
const CARD_RADIUS = "rounded-[calc(var(--radius)*1.5)]"

/**
 * The front page: a big introduction over a contour-map background, a few numbers, an experience timeline, client
 * work shown as live previews, and a way to get in touch. Everything uses the theme's colors, so every theme works.
 */
export default function ProfileDesign({ auth, theme }: HomeSlots) {
  const [firstName, ...rest] = profile.name.split(" ")
  const lastName = rest.join(" ")
  const allRoles = profile.experience.flatMap(group => group.roles)

  return (
    <main className="relative min-h-screen overflow-x-clip bg-background text-foreground">
      <Topo className="pointer-events-none absolute inset-x-0 top-0 h-[46rem] w-full text-primary/20 [mask-image:linear-gradient(to_bottom,black_55%,transparent)]" />

      <div className="relative mx-auto max-w-5xl px-5 sm:px-8">
        <div className="flex items-center justify-between py-5">
          {auth}
          <div className="flex gap-2">{theme}</div>
        </div>

        {/* Introduction */}
        <section className="grid items-center gap-12 pt-6 pb-16 md:grid-cols-[1.3fr_1fr] md:pt-16 md:pb-24">
          <div>
            <p className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full border bg-background/70 px-4 py-1.5 text-sm text-foreground/70 backdrop-blur">
              <MapPin className="size-4 text-primary" />
              {profile.location}
              <span aria-hidden="true">·</span>
              <LocalTime />
            </p>

            <h1 className="mt-7 text-6xl leading-[0.92] font-black tracking-tight sm:text-7xl lg:text-8xl">
              {firstName}
              <br />
              <span className="text-primary">{lastName}</span>
            </h1>

            <p className="mt-7 max-w-md text-xl text-foreground/70 sm:text-2xl">
              {profile.title} at{" "}
              <a
                href={profile.employer.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:text-primary"
              >
                {profile.employer.name}
              </a>
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-2.5">
              <Button asChild size="lg" className="rounded-full bg-foreground text-background hover:bg-foreground/85">
                <a href={`mailto:${profile.email}`}>
                  <Mail />
                  Contact
                </a>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full">
                <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">
                  <Download />
                  Resume
                </a>
              </Button>
              {profile.socials.map(({ name, url, icon: Icon }) => (
                <Button key={name} asChild size="icon-lg" variant="outline" className="rounded-full">
                  <a href={url} target="_blank" rel="noopener noreferrer" aria-label={name} title={name}>
                    <Icon />
                  </a>
                </Button>
              ))}
              <ShuffleThemeButton />
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xs sm:max-w-sm">
            <div
              aria-hidden="true"
              className={`absolute inset-0 translate-x-4 translate-y-4 rotate-3 border border-primary/40 bg-primary/15 ${BIG_RADIUS}`}
            />
            <img
              src={headshot}
              alt={profile.name}
              width={480}
              height={480}
              className={`relative aspect-square w-full -rotate-2 object-cover shadow-2xl transition-transform duration-500 hover:rotate-0 ${BIG_RADIUS}`}
            />
            <p className="absolute -bottom-5 -left-3 rotate-[-4deg] rounded-full border bg-card px-4 py-2 text-sm font-semibold shadow-lg sm:-left-6">
              <span className="font-extrabold">{formatDuration(totalMonths(allRoles))}</span> building software
            </p>
          </div>
        </section>

        {/* A few numbers */}
        <section
          aria-label="At a glance"
          className={`grid grid-cols-3 divide-x border bg-card/80 backdrop-blur ${CARD_RADIUS}`}
        >
          <Stat value={formatDuration(totalMonths(allRoles))} label="Experience" />
          <Stat value={String(profile.experience.length)} label="Companies" />
          <Stat value={String(profile.projects.length)} label="Projects" />
        </section>

        {/* Experience */}
        <section className="grid gap-10 py-20 md:grid-cols-[14rem_1fr] md:gap-14 md:py-28">
          <div className="md:sticky md:top-10 md:self-start">
            <SectionTitle>Experience</SectionTitle>
            <p className="mt-2 text-foreground/70">{formatDuration(totalMonths(allRoles))} total</p>
          </div>
          <ol className="relative space-y-12 before:absolute before:top-2 before:bottom-2 before:left-7 before:w-px before:bg-border">
            {profile.experience.map(group => (
              <ExperienceGroup key={group.company} group={group} />
            ))}
          </ol>
        </section>

        {/* Client work */}
        <section className="pb-20 md:pb-28">
          <SectionTitle>Projects</SectionTitle>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {profile.projects.map(project => (
              <ProjectCard key={project.name} project={project} />
            ))}
          </div>
        </section>

        {/* Education */}
        <section className="grid gap-6 border-t py-14 md:grid-cols-[14rem_1fr] md:gap-14">
          <SectionTitle>Education</SectionTitle>
          <div className="flex items-center gap-5">
            <LogoLink href={profile.education.url} logo={profile.education.logo} />
            <div>
              <a
                href={profile.education.url}
                target="_blank"
                rel="noopener noreferrer"
                className="-my-2 inline-block py-2 text-lg font-semibold hover:text-primary hover:underline"
              >
                {profile.education.school}
              </a>
              <p className="text-foreground/70">
                {profile.education.major} · Minor in {profile.education.minor}
              </p>
              <p className="text-sm text-foreground/70">Graduated {formatMonth(profile.education.graduated)}</p>
            </div>
          </div>
        </section>

        {/* Get in touch */}
        <section
          className={`relative mt-10 mb-16 overflow-hidden border bg-card px-6 py-14 text-center sm:px-12 sm:py-20 ${BIG_RADIUS}`}
        >
          <Topo className="pointer-events-none absolute inset-0 h-full w-full text-primary/15" />
          <div className="relative">
            <h2 className="text-4xl font-black tracking-tight sm:text-6xl">Say hello.</h2>
            <a
              href={`mailto:${profile.email}`}
              className="mt-3 inline-block py-3 text-xl font-semibold underline decoration-primary decoration-2 underline-offset-8 hover:text-primary sm:text-3xl"
            >
              {profile.email}
            </a>
            <div className="mt-8 flex flex-wrap justify-center gap-2.5">
              <CopyEmailButton email={profile.email} />
              <Button asChild variant="outline" className="rounded-full">
                <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">
                  <Download />
                  Resume
                </a>
              </Button>
              {profile.socials.map(({ name, url, icon: Icon }) => (
                <Button key={name} asChild variant="outline" className="rounded-full">
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    <Icon />
                    {name}
                  </a>
                </Button>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-3xl font-black tracking-tight sm:text-4xl">{children}</h2>
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="px-3 py-6 text-center sm:px-6">
      <span aria-hidden="true" className="mx-auto mb-3 block h-1 w-8 rounded-full bg-primary" />
      <p className="text-2xl font-black tracking-tight sm:text-4xl">{value}</p>
      <p className="mt-1 text-xs tracking-wide text-foreground/70 uppercase sm:text-sm">{label}</p>
    </div>
  )
}

/** Picks a different theme at random, so the whole page (and the contour map) changes color. */
function ShuffleThemeButton() {
  const { theme, setTheme } = useConfigContext()
  const shuffle = () => {
    const others = themes.filter(t => t.value !== theme)
    setTheme(others[Math.floor(Math.random() * others.length)].value)
  }
  return (
    <Button variant="ghost" size="lg" className="rounded-full text-foreground/70" onClick={shuffle}>
      <Shuffle />
      Shuffle theme
    </Button>
  )
}

function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(id)
  }, [copied])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
    } catch {
      // Clipboard blocked: the address is on screen to select
    }
  }
  return (
    <Button className="rounded-full bg-foreground text-background hover:bg-foreground/85" onClick={copy}>
      {copied ? <Check /> : <Copy />}
      {copied ? "Copied" : "Copy email"}
    </Button>
  )
}

type ExperienceGroupData = (typeof profile.experience)[number]

/** One company on the timeline: the logo sits on the line, with the company, its total time and each role beside it. */
function ExperienceGroup({ group }: { group: ExperienceGroupData }) {
  const earliest = group.roles[group.roles.length - 1]
  const latest = group.roles[0]

  return (
    <li className="relative grid grid-cols-[3.5rem_1fr] gap-x-5">
      <div className="relative z-10 h-14 ring-8 ring-background">
        <LogoLink href={group.url} logo={group.logo} />
      </div>
      <div>
        <div className="flex flex-wrap items-baseline gap-x-3">
          {group.url ? (
            <a
              href={group.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xl font-bold hover:text-primary hover:underline"
            >
              {group.company}
            </a>
          ) : (
            <p className="text-xl font-bold">{group.company}</p>
          )}
          <span className="text-sm text-foreground/70">
            {formatDuration(monthsBetween(earliest.start, latest.end))}
          </span>
        </div>

        <ul className="mt-3 space-y-3">
          {group.roles.map(role => (
            <li key={role.title} className="rounded-[var(--radius)] border bg-card/70 px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold">{role.title}</p>
                {role.end === null && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary">
                    <span className="relative flex size-2">
                      <span className="absolute inline-flex size-full rounded-full bg-primary opacity-60 motion-safe:animate-ping" />
                      <span className="relative inline-flex size-2 rounded-full bg-primary" />
                    </span>
                    Now
                  </span>
                )}
              </div>
              <p className="text-sm text-foreground/70">{formatPeriod(role.start, role.end)}</p>
            </li>
          ))}
        </ul>
      </div>
    </li>
  )
}

type ProjectData = (typeof profile.projects)[number]

/** A client site shown inside a little browser window, with a live screenshot. */
function ProjectCard({ project }: { project: ProjectData }) {
  const host = new URL(project.url).host
  return (
    <a
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`group block overflow-hidden border bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl ${CARD_RADIUS}`}
    >
      <div className="flex items-center gap-1.5 border-b bg-muted/60 px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="ml-3 flex-1 truncate rounded-md bg-background px-3 py-1 text-xs text-foreground/70">
          {host}
        </span>
      </div>
      <div className="overflow-hidden bg-muted">
        <img
          src={project.preview}
          alt={`Screenshot of ${project.name}`}
          width={1200}
          height={750}
          loading="lazy"
          className="aspect-[16/10] w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex items-center gap-4 p-5">
        <img
          src={project.logo}
          alt=""
          width={40}
          height={40}
          className="size-10 shrink-0 rounded-lg bg-white object-cover"
        />
        <span className="flex-1 text-lg font-semibold">{project.name}</span>
        <ArrowUpRight className="size-5 text-foreground/70 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
      </div>
    </a>
  )
}

/**
 * A 56px logo that opens the same page as the name next to it. The name is already a link, so the logo link is
 * hidden from the keyboard and screen readers to avoid a duplicate tab stop.
 */
function LogoLink({ href, logo }: { href: string | null; logo: string }) {
  const image = <img src={logo} alt="" width={56} height={56} className="size-14 rounded-xl object-cover" />
  if (!href) return image
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={-1}
      aria-hidden="true"
      className="block shrink-0 transition-opacity hover:opacity-80"
    >
      {image}
    </a>
  )
}
