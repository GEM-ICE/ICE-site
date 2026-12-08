import { ArrowUpRight } from "lucide-react"

import { siteConfig } from "@/data/site-config"
import {
  extractGithubUsername,
  getGithubContributions,
} from "@/lib/github-contributions"
import { GithubHeatmap } from "@/components/home/github-heatmap"
import { SocialIcon } from "@/components/ui/social-icon"

export function GithubContributionsSkeleton() {
  return (
    <section className="container-page py-16 sm:py-20">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
            GitHub Activity
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">
            代码提交
          </h2>
        </div>
      </div>
      <div className="glass rounded-2xl p-6 backdrop-blur-xl backdrop-saturate-150 sm:p-8">
        <div className="h-5 w-60 animate-pulse rounded bg-muted" />
        <div className="mt-5 h-36 w-full animate-pulse rounded-xl bg-muted/60" />
      </div>
    </section>
  )
}

export async function GithubContributions() {
  const username = extractGithubUsername(siteConfig.github)
  const calendar = await getGithubContributions(username)

  return (
    <section className="container-page py-16 sm:py-20">
      <div data-reveal className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
            GitHub Activity
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">
            代码提交
          </h2>
        </div>

        <a
          href={siteConfig.github}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex shrink-0 items-center gap-1.5 pb-1 text-sm text-muted-foreground transition-colors hover:text-accent"
        >
          <SocialIcon icon="github" className="h-4 w-4" />
          <span className="font-mono">@{username}</span>
          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
      </div>

      <div
        data-reveal
        data-spotlight
        className="glass glass-hover glass-spotlight rounded-2xl p-6 backdrop-blur-xl backdrop-saturate-150 sm:p-8"
      >
        {calendar ? (
          <GithubHeatmap calendar={calendar} />
        ) : (
          <div className="flex flex-col items-start justify-between gap-4 py-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-foreground">
                暂时无法获取 GitHub 提交记录
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                你可以直接访问我的 GitHub 主页查看最新提交与开源仓库。
              </p>
            </div>
            <a
              href={siteConfig.github}
              target="_blank"
              rel="noopener noreferrer"
              className="glass glass-hover inline-flex h-9 items-center gap-2 rounded-lg px-4 text-sm font-medium text-foreground"
            >
              <SocialIcon icon="github" className="h-4 w-4" />
              <span>前往 @{username}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
            </a>
          </div>
        )}
      </div>
    </section>
  )
}
