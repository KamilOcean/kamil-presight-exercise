import { Button, Flex, Separator, Text } from '@radix-ui/themes'
import FilterSection from '@/components/FilterSection'
import { SlidersIcon } from '@/components/icons'
import type { Facet } from '@/types'

type FilterPanelProps = {
  hobbies: Facet[]
  nationalities: Facet[]
  selectedHobbies: string[]
  selectedNationalities: string[]
  onToggleHobby: (value: string) => void
  onToggleNationality: (value: string) => void
  onClear: () => void
}

export default function FilterPanel ({
  hobbies,
  nationalities,
  selectedHobbies,
  selectedNationalities,
  onToggleHobby,
  onToggleNationality,
  onClear
}: FilterPanelProps) {
  const selectedCount = selectedHobbies.length + selectedNationalities.length

  return (
    <div className='filter-panel'>
      <Flex align='center' gap='2' className='filter-panel__heading'>
        <span className='filter-heading__icon'>
          <SlidersIcon width='17' height='17' />
        </span>
        <Text size='3' weight='bold'>
          Filters
        </Text>
        {selectedCount > 0 && (
          <Button ml='auto' size='1' variant='ghost' onClick={onClear}>
            Clear all
          </Button>
        )}
      </Flex>

      <Separator size='4' />

      <FilterSection
        title='Nationalities'
        description='Match any selected nationality'
        items={nationalities}
        selected={selectedNationalities}
        onToggle={onToggleNationality}
        emptyMessage='No nationalities available'
      />

      <Separator size='4' />

      <FilterSection
        title='Hobbies'
        description='Match all selected hobbies'
        items={hobbies}
        selected={selectedHobbies}
        onToggle={onToggleHobby}
        emptyMessage='No hobbies available'
      />
    </div>
  )
}
