import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { DirectoryState, Facet, User, UsersResponse } from '@/types'

const SERVER_URL = import.meta.env.VITE_SERVER_URL ?? '/api/v1'

const PAGE_SIZE = 40

type DirectoryResult = {
  users: User[]
  facets: {
    hobbies: Facet[]
    nationalities: Facet[]
  }
  total: number
  hasNextPage: boolean
  isInitialLoading: boolean
  isFetchingMore: boolean
  error: string | null
  loadMore: () => void
  retry: () => void
}

function makeRequestUrl (state: DirectoryState, page: number) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_SIZE),
    sort: state.sort,
    sortOrder: state.direction
  })

  if (state.query) params.set('q', state.query)
  state.hobbies.forEach(value => params.append('hobby', value))
  state.nationalities.forEach(value => params.append('nationality', value))

  return `${SERVER_URL}/users?${params.toString()}`
}

function deriveFacets (users: User[]) {
  const hobbyCounts = new Map<string, number>()
  const nationalityCounts = new Map<string, number>()

  users.forEach(user => {
    user.hobbies.forEach(hobby => {
      hobbyCounts.set(hobby, (hobbyCounts.get(hobby) ?? 0) + 1)
    })

    if (user.nationality) {
      nationalityCounts.set(
        user.nationality,
        (nationalityCounts.get(user.nationality) ?? 0) + 1
      )
    }
  })

  const topTwenty = (counts: Map<string, number>) =>
    [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 20)
      .map(([value, count]) => ({ value, count }))

  return {
    hobbies: topTwenty(hobbyCounts),
    nationalities: topTwenty(nationalityCounts)
  }
}

function mergeNationalityOptions (
  available: Facet[],
  selectedFacets: Facet[],
  selectedValues: string[]
): Facet[] {
  const currentCounts = new Map(
    selectedFacets.map(facet => [facet.value, facet.count])
  )
  const selected = selectedValues.map(value => ({
    value,
    count: currentCounts.get(value) ?? 0
  }))
  const candidates = available.filter(
    facet => !selectedValues.includes(facet.value)
  )
  const visibleCandidates = candidates.map(facet => ({
    ...facet,
    count:
      selectedValues.length > 0
        ? currentCounts.get(facet.value) ?? 0
        : facet.count
  }))

  return [...selected, ...visibleCandidates].slice(
    0,
    Math.max(20, selected.length)
  )
}

export function useDirectory (state: DirectoryState): DirectoryResult {
  const [users, setUsers] = useState<User[]>([])
  const [facets, setFacets] = useState<DirectoryResult['facets']>({
    hobbies: [],
    nationalities: []
  })
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [hasNextPage, setHasNextPage] = useState(false)
  const [isInitialLoading, setIsInitialLoading] = useState(true)
  const [isFetchingMore, setIsFetchingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [retryKey, setRetryKey] = useState(0)
  const requestRef = useRef(0)

  const stateKey = useMemo(() => JSON.stringify(state), [state])

  useEffect(() => {
    const controller = new AbortController()
    const requestId = ++requestRef.current

    setIsInitialLoading(true)
    setError(null)
    setUsers([])
    setPage(1)

    fetch(makeRequestUrl(state, 1), { signal: controller.signal })
      .then(async response => {
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`)
        }

        return (await response.json()) as UsersResponse
      })
      .then(response => {
        if (requestId !== requestRef.current) return

        const responseFacets = {
          hobbies: response.facets?.hobbies ?? response.hobbies ?? [],
          nationalities:
            response.facets?.nationalities ?? response.nationalities ?? []
        }
        const availableNationalities =
          response.availableFacets?.nationalities ??
          responseFacets.nationalities
        const fallbackFacets = deriveFacets(response.data)

        setUsers(response.data)
        setTotal(response.meta.total)
        setHasNextPage(response.meta.hasNextPage)
        setFacets({
          hobbies:
            responseFacets.hobbies.length > 0
              ? responseFacets.hobbies
              : fallbackFacets.hobbies,
          nationalities:
            availableNationalities.length > 0 ||
            state.nationalities.length > 0
              ? mergeNationalityOptions(
                  availableNationalities,
                  responseFacets.nationalities,
                  state.nationalities
                )
              : fallbackFacets.nationalities
        })
      })
      .catch(caughtError => {
        if (
          caughtError instanceof DOMException &&
          caughtError.name === 'AbortError'
        ) {
          return
        }
        if (requestId !== requestRef.current) return
        setError(
          'We couldn’t load the directory. Check the server and try again.'
        )
      })
      .finally(() => {
        if (requestId === requestRef.current) setIsInitialLoading(false)
      })

    return () => controller.abort()
  }, [retryKey, stateKey])

  const loadMore = useCallback(() => {
    if (isInitialLoading || isFetchingMore || !hasNextPage || error) return

    const nextPage = page + 1
    const requestId = requestRef.current
    setIsFetchingMore(true)

    fetch(makeRequestUrl(state, nextPage))
      .then(async response => {
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`)
        }
        return (await response.json()) as UsersResponse
      })
      .then(response => {
        if (requestId !== requestRef.current) return

        setUsers(current => {
          const seenIds = new Set(current.map(user => user.id))
          return [
            ...current,
            ...response.data.filter(user => !seenIds.has(user.id))
          ]
        })
        setPage(nextPage)
        setHasNextPage(response.meta.hasNextPage)
        setTotal(response.meta.total)
      })
      .catch(() => {
        if (requestId === requestRef.current) {
          setError('We couldn’t load more people. Please try again.')
        }
      })
      .finally(() => {
        if (requestId === requestRef.current) setIsFetchingMore(false)
      })
  }, [error, hasNextPage, isFetchingMore, isInitialLoading, page, state])

  return {
    users,
    facets,
    total,
    hasNextPage,
    isInitialLoading,
    isFetchingMore,
    error,
    loadMore,
    retry: () => setRetryKey(key => key + 1)
  }
}
