import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"

import { getFeaturedProjects } from "@/data/projects"
import { ProjectCard } from "@/components/projects/project-card"
import { StatusBadge } from "@/components/projects/status-badge"
import { AgentArchitectureDiagram } from "@/components/projects/agent-architecture-diagram"
import { SocialIcon } from "@/components/ui/social-icon"

export function FeaturedProjects() {
  const featured = getFeaturedProjects()

  if (featured.length === 0) return null

  const single = featured.length === 1 ? featured[0] : null
  const columns =
    featured.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"

  return (
    <section className="container-page py-16 sm:py-20">
      <div data-reveal className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
            Featured Work
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">
            精选项目
          </h2>
        </div>
        <Link
          href="/projects"
          className="group inline-flex shrink-0 items-center gap-1 pb-1 text-sm text-muted-foreground transition-colors hover:text-accent"
        >
          查看全部
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </div>

      {single ? (
        /* 单卡旗舰分栏布局：左文右动态架构拓扑图，撑起首页中段视觉锚点 */
        <article
          data-reveal
          data-spotlight
          className="glass glass-hover glass-spotlight rounded-2xl p-6 backdrop-blur-xl backdrop-saturate-150 sm:p-8"
        >
          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10">
            <div className="flex min-w-0 flex-col">
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={single.status} />
                <span className="font-mono text-xs text-muted-foreground">
                  Multi-Agent System
                </span>
              </div>

              <h3 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                <Link
                  href={`/projects/${single.slug}`}
                  className="transition-colors hover:text-accent"
                >
                  {single.name}
                </Link>
              </h3>

              <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                {single.description}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {single.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="glass-chip rounded-md px-2.5 py-1 font-mono text-xs text-muted-foreground"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href={`/projects/${single.slug}`}
                  className="ice-btn-primary group inline-flex h-10 items-center gap-1.5 rounded-lg bg-accent px-5 text-sm font-medium text-accent-foreground hover:bg-accent/90"
                >
                  <span>了解详情</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>

                {single.github && (
                  <a
                    href={single.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass glass-hover inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium text-foreground backdrop-blur-md"
                  >
                    <SocialIcon icon="github" className="h-4 w-4" />
                    <span>源码仓库</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                  </a>
                )}
              </div>
            </div>

            {single.slug === "travel-agent" && (
              <AgentArchitectureDiagram compact />
            )}
          </div>
        </article>
      ) : (
        <div className={`grid gap-5 ${columns}`}>
          {featured.map((project, i) => (
            <div
              key={project.slug}
              data-reveal
              style={{ "--d": `${i * 90}ms` } as React.CSSProperties}
              className="flex"
            >
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
