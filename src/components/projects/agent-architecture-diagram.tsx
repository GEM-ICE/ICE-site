import { cn } from "@/lib/utils"

interface AgentArchitectureDiagramProps {
  className?: string
  compact?: boolean
}

/**
 * 智能旅行助手（Plan-and-Execute 多智能体）动态拓扑图。
 * 纯 SVG + CSS 脉冲流实现，零额外运行时依赖，自适应深浅两套冰晶主题。
 */
export function AgentArchitectureDiagram({
  className,
  compact = false,
}: AgentArchitectureDiagramProps) {
  return (
    <div
      className={cn(
        "arch-canvas relative flex flex-col justify-between overflow-hidden rounded-xl border border-[var(--glass-border)] p-4 sm:p-5",
        className,
      )}
    >
      {/* 顶部微标签 */}
      <div className="mb-3 flex items-center justify-between gap-2 text-[11px] font-mono text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className="ice-pulse-dot relative inline-flex h-1.5 w-1.5 rounded-full bg-accent text-accent"
          />
          <span className="tracking-[0.14em] text-accent">PLAN-AND-EXECUTE</span>
        </span>
        <span className="opacity-75">AgentScope · Multi-Agent</span>
      </div>

      {/* 拓扑 SVG：4 层清晰架构 + 冰蓝数据流脉冲 */}
      <svg
        viewBox="0 0 460 286"
        role="img"
        aria-label="智能旅行助手多智能体 Plan-and-Execute 架构拓扑图"
        className={cn("h-auto w-full select-none", compact ? "max-h-[260px]" : "max-h-[320px]")}
      >
        <defs>
          <linearGradient id="ice-node-accent" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.24" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.06" />
          </linearGradient>
          <linearGradient id="ice-node-glass" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--foreground)" stopOpacity="0.08" />
            <stop offset="100%" stopColor="var(--foreground)" stopOpacity="0.02" />
          </linearGradient>
          <filter id="ice-soft-glow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 并行执行区虚线分组框 */}
        <rect
          x="18"
          y="128"
          width="424"
          height="68"
          rx="12"
          fill="none"
          stroke="var(--accent)"
          strokeOpacity="0.2"
          strokeDasharray="4 4"
        />
        <text
          x="30"
          y="142"
          fill="var(--muted-foreground)"
          fontSize="9"
          fontFamily="var(--font-mono)"
          letterSpacing="0.1em"
          opacity="0.85"
        >
          PARALLEL DISPATCH
        </text>

        {/* ── 静态连接轨道 ── */}
        <g
          fill="none"
          stroke="var(--accent)"
          strokeOpacity="0.22"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          {/* User -> Planner */}
          <path d="M 230 38 L 230 66" />
          {/* Planner -> 3 Parallel Agents */}
          <path d="M 190 106 C 140 116, 94 126, 94 148" />
          <path d="M 230 106 L 230 148" />
          <path d="M 270 106 C 320 116, 366 126, 366 148" />
          {/* Agents -> Storage / Memory */}
          <path d="M 94 184 C 94 210, 140 214, 140 232" />
          <path d="M 230 184 C 230 212, 320 212, 320 232" />
          <path d="M 230 184 C 230 208, 165 212, 148 232" />
          <path d="M 366 184 C 366 210, 338 214, 328 232" />
        </g>

        {/* ── 动态冰蓝数据流脉冲线 ── */}
        <g
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.75"
          strokeLinecap="round"
          filter="url(#ice-soft-glow)"
        >
          <path d="M 230 38 L 230 66" className="arch-flow-line arch-flow-1" />
          <path d="M 190 106 C 140 116, 94 126, 94 148" className="arch-flow-line arch-flow-2" />
          <path d="M 230 106 L 230 148" className="arch-flow-line arch-flow-3" />
          <path d="M 270 106 C 320 116, 366 126, 366 148" className="arch-flow-line arch-flow-2" />
          <path d="M 94 184 C 94 210, 140 214, 140 232" className="arch-flow-line arch-flow-4" />
          <path d="M 230 184 C 230 212, 320 212, 320 232" className="arch-flow-line arch-flow-3" />
          <path d="M 366 184 C 366 210, 338 214, 328 232" className="arch-flow-line arch-flow-4" />
        </g>

        {/* ── 第 1 层：用户意图入口 ── */}
        <g>
          <rect
            x="156"
            y="8"
            width="148"
            height="30"
            rx="15"
            fill="url(#ice-node-glass)"
            stroke="var(--glass-border)"
            strokeWidth="1"
          />
          <circle cx="173" cy="23" r="3" fill="var(--accent)" />
          <text
            x="236"
            y="27"
            textAnchor="middle"
            fill="var(--foreground)"
            fontSize="11.5"
            fontWeight="500"
          >
            意图识别 · Query
          </text>
        </g>

        {/* ── 第 2 层：Planner 核心编排节点 ── */}
        <g>
          <rect
            x="128"
            y="66"
            width="204"
            height="40"
            rx="10"
            fill="url(#ice-node-accent)"
            stroke="var(--accent)"
            strokeOpacity="0.65"
            strokeWidth="1.25"
          />
          <text
            x="230"
            y="84"
            textAnchor="middle"
            fill="var(--foreground)"
            fontSize="12"
            fontWeight="600"
          >
            Planner · 任务编排与聚合
          </text>
          <text
            x="230"
            y="99"
            textAnchor="middle"
            fill="var(--accent)"
            fontSize="9.5"
            fontFamily="var(--font-mono)"
          >
            LLM Orchestrator · Fallback
          </text>
        </g>

        {/* ── 第 3 层：并行子 Agent ── */}
        <g>
          <rect
            x="30"
            y="148"
            width="128"
            height="36"
            rx="8"
            fill="url(#ice-node-glass)"
            stroke="var(--glass-border)"
            strokeWidth="1"
          />
          <text x="94" y="164" textAnchor="middle" fill="var(--foreground)" fontSize="11" fontWeight="500">
            行程与偏好 Agent
          </text>
          <text x="94" y="177" textAnchor="middle" fill="var(--muted-foreground)" fontSize="9" fontFamily="var(--font-mono)">
            Plan &amp; Profile
          </text>
        </g>

        <g>
          <rect
            x="166"
            y="148"
            width="128"
            height="36"
            rx="8"
            fill="url(#ice-node-glass)"
            stroke="var(--glass-border)"
            strokeWidth="1"
          />
          <text x="230" y="164" textAnchor="middle" fill="var(--foreground)" fontSize="11" fontWeight="500">
            混合 RAG Agent
          </text>
          <text x="230" y="177" textAnchor="middle" fill="var(--muted-foreground)" fontSize="9" fontFamily="var(--font-mono)">
            Vector + BM25
          </text>
        </g>

        <g>
          <rect
            x="302"
            y="148"
            width="128"
            height="36"
            rx="8"
            fill="url(#ice-node-glass)"
            stroke="var(--glass-border)"
            strokeWidth="1"
          />
          <text x="366" y="164" textAnchor="middle" fill="var(--foreground)" fontSize="11" fontWeight="500">
            实时检索 Agent
          </text>
          <text x="366" y="177" textAnchor="middle" fill="var(--muted-foreground)" fontSize="9" fontFamily="var(--font-mono)">
            Web &amp; Tool Call
          </text>
        </g>

        {/* ── 第 4 层：双层记忆与向量索引基座 ── */}
        <g>
          <rect
            x="48"
            y="232"
            width="174"
            height="42"
            rx="9"
            fill="url(#ice-node-glass)"
            stroke="var(--glass-border)"
            strokeWidth="1"
          />
          <text x="135" y="250" textAnchor="middle" fill="var(--foreground)" fontSize="11" fontWeight="500">
            双层记忆引擎
          </text>
          <text x="135" y="264" textAnchor="middle" fill="var(--accent)" fontSize="9.5" fontFamily="var(--font-mono)">
            Redis · PostgreSQL
          </text>
        </g>

        <g>
          <rect
            x="238"
            y="232"
            width="174"
            height="42"
            rx="9"
            fill="url(#ice-node-glass)"
            stroke="var(--glass-border)"
            strokeWidth="1"
          />
          <text x="325" y="250" textAnchor="middle" fill="var(--foreground)" fontSize="11" fontWeight="500">
            混合检索引擎
          </text>
          <text x="325" y="264" textAnchor="middle" fill="var(--accent)" fontSize="9.5" fontFamily="var(--font-mono)">
            Milvus Lite · BM25
          </text>
        </g>
      </svg>

      {/* 底部精简指标条 */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 text-[11px] font-mono text-muted-foreground">
        <span>两层记忆 · 混合 RAG</span>
        <span className="text-accent/90">可追溯 · 并行调度 · 故障降级</span>
      </div>
    </div>
  )
}
