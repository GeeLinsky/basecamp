import { Fragment } from "react"
import { ArrowUpRight, Download, Mail, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import headshot from "@/assets/images/garrett-headshot.jpeg"
import { profile } from "./profile"
import { formatDuration, formatMonth, formatPeriod, formatRange, monthsBetween, totalMonths } from "./dates"
import type { HomeSlots } from "./types"

/** LinkedIn-style profile: banner, overlapping avatar, headline, then a card per section. */
export default function ProfileDesign({ auth, theme }: HomeSlots) {
  return (
    <main className="min-h-screen bg-muted/40 px-4 py-6 sm:py-10">
      <div className="mx-auto max-w-2xl space-y-4">
        <Card className="gap-0 overflow-hidden py-0">
          <div className="relative h-32 bg-gradient-to-br from-primary/70 via-primary/30 to-primary/5 sm:h-44">
            <div className="absolute inset-0 opacity-25 [background-image:radial-gradient(circle_at_1px_1px,var(--primary-foreground)_1px,transparent_0)] [background-size:18px_18px]" />
            <div className="absolute top-4 left-4 z-10">{auth}</div>
            <div className="absolute top-4 right-4 z-10 flex gap-2">{theme}</div>
          </div>

          <div className="px-5 pb-6 sm:px-6">
            <img
              src={headshot}
              alt={profile.name}
              width={144}
              height={144}
              className="relative z-10 -mt-14 size-28 rounded-full border-4 border-card shadow-md sm:-mt-20 sm:size-36"
            />

            <div className="mt-4 space-y-1">
              <h1 className="text-2xl font-bold">{profile.name}</h1>
              <p>
                {profile.title} at{" "}
                <a
                  href={profile.employer.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium hover:text-primary hover:underline"
                >
                  {profile.employer.name}
                </a>
              </p>
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="size-4" />
                {profile.location}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-1.5 sm:gap-2">
              <Button asChild className="rounded-full">
                <a href={`mailto:${profile.email}`}>
                  <Mail />
                  Contact
                </a>
              </Button>
              <Button asChild variant="outline" className="rounded-full">
                <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">
                  <Download />
                  Resume
                </a>
              </Button>
              <TooltipProvider>
                {profile.socials.map(({ name, url, icon: Icon }) => (
                  <Tooltip key={name} disableHoverableContent>
                    <TooltipTrigger asChild>
                      <Button asChild variant="outline" size="icon" className="rounded-full">
                        <a href={url} target="_blank" rel="noopener noreferrer" aria-label={name}>
                          <Icon />
                        </a>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{name}</p>
                    </TooltipContent>
                  </Tooltip>
                ))}
              </TooltipProvider>
            </div>
          </div>
        </Card>

        <Card className="gap-4">
          <CardHeader>
            <CardTitle>Experience</CardTitle>
            <CardDescription>
              {formatDuration(totalMonths(profile.experience.flatMap(group => group.roles)))} total
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y">
            {profile.experience.map(group => (
              <ExperienceGroup key={group.company} group={group} />
            ))}
          </CardContent>
        </Card>

        <Card className="gap-4">
          <CardHeader>
            <CardTitle>Education</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <LogoLink href={profile.education.url} logo={profile.education.logo} />
              <div>
                <a
                  href={profile.education.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium hover:text-primary hover:underline"
                >
                  {profile.education.school}
                </a>
                <p className="text-sm text-muted-foreground">
                  {profile.education.major} · Minor in {profile.education.minor}
                </p>
                <p className="text-xs text-muted-foreground">Graduated {formatMonth(profile.education.graduated)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="gap-4">
          <CardHeader>
            <CardTitle>Client Projects</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {profile.projects.map(({ name, url, logo }) => (
              <a
                key={name}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="group -mx-2 flex items-center gap-4 rounded-lg p-2 transition-colors hover:bg-muted"
              >
                <img
                  src={logo}
                  alt=""
                  width={48}
                  height={48}
                  className="size-12 shrink-0 rounded-lg bg-white object-cover"
                />
                <span className="flex-1 font-medium">{name}</span>
                <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            ))}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}

type ExperienceGroupData = (typeof profile.experience)[number]

/**
 * One company: logo, name and total time there on top, then its roles. A role shows its own length only when there are several.
 * The logo and the timeline share a 3rem column, so the dots and line are centered under the logo by construction.
 */
function ExperienceGroup({ group }: { group: ExperienceGroupData }) {
  const multiple = group.roles.length > 1
  const earliest = group.roles[group.roles.length - 1]
  const latest = group.roles[0]

  return (
    <div className="grid grid-cols-[3rem_1fr] gap-x-4 gap-y-4 py-4 first:pt-0 last:pb-0">
      <LogoLink href={group.url} logo={group.logo} />
      <div className="self-center">
        {group.url ? (
          <a
            href={group.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium hover:text-primary hover:underline"
          >
            {group.company}
          </a>
        ) : (
          <p className="font-medium">{group.company}</p>
        )}
        <p className="text-sm text-muted-foreground">{formatDuration(monthsBetween(earliest.start, latest.end))}</p>
      </div>

      {group.roles.map((role, index) => (
        <Fragment key={role.title}>
          <div className="relative flex justify-center">
            <span className="mt-2 size-2 rounded-full bg-muted-foreground/60" />
            {index < group.roles.length - 1 && (
              <span className="absolute top-4 -bottom-6 left-1/2 w-px -translate-x-1/2 bg-border" />
            )}
          </div>
          <div>
            <p className="font-medium">{role.title}</p>
            <p className="text-xs text-muted-foreground">
              {multiple ? formatPeriod(role.start, role.end) : formatRange(role.start, role.end)}
            </p>
          </div>
        </Fragment>
      ))}
    </div>
  )
}

/**
 * A 48px logo that opens the same page as the name next to it. The name is already a link, so the logo link is
 * hidden from the keyboard and screen readers to avoid a duplicate tab stop.
 */
function LogoLink({ href, logo }: { href: string | null; logo: string }) {
  const image = <img src={logo} alt="" width={48} height={48} className="size-12 rounded-lg object-cover" />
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
