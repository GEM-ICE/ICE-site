"use client"

import dynamic from "next/dynamic"
import Image from "next/image"
import { useCallback, useState, useSyncExternalStore } from "react"

const IceCrystalCanvas = dynamic(
  () => import("./ice-crystal-canvas").then((mod) => mod.IceCrystalCanvas),
  { ssr: false },
)

function subscribeReducedMotion(callback: () => void) {
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
  mediaQuery.addEventListener("change", callback)
  return () => mediaQuery.removeEventListener("change", callback)
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function getReducedMotionServerSnapshot() {
  return false
}

export function IceCrystalStage() {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  )
  const [webglFailed, setWebglFailed] = useState(false)
  const [isReady, setIsReady] = useState(false)

  const handleReady = useCallback(() => {
    setIsReady(true)
  }, [])

  const handleFallback = useCallback(() => {
    setWebglFailed(true)
  }, [])

  const useStaticFallback = reducedMotion || webglFailed

  return (
    <div className="group relative flex h-[300px] w-full min-w-0 select-none items-center justify-center sm:h-[360px] lg:h-[440px]">
      {/* 双层冷调氛围光晕：衬托 3D 冰晶剔透边缘 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 -z-10 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--accent)_19%,transparent),transparent_72%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-8 -z-10 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--foreground)_9%,transparent),transparent_68%)] blur-2xl"
      />

      {useStaticFallback ? (
        <div className="relative grid w-full items-center justify-items-center">
          <Image
            src="/images/ice-crystal-dark.png"
            alt="ICE 字样三维冰晶"
            width={1774}
            height={887}
            priority
            sizes="(max-width: 639px) 100vw, (max-width: 1023px) 448px, (max-width: 1279px) 46vw, 590px"
            className="col-start-1 row-start-1 mx-auto block h-auto w-full max-w-md object-contain drop-shadow-[0_24px_38px_rgba(3,12,26,0.55)] lg:max-w-none [html[data-theme='light']_&]:hidden"
          />
          <Image
            src="/images/ice-crystal-light.png"
            alt="ICE 字样三维冰晶"
            width={1774}
            height={887}
            sizes="(max-width: 639px) 100vw, (max-width: 1023px) 448px, (max-width: 1279px) 46vw, 590px"
            className="col-start-1 row-start-1 mx-auto hidden h-auto w-full max-w-md object-contain drop-shadow-[0_20px_32px_rgba(15,82,126,0.16)] lg:max-w-none [html[data-theme='light']_&]:block"
          />
        </div>
      ) : (
        <>
          <div
            className={`h-full w-full transition-opacity duration-500 ease-out ${
              isReady ? "opacity-100" : "opacity-0"
            }`}
          >
            <IceCrystalCanvas onReady={handleReady} onFallback={handleFallback} />
          </div>

          {isReady && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-2 bottom-2 text-[11px] font-mono tracking-wider text-muted-foreground/70 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            >
              拖拽旋转 · 实时折射
            </div>
          )}
        </>
      )}
    </div>
  )
}
