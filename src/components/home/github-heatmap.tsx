"use client"

import { useMemo, useState } from "react"

import type {
  ContributionDay,
  ContributionLevel,
  GithubContributionCalendar,
} from "@/lib/github-contributions"

const LEVEL_CLASS: Record<ContributionLevel, string> = {
  0: "gh-cell-0",
  1: "gh-cell-1",
  2: "gh-cell-2",
  3: "gh-cell-3",
  4: "gh-cell-4",
}

const WEEKDAY_LABELS: Record<number, string> = {
  1: "Mon",
  3: "Wed",
  5: "Fri",
}

function formatZhDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number)
  return `${year}年${month}月${day}日`
}

export function GithubHeatmap({
  calendar,
}: {
  calendar: GithubContributionCalendar
}) {
  const [hovered, setHovered] = useState<ContributionDay | null>(null)

  const monthByWeek = useMemo(() => {
    const map = new Map<number, string>()
    for (const item of calendar.months) {
      map.set(item.weekIndex, item.label)
    }
    return map
  }, [calendar.months])

  const statusText = hovered
    ? `${formatZhDate(hovered.date)} · ${
        hovered.count > 0 ? `${hovered.count} 次贡献` : "暂无贡献"
      }`
    : "悬停格子查看每日贡献详情"

  return (
    <div className="min-w-0">
      {/* 顶部汇总栏：还原 GitHub 经典标题样式 */}
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <p className="text-base font-medium tracking-tight text-foreground sm:text-lg">
          <span className="font-mono font-semibold tabular-nums text-foreground">
            {calendar.total.toLocaleString("en-US")}
          </span>{" "}
          <span className="text-muted-foreground">
            contributions in the last year
          </span>
        </p>

        <p
          aria-live="polite"
          className="font-mono text-xs tabular-nums text-muted-foreground transition-colors"
        >
          {statusText}
        </p>
      </div>

      {/* 热力图主面板：内嵌冰块微边框容器，窄屏支持流畅横向滚动 */}
      <div className="rounded-xl border border-[var(--glass-border)] bg-[color-mix(in_srgb,var(--background)_42%,transparent)] p-4 sm:p-5">
        <div className="blog-nav-scroll overflow-x-auto pb-1">
          <div className="inline-flex min-w-full flex-col gap-1.5">
            {/* 月份标签行 */}
            <div className="flex items-center gap-2">
              <div className="w-8 shrink-0" aria-hidden="true" />
              <div
                className="grid flex-1 gap-[3px]"
                style={{
                  gridTemplateColumns: `repeat(${calendar.weeks.length}, minmax(10px, 1fr))`,
                }}
              >
                {calendar.weeks.map((_, weekIdx) => (
                  <span
                    key={weekIdx}
                    className="h-4 overflow-visible whitespace-nowrap text-[11px] leading-none text-muted-foreground"
                  >
                    {monthByWeek.get(weekIdx) ?? ""}
                  </span>
                ))}
              </div>
            </div>

            {/* 主体：左侧 Mon/Wed/Fri + 53 周 × 7 天方格 */}
            <div className="flex items-stretch gap-2">
              <div className="grid w-8 shrink-0 grid-rows-7 gap-[3px] text-[11px] leading-none text-muted-foreground">
                {Array.from({ length: 7 }, (_, row) => (
                  <span key={row} className="flex items-center">
                    {WEEKDAY_LABELS[row] ?? ""}
                  </span>
                ))}
              </div>

              <div
                role="grid"
                aria-label={`${calendar.username} 过去一年的 GitHub 贡献日历`}
                className="grid flex-1 gap-[3px]"
                style={{
                  gridTemplateColumns: `repeat(${calendar.weeks.length}, minmax(10px, 1fr))`,
                }}
                onMouseLeave={() => setHovered(null)}
              >
                {calendar.weeks.map((week, weekIdx) => (
                  <div key={weekIdx} role="row" className="grid grid-rows-7 gap-[3px]">
                    {week.map((day, dayIdx) =>
                      day ? (
                        <button
                          key={day.date}
                          type="button"
                          role="gridcell"
                          aria-label={`${formatZhDate(day.date)}，${day.count} 次贡献`}
                          onMouseEnter={() => setHovered(day)}
                          onFocus={() => setHovered(day)}
                          onBlur={() => setHovered(null)}
                          className={`gh-cell ${LEVEL_CLASS[day.level]} aspect-square w-full min-w-[10px] rounded-[2.5px] transition-transform duration-150 hover:z-10 hover:scale-125 focus-visible:z-10 focus-visible:scale-125`}
                        />
                      ) : (
                        <span
                          key={`empty-${weekIdx}-${dayIdx}`}
                          aria-hidden="true"
                          className="aspect-square w-full min-w-[10px]"
                        />
                      ),
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 底部图例栏：严格呼应 GitHub 原生 Less -> More 色阶 */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-muted-foreground">
          <a
            href={`https://github.com/${calendar.username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-accent"
          >
            数据同步自 GitHub @{calendar.username}
          </a>

          <div className="flex items-center gap-1.5">
            <span>Less</span>
            {([0, 1, 2, 3, 4] as const).map((level) => (
              <span
                key={level}
                aria-hidden="true"
                className={`gh-cell ${LEVEL_CLASS[level]} inline-block h-3 w-3 rounded-[2.5px]`}
              />
            ))}
            <span>More</span>
          </div>
        </div>
      </div>
    </div>
  )
}
