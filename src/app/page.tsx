import { Suspense } from "react"
import type { Metadata } from "next"

import { Hero } from "@/components/home/Hero"
import { FeaturedProjects } from "@/components/home/FeaturedProjects"
import { LatestPosts } from "@/components/home/LatestPosts"
import {
  GithubContributions,
  GithubContributionsSkeleton,
} from "@/components/home/github-contributions"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

export default function Home() {
  return (
    <>
      <Hero />
      <FeaturedProjects />
      <LatestPosts />
      <Suspense fallback={<GithubContributionsSkeleton />}>
        <GithubContributions />
      </Suspense>
    </>
  )
}
