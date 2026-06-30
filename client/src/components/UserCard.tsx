import { Avatar, Badge, Card, Flex, Text, Tooltip } from '@radix-ui/themes'
import type { User } from '@/types'

export default function UserCard ({ user }: { user: User }) {
  const visibleHobbies = user.hobbies.slice(0, 2)
  const hiddenHobbies = user.hobbies.slice(2)

  return (
    <Card className='user-card'>
      <Flex gap='4' align='start'>
        <Avatar
          src={user.avatar}
          fallback='U'
          size='5'
          radius='full'
          className='user-card__avatar'
        />

        <div className='user-card__body'>
          <Text as='div' size='3' weight='bold' className='user-card__name'>
            {user.firstName} {user.lastName}
          </Text>

          <Flex align='center' gap='2' mt='1' className='user-card__meta'>
            <Text size='2' color='gray'>
              {user.nationality ?? 'Nationality unavailable'}
            </Text>
            <span className='meta-dot' aria-hidden='true' />
            <Text size='2' color='gray'>
              {user.age} years
            </Text>
          </Flex>

          <Flex gap='2' mt='4' wrap='wrap' className='user-card__hobbies'>
            {visibleHobbies.map(hobby => (
              <Badge key={hobby} color='teal' variant='soft' radius='full'>
                {hobby}
              </Badge>
            ))}
            {hiddenHobbies.length > 0 && (
              <Tooltip
                content={hiddenHobbies.join(', ')}
                delayDuration={200}
              >
                <Badge
                  color='gray'
                  variant='soft'
                  radius='full'
                  tabIndex={0}
                  className='user-card__more-hobbies'
                  aria-label={`${hiddenHobbies.length} more hobbies: ${hiddenHobbies.join(', ')}`}
                >
                  +{hiddenHobbies.length}
                </Badge>
              </Tooltip>
            )}
            {user.hobbies.length === 0 && (
              <Text size='1' color='gray'>
                No hobbies listed
              </Text>
            )}
          </Flex>
        </div>
      </Flex>
    </Card>
  )
}
