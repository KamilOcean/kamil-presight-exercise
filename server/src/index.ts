import express, { request } from 'express'
import cors from 'cors'
import { asc, desc, count, eq, inArray, like, or } from 'drizzle-orm'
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

    const whereClause = q
      ? or(like(users.firstName, `%${q}%`), like(users.lastName, `%${q}%`))
      : undefined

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

    res.json({
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: offset + data.length < total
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
