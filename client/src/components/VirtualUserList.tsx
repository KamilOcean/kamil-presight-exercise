import { Spinner, Text } from '@radix-ui/themes'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useEffect, useRef } from 'react'
import type { User } from '@/types'
import UserCard from '@/components/UserCard'

type VirtualUserListProps = {
  users: User[]
  hasNextPage: boolean
  isFetchingMore: boolean
  onLoadMore: () => void
}

export default function VirtualUserList ({
  users,
  hasNextPage,
  isFetchingMore,
  onLoadMore
}: VirtualUserListProps) {
  const scrollerRef = useRef<HTMLDivElement>(null)

  const virtualizer = useVirtualizer({
    count: users.length,
    getScrollElement: () => scrollerRef.current,
    estimateSize: () => 176, // hardcoded, because the card height is fixed
    overscan: 3
  })
  const virtualItems = virtualizer.getVirtualItems()

  useEffect(() => {
    const lastItem = virtualItems.at(-1)
    if (
      lastItem &&
      lastItem.index === users.length - 1 &&
      hasNextPage &&
      !isFetchingMore
    ) {
      onLoadMore()
    }
  }, [hasNextPage, isFetchingMore, onLoadMore, users.length, virtualItems])

  return (
    <div
      ref={scrollerRef}
      className='virtual-scroller'
      aria-label='People results'
    >
      <div
        className='virtual-scroller__canvas'
        style={{ height: `${virtualizer.getTotalSize()}px` }}
      >
        {virtualItems.map(virtualItem => (
          <div
            className='virtual-item'
            key={virtualItem.key}
            style={{
              height: `${virtualItem.size}px`,
              transform: `translateY(${virtualItem.start}px)`
            }}
          >
            <UserCard user={users[virtualItem.index]} />
          </div>
        ))}
      </div>

      {isFetchingMore && (
        <div className='load-more-status' role='status'>
          <Spinner size='2' />
          <Text size='2' color='gray'>
            Loading more people…
          </Text>
        </div>
      )}

      {!hasNextPage && users.length > 0 && (
        <Text as='div' size='2' color='gray' className='end-of-results'>
          You’ve reached the end of the directory
        </Text>
      )}
    </div>
  )
}
