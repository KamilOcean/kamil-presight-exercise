export type SortField = 'first_name' | 'last_name' | 'age' | 'nationality'
export type SortDirection = 'asc' | 'desc'

export type User = {
  id: number
  avatar: string
  firstName: string
  lastName: string
  age: number
  nationality?: string
  hobbies: string[]
}

export type Facet = {
  value: string
  count: number
}

export type UsersResponse = {
  data: User[]
  meta: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNextPage: boolean
  }
  facets?: {
    hobbies?: Facet[]
    nationalities?: Facet[]
  }
  availableFacets?: {
    nationalities?: Facet[]
  }
  hobbies?: Facet[]
  nationalities?: Facet[]
}

export type DirectoryState = {
  query: string
  hobbies: string[]
  nationalities: string[]
  sort: SortField
  direction: SortDirection
}
