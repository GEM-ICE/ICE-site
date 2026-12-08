export type ContributionLevel = 0 | 1 | 2 | 3 | 4

export interface ContributionDay {
  date: string
  count: number
  level: ContributionLevel
  /** 0 = Sunday ... 6 = Saturday */
  weekday: number
}

export interface ContributionMonthLabel {
  label: string
  weekIndex: number
}

export interface GithubContributionCalendar {
  username: string
  total: number
  weeks: (ContributionDay | null)[][]
  months: ContributionMonthLabel[]
}

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const

const LEVEL_MAP: Record<string, ContributionLevel> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
}

export function extractGithubUsername(profileUrl: string): string {
  try {
    const parsed = new URL(profileUrl)
    const segment = parsed.pathname.split("/").filter(Boolean)[0]
    return segment ?? ""
  } catch {
    return profileUrl.replace(/^@/, "").trim()
  }
}

function buildCalendar(
  username: string,
  days: ContributionDay[],
  reportedTotal?: number,
): GithubContributionCalendar | null {
  if (days.length === 0) return null

  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date))
  const weeks: (ContributionDay | null)[][] = []
  let currentWeek: (ContributionDay | null)[] = Array(7).fill(null)

  for (const day of sorted) {
    if (day.weekday === 0 && currentWeek.some(Boolean)) {
      weeks.push(currentWeek)
      currentWeek = Array(7).fill(null)
    }
    currentWeek[day.weekday] = day
  }
  if (currentWeek.some(Boolean)) {
    weeks.push(currentWeek)
  }

  // 计算月份列标：当某周出现新月份的首日或首周包含该月时标记，并与上一个标签保持至少 3 列间距防重叠
  const months: ContributionMonthLabel[] = []
  let lastMonth = -1
  let lastWeekIndex = -4

  weeks.forEach((week, weekIndex) => {
    const firstDay = week.find((cell): cell is ContributionDay => cell !== null)
    if (!firstDay) return
    const month = Number(firstDay.date.slice(5, 7)) - 1
    if (month !== lastMonth) {
      if (weekIndex - lastWeekIndex >= 3 && weekIndex <= weeks.length - 3) {
        months.push({ label: MONTH_SHORT[month] ?? "", weekIndex })
        lastWeekIndex = weekIndex
      }
      lastMonth = month
    }
  })

  const summed = sorted.reduce((acc, day) => acc + day.count, 0)
  const total = typeof reportedTotal === "number" && reportedTotal >= summed
    ? reportedTotal
    : summed

  return { username, total, weeks, months }
}

function parseTooltipCount(text: string): number {
  const cleaned = text.replace(/,/g, "")
  if (/^no\s+contributions/i.test(cleaned)) return 0
  const match = cleaned.match(/(\d+)\s+contribution/i)
  return match ? Number.parseInt(match[1], 10) : 0
}

function parseContributionsHtml(
  username: string,
  html: string,
): GithubContributionCalendar | null {
  // 1. 总提交数：匹配 "48 contributions in the last year"
  const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i)
  const reportedTotal = totalMatch
    ? Number.parseInt(totalMatch[1].replace(/,/g, ""), 10)
    : undefined

  // 2. 提取 <tool-tip for="contribution-day-component-...">...</tool-tip> 映射精确次数
  const countByCellId = new Map<string, number>()
  const tooltipRegex = /<tool-tip[^>]*for="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/g
  let tipMatch: RegExpExecArray | null
  while ((tipMatch = tooltipRegex.exec(html)) !== null) {
    const [, forId, body] = tipMatch
    const plain = body.replace(/<[^>]+>/g, "").trim()
    countByCellId.set(forId, parseTooltipCount(plain))
  }

  // 3. 提取每一天 <td ... data-date="YYYY-MM-DD" ... data-level="0..4">
  const days: ContributionDay[] = []
  const tdRegex = /<td\b[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g
  let tdMatch: RegExpExecArray | null

  while ((tdMatch = tdRegex.exec(html)) !== null) {
    const tag = tdMatch[0]
    const date = tdMatch[1]
    const levelMatch = tag.match(/data-level="([0-4])"/)
    const idMatch = tag.match(/id="([^"]+)"/)
    const level = (levelMatch ? Number.parseInt(levelMatch[1], 10) : 0) as ContributionLevel
    const count = idMatch ? (countByCellId.get(idMatch[1]) ?? 0) : 0

    const [y, m, d] = date.split("-").map(Number)
    const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay()

    days.push({ date, count, level, weekday })
  }

  return buildCalendar(username, days, reportedTotal)
}

async function fetchViaGraphQL(
  username: string,
  token: string,
): Promise<GithubContributionCalendar | null> {
  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
                weekday
              }
            }
          }
        }
      }
    }
  `

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "ice-personal-site",
    },
    body: JSON.stringify({ query, variables: { login: username } }),
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(6000),
  })

  if (!res.ok) return null

  const json = (await res.json()) as {
    data?: {
      user?: {
        contributionsCollection?: {
          contributionCalendar?: {
            totalContributions: number
            weeks: {
              contributionDays: {
                date: string
                contributionCount: number
                contributionLevel: string
                weekday: number
              }[]
            }[]
          }
        }
      }
    }
  }

  const calendar = json.data?.user?.contributionsCollection?.contributionCalendar
  if (!calendar) return null

  const days: ContributionDay[] = []
  for (const week of calendar.weeks) {
    for (const day of week.contributionDays) {
      days.push({
        date: day.date,
        count: day.contributionCount,
        level: LEVEL_MAP[day.contributionLevel] ?? 0,
        weekday: day.weekday,
      })
    }
  }

  return buildCalendar(username, days, calendar.totalContributions)
}

async function fetchViaPublicHtml(
  username: string,
): Promise<GithubContributionCalendar | null> {
  const res = await fetch(
    `https://github.com/users/${encodeURIComponent(username)}/contributions`,
    {
      headers: {
        "User-Agent": "ice-personal-site",
        Accept: "text/html",
      },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(6000),
    },
  )

  if (!res.ok) return null
  const html = await res.text()
  return parseContributionsHtml(username, html)
}

/**
 * 获取指定 GitHub 用户过去一年的提交贡献日历。
 * 配置了 GITHUB_TOKEN 时优先使用 GraphQL（含私有仓库贡献）；
 * 未配置时自动回退至 GitHub 官方公开贡献页，1 小时缓存且超时安全降级。
 */
export async function getGithubContributions(
  username: string,
): Promise<GithubContributionCalendar | null> {
  if (!username) return null

  const token = process.env.GITHUB_TOKEN?.trim()
  if (token) {
    try {
      const viaApi = await fetchViaGraphQL(username, token)
      if (viaApi) return viaApi
    } catch {
      // 回退至公开接口
    }
  }

  try {
    return await fetchViaPublicHtml(username)
  } catch {
    return null
  }
}
