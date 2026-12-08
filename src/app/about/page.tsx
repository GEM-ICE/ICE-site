import type { Metadata } from "next"
import { ArrowUpRight } from "lucide-react"

import { siteConfig } from "@/data/site-config"
import { SocialIcon } from "@/components/ui/social-icon"
import { TravelSection } from "@/components/travel/travel-section"
import { InterestArchive } from "@/components/interests/interest-archive"

export const metadata: Metadata = {
  title: "关于",
  description: `关于 ${siteConfig.name} 的介绍。`,
  alternates: { canonical: "/about" },
}

export default function AboutPage() {
  return (
    <div className="container-page py-10 sm:py-12">
      <p
        data-enter
        style={{ "--d": "40ms" } as React.CSSProperties}
        className="ice-title-gradient inline-block text-[1.875rem] font-semibold leading-tight tracking-tight sm:text-[2.25rem]"
      >
        Dream, Hope, Roam.
      </p>
      <p
        data-enter
        style={{ "--d": "140ms" } as React.CSSProperties}
        className="mt-3 text-[1.25rem] leading-snug text-muted-foreground sm:text-[1.45rem]"
      >
        逐梦，怀望，然后远行
      </p>

      <TravelSection />
      <InterestArchive />

      <section data-reveal className="mt-14">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
          Connect
        </p>
        <h2 className="mt-1.5 text-xl font-semibold tracking-tight">联系</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-3">
          {siteConfig.socials.map((social) => {
            const external = social.href.startsWith("http")
            return (
              <li key={social.icon}>
                <a
                  href={social.href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  data-spotlight
                  className="glass glass-hover glass-spotlight group flex items-center justify-between gap-3 rounded-xl px-4 py-3.5 text-muted-foreground backdrop-blur-xl backdrop-saturate-150 hover:-translate-y-0.5 hover:text-foreground"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="glass-chip inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-accent">
                      <SocialIcon icon={social.icon} className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-medium text-foreground">
                        {social.label}
                      </span>
                      <span className="block truncate font-mono text-[11px] text-muted-foreground">
                        {social.href.replace(/^mailto:/, "").replace(/^https?:\/\//, "")}
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 opacity-60 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent group-hover:opacity-100" />
                </a>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
