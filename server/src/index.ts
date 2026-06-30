import express from 'express'
import cors from 'cors'
import {
  and,
  asc,
  count,
  desc,
  eq,
  exists,
  inArray,
  like,
  or,
  type SQL
} from 'drizzle-orm'
import { db } from './db/connection.js'
import { users, hobbies, userHobbies } from './db/schema.js'

const app = express()
app.use(cors())
const port = process.env.PORT || 3000

const sortFields = {
  first_name: users.firstName,
  last_name: users.lastName,
  age: users.age,
  nationality: users.nationality
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

function getSelectedValues (value: unknown): string[] {
  const values = Array.isArray(value) ? value : [value]

  return [
    ...new Set(
      values.flatMap(item =>
        typeof item === 'string'
          ? item
              .split(',')
              .map(part => part.trim())
              .filter(Boolean)
          : []
      )
    )
  ]
}

app.get('/api/v1/users', async (req, res) => {
  try {
    const page = Math.max(1, Math.trunc(Number(req.query.page) || 1))

    const limit = Math.max(20, Math.trunc(Number(req.query.limit) || 20))

    const offset = (page - 1) * limit

    const q = typeof req.query.q === 'string' ? req.query.q.trim() : ''

    const requestedSort =
      typeof req.query.sort === 'string' ? req.query.sort : 'first_name'

    const sortField =
      requestedSort in sortFields
        ? (requestedSort as keyof typeof sortFields)
        : 'first_name'

    const sortOrder = req.query.sortOrder === 'desc' ? desc : asc

    const sortColumn = sortFields[sortField]

    const selectedHobbies = getSelectedValues(req.query.hobby)
    const selectedNationalities = getSelectedValues(req.query.nationality)
    const commonFilters: SQL[] = []

    if (q) {
      const textFilter = or(
        like(users.firstName, `%${q}%`),
        like(users.lastName, `%${q}%`)
      )

      if (textFilter) commonFilters.push(textFilter)
    }

    for (const hobby of selectedHobbies) {
      commonFilters.push(
        exists(
          db
            .select({ userId: userHobbies.userId })
            .from(userHobbies)
            .innerJoin(hobbies, eq(hobbies.id, userHobbies.hobbyId))
            .where(
              and(
                eq(userHobbies.userId, users.id),
                eq(hobbies.name, hobby)
              )
            )
        )
      )
    }

    const resultFilters = [...commonFilters]

    if (selectedNationalities.length > 0) {
      resultFilters.push(inArray(users.nationality, selectedNationalities))
    }

    const whereClause =
      resultFilters.length > 0 ? and(...resultFilters) : undefined
    const nationalityAvailabilityWhereClause =
      commonFilters.length > 0 ? and(...commonFilters) : undefined

    const totalRow =
      db
        .select({
          total: count()
        })
        .from(users)
        .where(whereClause)
        .get()

    const userRows = db
      .select({
        id: users.id,
        avatar: users.avatar,
        firstName: users.firstName,
        lastName: users.lastName,
        age: users.age,
        nationality: users.nationality
      })
      .from(users)
      .where(whereClause)
      .orderBy(
        sortOrder(sortColumn),
        sortOrder(users.id)
      )
      .limit(limit)
      .offset(offset)
      .all()

    const userIds = userRows.map(user => user.id)

    const hobbyRows =
      userIds.length === 0
        ? []
        : db
            .select({
              userId: userHobbies.userId,
              hobby: hobbies.name
            })
            .from(userHobbies)
            .innerJoin(hobbies, eq(hobbies.id, userHobbies.hobbyId))
            .where(inArray(userHobbies.userId, userIds))
            .orderBy(asc(userHobbies.userId), asc(hobbies.name))
            .all()

    const hobbiesByUser = new Map<number, string[]>()

    for (const row of hobbyRows) {
      const userHobbyList = hobbiesByUser.get(row.userId) ?? []

      userHobbyList.push(row.hobby)
      hobbiesByUser.set(row.userId, userHobbyList)
    }

    const data = userRows.map(user => ({
      ...user,
      hobbies: hobbiesByUser.get(user.id) ?? []
    }))

    const total = totalRow?.total ?? 0

    const hobbyCount = count()
    const hobbyFacets = db
      .select({
        value: hobbies.name,
        count: hobbyCount
      })
      .from(users)
      .innerJoin(userHobbies, eq(userHobbies.userId, users.id))
      .innerJoin(hobbies, eq(hobbies.id, userHobbies.hobbyId))
      .where(whereClause)
      .groupBy(hobbies.name)
      .orderBy(desc(hobbyCount), asc(hobbies.name))
      .limit(20)
      .all()

    const nationalityCount = count()
    const nationalityFacets = db
      .select({
        value: users.nationality,
        count: nationalityCount
      })
      .from(users)
      .where(whereClause)
      .groupBy(users.nationality)
      .orderBy(desc(nationalityCount), asc(users.nationality))
      .limit(20)
      .all()

    // Nationality uses OR semantics, so its available options exclude only the
    // nationality predicate. Text and hobby filters still narrow this list.
    const availableNationalityCount = count()
    const availableNationalityFacets =
      selectedNationalities.length === 0
        ? nationalityFacets
        : db
            .select({
              value: users.nationality,
              count: availableNationalityCount
            })
            .from(users)
            .where(nationalityAvailabilityWhereClause)
            .groupBy(users.nationality)
            .orderBy(
              desc(availableNationalityCount),
              asc(users.nationality)
            )
            .limit(20)
            .all()

    res.json({
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: offset + data.length < total
      },
      facets: {
        hobbies: hobbyFacets,
        nationalities: nationalityFacets
      },
      availableFacets: {
        nationalities: availableNationalityFacets
      }
    })
  } catch (error) {
    console.error('Error fetching users:', error)
    res.status(500).json({
      error: 'An error occurred while fetching users.'
    })
  }
})

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`)
})
