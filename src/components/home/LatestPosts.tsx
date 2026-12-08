import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { getLatestPosts } from "@/lib/content"
import { formatDate } from "@/lib/utils"

export async function LatestPosts() {
  const posts = await getLatestPosts(3)

  return (
    <section className="container-page py-16 sm:py-20">
      <div data-reveal className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
            Latest Writing
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">
            最新文章
          </h2>
        </div>
        <Link
          href="/blog"
          className="group inline-flex shrink-0 items-center gap-1 pb-1 text-sm text-muted-foreground transition-colors hover:text-accent"
        >
          查看全部
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </div>

      {posts.length === 0 ? (
        <p data-reveal className="text-sm text-muted-foreground">
          文章即将发布，敬请期待。
        </p>
      ) : (
        <ul className="border-t border-border">
          {posts.map((post, i) => (
            <li
              key={post.slug}
              data-reveal
              style={{ "--d": `${i * 90}ms` } as React.CSSProperties}
              className="border-b border-border"
            >
              <Link
                href={`/blog/${post.slug}`}
                className="group relative -mx-3 flex flex-col gap-2 rounded-lg px-3 py-5 transition-all duration-200 hover:bg-muted/60 sm:flex-row sm:items-baseline sm:gap-6 lg:py-6"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-4 left-0 top-4 w-0.5 origin-center scale-y-0 rounded-full bg-accent transition-transform duration-200 group-hover:scale-y-100"
                />
                <div className="min-w-0 flex-1 transition-transform duration-200 group-hover:translate-x-1">
                  <h3 className="text-base font-medium transition-colors group-hover:text-accent sm:text-lg">
                    {post.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {post.description}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2 text-sm text-muted-foreground">
                  <time
                    dateTime={post.date}
                    className="tabular-nums"
                  >
                    {formatDate(post.date)}
                  </time>
                  <ArrowRight className="hidden h-4 w-4 -translate-x-1 opacity-0 text-accent transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 sm:inline-block" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
