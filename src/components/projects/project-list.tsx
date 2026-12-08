"use client"

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"

import type { Project, ProjectStatus } from "@/types"
import { ProjectCard } from "@/components/projects/project-card"
import { cn } from "@/lib/utils"

type Filter = ProjectStatus | "all"

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "active", label: "已上线" },
  { value: "in-progress", label: "进行中" },
]

export function ProjectList({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>("all")
  const pillRef = useRef<HTMLSpanElement>(null)
  const btnRefs = useRef<Map<Filter, HTMLButtonElement>>(new Map())

  const counts = useMemo<Record<Filter, number>>(() => {
    let active = 0
    let inProgress = 0
    for (const p of projects) {
      if (p.status === "active") active += 1
      else if (p.status === "in-progress") inProgress += 1
    }
    return { all: projects.length, active, "in-progress": inProgress }
  }, [projects])

  const filtered = useMemo(
    () => (filter === "all" ? projects : projects.filter((p) => p.status === filter)),
    [filter, projects],
  )

  const syncPill = useCallback(() => {
    const pill = pillRef.current
    const el = btnRefs.current.get(filter)
    if (!pill || !el) return
    pill.style.opacity = "1"
    pill.style.width = `${el.offsetWidth}px`
    pill.style.transform = `translate3d(${el.offsetLeft}px, 0, 0)`
  }, [filter])

  useLayoutEffect(() => {
    syncPill()
  }, [syncPill])

  useEffect(() => {
    window.addEventListener("resize", syncPill)
    return () => window.removeEventListener("resize", syncPill)
  }, [syncPill])

  return (
    <div>
      {/* 冰块玻璃分段控制器 + 滑动高亮胶囊 */}
      <div
        className="glass relative inline-flex flex-wrap items-center gap-1 rounded-xl p-1 backdrop-blur-xl backdrop-saturate-150"
        role="group"
        aria-label="按状态筛选"
      >
        <span
          ref={pillRef}
          aria-hidden="true"
          className="glass-chip pointer-events-none absolute inset-y-1 left-0 rounded-lg opacity-0 transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,0.61,0.36,1)]"
        />
        {filters.map((f) => {
          const active = filter === f.value
          return (
            <button
              key={f.value}
              ref={(node) => {
                if (node) btnRefs.current.set(f.value, node)
                else btnRefs.current.delete(f.value)
              }}
              type="button"
              onClick={() => setFilter(f.value)}
              aria-pressed={active}
              className={cn(
                "relative z-10 inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-sm transition-colors duration-200",
                active
                  ? "font-medium text-accent"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span>{f.label}</span>
              <span className="font-mono text-[11px] tabular-nums opacity-70">
                {counts[f.value]}
              </span>
            </button>
          )
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="glass mt-8 rounded-xl p-10 text-center">
          <p className="text-sm text-muted-foreground">该分类下暂无项目。</p>
        </div>
      ) : (
        <div
          key={filter}
          className={cn(
            "mt-8 grid gap-5",
            filtered.length >= 2 && "sm:grid-cols-2",
            filtered.length >= 3 && "lg:grid-cols-3",
          )}
        >
          {filtered.map((project, i) => (
            <div
              key={project.slug}
              data-reveal
              style={{ "--d": `${i * 80}ms` } as React.CSSProperties}
              className="flex"
            >
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
