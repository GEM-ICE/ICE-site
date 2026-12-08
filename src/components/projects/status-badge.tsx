import type { ProjectStatus } from "@/types"
import { cn } from "@/lib/utils"

const statusMap: Record<
  ProjectStatus,
  { label: string; className: string; dotClassName: string; pulse?: boolean }
> = {
  active: {
    label: "已上线",
    className: "text-emerald-300/95 [html[data-theme='light']_&]:text-emerald-700",
    dotClassName: "bg-emerald-400 [html[data-theme='light']_&]:bg-emerald-600",
    pulse: true,
  },
  "in-progress": {
    label: "进行中",
    className: "text-amber-300/95 [html[data-theme='light']_&]:text-amber-700",
    dotClassName: "bg-amber-400 [html[data-theme='light']_&]:bg-amber-600",
  },
}

export function StatusBadge({ status }: { status: ProjectStatus }) {
  const s = statusMap[status]
  return (
    <span
      className={cn(
        "glass-chip inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        s.className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "relative inline-flex h-1.5 w-1.5 rounded-full",
          s.dotClassName,
          s.pulse && "ice-pulse-dot",
        )}
      />
      {s.label}
    </span>
  )
}
