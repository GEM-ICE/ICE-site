"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { Menu, X } from "lucide-react"

import { siteConfig } from "@/data/site-config"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "@/components/theme/theme-toggle"

const navItems = siteConfig.nav.filter((item) => item.href !== "/")

export function Header() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hoveredHref, setHoveredHref] = useState<string | null>(null)

  const navContainerRef = useRef<HTMLDivElement>(null)
  const indicatorRef = useRef<HTMLSpanElement>(null)
  const linkRefs = useRef<Map<string, HTMLAnchorElement>>(new Map())

  const isActive = useCallback(
    (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href)),
    [pathname],
  )

  const activeHref = navItems.find((item) => isActive(item.href))?.href ?? null
  const indicatorTarget = hoveredHref ?? activeHref

  const close = () => setOpen(false)

  // 滚动超过 24px 后加强悬浮导航胶囊的磨砂对比
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // 同步桌面端滑动高亮玻璃胶囊的位置与宽度（直接写 DOM 样式，避免额外重渲染）
  const syncIndicator = useCallback(() => {
    const indicator = indicatorRef.current
    const container = navContainerRef.current
    if (!indicator || !container) return

    const el = indicatorTarget ? linkRefs.current.get(indicatorTarget) : undefined
    if (!el) {
      indicator.style.opacity = "0"
      return
    }

    indicator.style.opacity = "1"
    indicator.style.width = `${el.offsetWidth}px`
    indicator.style.transform = `translate3d(${el.offsetLeft}px, 0, 0)`
  }, [indicatorTarget])

  useLayoutEffect(() => {
    syncIndicator()
  }, [syncIndicator])

  useEffect(() => {
    window.addEventListener("resize", syncIndicator)
    return () => window.removeEventListener("resize", syncIndicator)
  }, [syncIndicator])

  const brand = (
    <Link
      href="/"
      onClick={close}
      className="flex shrink-0 items-center gap-2 rounded-full pl-1 pr-2 text-sm font-semibold tracking-tight transition-opacity hover:opacity-85"
    >
      <Image
        src="/images/ice-crystal-mark.png"
        alt=""
        width={28}
        height={28}
        className="h-7 w-7 shrink-0 select-none"
        priority
      />
      <span>{siteConfig.name}</span>
    </Link>
  )

  return (
    <header
      data-enter
      style={{ "--rise": "0px", "--dur": "500ms" } as React.CSSProperties}
      className="pointer-events-none sticky top-0 z-50"
    >
      <div className="container-page pointer-events-none flex justify-center py-4">
        <nav
          data-scrolled={scrolled ? "true" : undefined}
          className="glass nav-pill-bar pointer-events-auto flex h-14 max-w-full items-center gap-1 rounded-full px-2 backdrop-blur-xl backdrop-saturate-150"
        >
          {brand}

          {/* 桌面端导航项 + 滑动高亮玻璃胶囊 */}
          <div
            ref={navContainerRef}
            onMouseLeave={() => setHoveredHref(null)}
            className="relative hidden items-center gap-0.5 md:flex"
          >
            <span
              ref={indicatorRef}
              aria-hidden="true"
              className="glass-chip pointer-events-none absolute inset-y-0 left-0 rounded-full opacity-0 transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,0.61,0.36,1)]"
            />
            {navItems.map((item) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  ref={(node) => {
                    if (node) linkRefs.current.set(item.href, node)
                    else linkRefs.current.delete(item.href)
                  }}
                  onMouseEnter={() => setHoveredHref(item.href)}
                  onFocus={() => setHoveredHref(item.href)}
                  onBlur={() => setHoveredHref(null)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative z-10 rounded-full px-3.5 py-1.5 text-sm transition-colors duration-200",
                    active
                      ? "font-medium text-accent"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
          </div>

          <div className="ml-1 flex shrink-0 items-center gap-1">
            <ThemeToggle />

            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground md:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label="切换导航菜单"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </div>

      {/* 移动端平滑展开导航菜单 */}
      <div
        className={cn(
          "container-page grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.22,0.61,0.36,1)] md:hidden",
          open
            ? "pointer-events-auto grid-rows-[1fr] opacity-100"
            : "pointer-events-none grid-rows-[0fr] opacity-0",
        )}
        inert={!open}
      >
        <div className="overflow-hidden">
          <nav className="glass flex flex-col gap-1 rounded-2xl p-2 backdrop-blur-xl backdrop-saturate-150">
            {navItems.map((item) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={close}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-xl px-3 py-2 text-sm transition-colors hover:bg-foreground/5 hover:text-foreground",
                    active
                      ? "glass-chip font-medium text-accent"
                      : "text-muted-foreground",
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>
      </div>
    </header>
  )
}
