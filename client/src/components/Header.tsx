import { Badge } from '@radix-ui/themes'
import { UsersIcon } from '@/components/icons'

export default function Header () {
  return (
    <header className='site-header'>
      <div className='container site-header__inner'>
        <a className='brand' href='/' aria-label='People Directory home'>
          <span className='brand__mark'>
            <UsersIcon width='21' height='21' />
          </span>
          <span>
            Presight Exercise by{' '}
            <span className='brand__accent'> Kamil Ismagilov</span>
          </span>
        </a>
        <Badge color='teal' variant='soft' radius='full' size='2'>
          <span className='live-dot' />
          Live directory
        </Badge>
      </div>
    </header>
  )
}
