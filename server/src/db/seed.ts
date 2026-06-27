import { seed } from 'drizzle-seed'
import { eq, sql } from 'drizzle-orm'
import { db, closeConnection, sqlite } from './connection.js'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { users, hobbies, userHobbies, seedMetadata } from './schema.js'
import { uniformInt } from 'pure-rand/distribution/uniformInt'
import { xoroshiro128plus } from 'pure-rand/generator/xoroshiro128plus'

const USER_COUNT = 20000
const SEED_NUMBER = 12023203
const SEED_KEY = 'seed_metadata'
const DATASET_VERSION = '1.0.0'
const DRIZZLE_SEED_VERSION = '2' as const

type UserHobbyInsert = typeof userHobbies.$inferInsert

const seedDb = drizzle(sqlite, { casing: 'snake_case' })

const hobbyNames = [
  'Archery',
  'Baking',
  'Cycling',
  'Dancing',
  'Fishing',
  'Gardening',
  'Birdwatching',
  'Board games',
  'Camping',
  'Chess',
  'Climbing',
  'Coding',
  'Cooking',
  'Drawing',
  'Football',
  'Gaming',
  'Hiking',
  'Kayaking',
  'Knitting',
  'Martial arts',
  'Meditation',
  'Photography',
  'Piano',
  'Pottery',
  'Reading',
  'Running',
  'Sailing',
  'Singing',
  'Skiing',
  'Swimming',
  'Table tennis',
  'Tennis',
  'Travel',
  'Volunteering',
  'Woodworking',
  'Writing',
  'Yoga',
  'Astronomy',
  'Calligraphy',
  'Ceramics',
  'Crossword puzzles',
  'Darts',
  'Fencing',
  'Flower arranging',
  'Geocaching',
  'Glassblowing',
  'Homebrewing',
  'Ice skating',
  'Juggling',
  'Magic tricks',
  'Origami',
  'Puzzles',
  'Quilting',
  'Rock climbing',
  'Scrapbooking',
  'Sculpting',
  'Skateboarding',
  'Snorkeling',
  'Surfing',
  'Tai chi',
  'Video editing'
]

const nationalityPool = [
  'Afghan',
  'Albanian',
  'Algerian',
  'American',
  'Andorran',
  'Angolan',
  'Argentine',
  'Armenian',
  'Aruban',
  'Australian',
  'Austrian',
  'Azerbaijani',
  'Bahamian',
  'Bahraini',
  'Bangladeshi',
  'Barbadian',
  'Bashkir',
  'Belarusian',
  'Belizean',
  'Beninese',
  'Bermudian',
  'Bhutanese',
  'Bolivian',
  'Bosniak',
  'Botswanan',
  'Brazilian',
  'British',
  'Bruneian',
  'Burmese',
  'Burundian',
  'Cambodian',
  'Cameroonian',
  'Canadian',
  'Caymanian',
  'Chadian',
  'Chilean',
  'Chinese',
  'Colombian',
  'Comorian',
  'Cook Islander',
  'Cornish',
  'Costa Rican',
  'Croat',
  'Cuban',
  'Cypriot',
  'Czech',
  'Dane',
  'Djiboutian',
  'Dutch',
  'Ecuadorian',
  'Egyptian',
  'Emirati',
  'English',
  'Equatoguinean',
  'Eritrean',
  'Estonian',
  'Ethiopian',
  'Faroese',
  'Fijian',
  'Finn',
  'Finnish Swede',
  'Filipino',
  'French citizen',
  'Gabonese',
  'Gambian',
  'Georgian',
  'Baltic German',
  'Ghanaian',
  'Gibraltarian',
  'Greek Macedonian',
  'Greenlander',
  'Grenadian',
  'Guamanian',
  'Guatemalan',
  'Guernsey Islander',
  'Guinean',
  'Guyanese',
  'Haitian',
  'Honduran',
  'Hungarian',
  'Icelander',
  'Indian',
  'Indonesian',
  'Iranian',
  'Iraqi',
  'Irish',
  'Israeli',
  'Italian',
  'Ivoirian',
  'Jamaican',
  'Japanese',
  'Jersey Islander',
  'Jordanian',
  'Kazakh',
  'Kenyan',
  'Kosovar',
  'Korean',
  'Kuwaiti',
  'Kyrgyz',
  'Lao',
  'Latvian',
  'Lebanese',
  'Liberian',
  'Libyan',
  'Liechtensteiner',
  'Lithuanian',
  'Luxembourger',
  'Macanese',
  'Macedonian',
  'Malagasy',
  'Malawian',
  'Malaysian',
  'Maldivian',
  'Malian',
  'Maltese',
  'Manx',
  'Marshallese',
  'Mauritanian',
  'Mauritian',
  'Mexican',
  'Micronesian',
  'Moldovan',
  'Monégasque',
  'Mongolian',
  'Montenegrin',
  'Moroccan',
  'Mozambican',
  'Namibian',
  'Nauruan',
  'Nepalese',
  'New Zealander',
  'Nicaraguan',
  'Nigerien',
  'Nigerian',
  'Norwegian',
  'Omani',
  'Ossetian',
  'Pakistani',
  'Palauan',
  'Palestinian',
  'Panamanian',
  'Papua New Guinean',
  'Paraguayan',
  'Peruvian',
  'Pole',
  'Portuguese',
  'Puerto Rican',
  'Qatari',
  'Quebecer',
  'Réunionnais',
  'Romanian',
  'Russian',
  'Baltic Russian',
  'Rwandan',
  'Saint Lucian',
  'Salvadoran',
  'Sammarinese',
  'Samoan',
  'Scot',
  'Senegalese',
  'Serb',
  'Seychellois',
  'Sierra Leonean',
  'Singaporean',
  'Slovak',
  'Slovene',
  'Solomon Islander',
  'Somali',
  'Somalilander',
  'Sotho',
  'South African',
  'Spaniard',
  'Sri Lankan',
  'Sudanese',
  'Surinamese',
  'Swazi',
  'Swede',
  'Swiss',
  'Syrian',
  'Taiwanese',
  'Tamil',
  'Tajik',
  'Tanzanian',
  'Tatar',
  'Thai',
  'Tibetan',
  'Tobagonian',
  'Togolese',
  'Tongan',
  'Trinidadian',
  'Tunisian',
  'Turk',
  'Tuvaluan',
  'Ugandan',
  'Ukrainian',
  'Uruguayan',
  'Uzbek',
  'Vanuatuan',
  'Venezuelan',
  'Vietnamese',
  'Vincentian',
  'Welsh',
  'Yemeni',
  'Zambian',
  'Zimbabwean'
]

const avatarUrls = Array.from(
  { length: 70 },
  (_, i) => `https://i.pravatar.cc/150?img=${i + 1}`
)

async function seedDB (): Promise<void> {
  const installedSeed = db
    .select({
      value: seedMetadata.value
    })
    .from(seedMetadata)
    .where(eq(seedMetadata.key, SEED_KEY))
    .get()

  if (installedSeed?.value === DATASET_VERSION) {
    console.log(
      `Database already seeded. Skipping seeding. Seed version: ${installedSeed.value}`
    )
    return
  }

  if (installedSeed) {
    throw new Error(
      `Database has been seeded with a different version (${installedSeed.value}). Please clear the database or update the seed version.`
    )
  }

  const userCount =
    db
      .select({
        count: sql<number>`count(*)`
      })
      .from(users)
      .get()?.count ?? 0

  const hobbyCount =
    db
      .select({
        count: sql<number>`count(*)`
      })
      .from(hobbies)
      .get()?.count ?? 0

  const relationshipCount =
    db
      .select({
        count: sql<number>`count(*)`
      })
      .from(userHobbies)
      .get()?.count ?? 0

  if (userCount > 0 || hobbyCount > 0 || relationshipCount > 0) {
    throw new Error(
      `Database is not empty. Please clear the database before seeding. Users count: ${userCount}, Hobbies count: ${hobbyCount}, Relationships count: ${relationshipCount}`
    )
  }

  console.log('Seeding database...')

  await seed(
    seedDb,
    {
      users,
      hobbies
    },
    {
      seed: SEED_NUMBER,
      version: DRIZZLE_SEED_VERSION
    }
  ).refine(generators => ({
    users: {
      count: USER_COUNT,
      columns: {
        firstName: generators.firstName(),
        lastName: generators.lastName(),
        age: generators.int({ minValue: 18, maxValue: 80 }),
        nationality: generators.valuesFromArray({
          values: nationalityPool
        }),
        avatar: generators.valuesFromArray({
          values: avatarUrls
        })
      }
    },
    hobbies: {
      count: hobbyNames.length,
      columns: {
        name: generators.valuesFromArray({
          values: hobbyNames,
          isUnique: true
        })
      }
    }
  }))

  // below just some extra checks to make sure the seeding worked as expected
  const generatedUsers = db
    .select({
      id: users.id
    })
    .from(users)
    .orderBy(users.id)
    .all()

  const generatedHobbies = db
    .select({
      id: hobbies.id
    })
    .from(hobbies)
    .orderBy(hobbies.id)
    .all()

  if (generatedUsers.length !== USER_COUNT) {
    throw new Error(
      `Expected ${USER_COUNT} users, but found ${generatedUsers.length}`
    )
  }

  if (generatedHobbies.length !== hobbyNames.length) {
    throw new Error(
      `Expected ${hobbyNames.length} hobbies, but found ${generatedHobbies.length}`
    )
  }

  console.log('Creating user-hobby relationships...')

  const randomGenerator = xoroshiro128plus(SEED_NUMBER + 1)

  function nextInteger (minimum: number, maximum: number): number {
    return uniformInt(randomGenerator, minimum, maximum)
  }

  const relationships: UserHobbyInsert[] = []

  for (const user of generatedUsers) {
    const numberOfHobbies = nextInteger(0, 10)
    const selectedHobbyIds = new Set<number>()

    while (selectedHobbyIds.size < numberOfHobbies) {
      const hobbyIndex = nextInteger(0, generatedHobbies.length - 1)

      const hobby = generatedHobbies[hobbyIndex]

      if (hobby) {
        selectedHobbyIds.add(hobby.id)
      }
    }

    for (const hobbyId of selectedHobbyIds) {
      relationships.push({
        userId: user.id,
        hobbyId
      })
    }
  }

  /*
   * Two bound values are used per relationship. A batch of 400 stays
   * below SQLite configurations that use a 999-variable limit.
   */
  const batchSize = 400

  db.transaction(transaction => {
    for (let offset = 0; offset < relationships.length; offset += batchSize) {
      const batch = relationships.slice(offset, offset + batchSize)

      transaction.insert(userHobbies).values(batch).run()
    }

    transaction
      .insert(seedMetadata)
      .values({
        key: SEED_KEY,
        value: DATASET_VERSION
      })
      .run()
  })

  console.log(
    `Seed complete: ${generatedUsers.length} users, ` +
      `${generatedHobbies.length} hobbies and ` +
      `${relationships.length} relationships.`
  )
}

async function main (): Promise<void> {
  try {
    await seedDB()
    console.log('Database seeded successfully.')
  } catch (error) {
    console.error('Error seeding database:', error)
    process.exitCode = 1
  } finally {
    closeConnection()
  }
}

await main()
