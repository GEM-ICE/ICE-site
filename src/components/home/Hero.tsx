import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { siteConfig } from "@/data/site-config"
import { SocialIcon } from "@/components/ui/social-icon"
import { IceCrystalStage } from "@/components/home/ice-crystal-stage"
import { cn } from "@/lib/utils"

export function Hero() {
  const socials = siteConfig.socials.filter((s) => s.icon !== "rss")
  const focusTopics = siteConfig.currently.map((item) => item.label).join(" · ")

  return (
    <section className="container-page">
      <div className="grid w-full items-center gap-12 py-16 sm:py-20 lg:min-h-[min(calc(100svh-3.5rem),44rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16">
        <div className="min-w-0">
          {focusTopics && (
            <div
              data-enter
              style={{ "--d": "20ms" } as React.CSSProperties}
              className="mb-6 inline-flex max-w-full items-center gap-2.5 rounded-full px-3.5 py-1.5 text-xs text-muted-foreground glass-chip backdrop-blur-md"
            >
              <span
                aria-hidden="true"
                className="ice-pulse-dot relative inline-flex h-2 w-2 shrink-0 rounded-full bg-accent text-accent"
              />
              <span className="truncate font-mono tracking-wide">{focusTopics}</span>
            </div>
          )}

          <h1
            data-enter
            style={{ "--d": "80ms" } as React.CSSProperties}
            className="ice-title-gradient text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl"
          >
            {siteConfig.hero.title}
          </h1>
          <p
            data-enter
            style={{ "--d": "180ms" } as React.CSSProperties}
            className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl"
          >
            {siteConfig.hero.subtitle}
          </p>

          <div
            data-enter
            style={{ "--d": "280ms" } as React.CSSProperties}
            className="mt-9 flex flex-wrap gap-3"
          >
            {siteConfig.hero.buttons.map((button) => {
              const isPrimary = button.variant === "primary"
              return (
                <Link
                  key={button.href}
                  href={button.href}
                  className={cn(
                    "group inline-flex h-11 items-center justify-center gap-2 rounded-lg px-6 text-sm font-medium",
                    isPrimary
                      ? "ice-btn-primary bg-accent text-accent-foreground hover:bg-accent/90"
                      : "glass glass-hover text-foreground backdrop-blur-md active:scale-[0.98]",
                  )}
                >
                  <span>{button.label}</span>
                  {isPrimary && (
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  )}
                </Link>
              )
            })}
          </div>

          <div
            data-enter
            style={{ "--d": "380ms" } as React.CSSProperties}
            className="mt-10 flex items-center gap-2"
          >
            {socials.map((social) => {
              const external = social.href.startsWith("http")
              return (
                <a
                  key={social.icon}
                  href={social.href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/30 hover:bg-muted/70 hover:text-foreground"
                >
                  <SocialIcon icon={social.icon} className="h-5 w-5" />
                  <span className="sr-only">{social.label}</span>
                </a>
              )
            })}
          </div>
        </div>

        <IceCrystalStage />
      </div>
    </section>
  )
}
