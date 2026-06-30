import { useId, useState } from "react";
import { Badge, Checkbox, Text } from "@radix-ui/themes";
import { ChevronDownIcon } from "@/components/icons";
import type { Facet } from "@/types";

type FilterSectionProps = {
  title: string;
  description: string;
  items: Facet[];
  selected: string[];
  onToggle: (value: string) => void;
  emptyMessage: string;
};

export default function FilterSection({
  title,
  description,
  items,
  selected,
  onToggle,
  emptyMessage,
}: FilterSectionProps) {
  const [expanded, setExpanded] = useState(true);
  const checkboxIdPrefix = useId();

  return (
    <section className="filter-section">
      <button
        className="filter-section__trigger"
        type="button"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
      >
        <span>{title}</span>
        {selected.length > 0 && (
          <Badge color="teal" radius="full" variant="soft">
            {selected.length}
          </Badge>
        )}
        <ChevronDownIcon
          className={expanded ? "chevron chevron--open" : "chevron"}
        />
      </button>

      {expanded && (
        <div className="filter-section__content">
          <Text
            as="p"
            size="1"
            color="gray"
            className="filter-section__hint"
          >
            {description}
          </Text>
          <div className="filter-options">
            {items.map((item, index) => {
              const checkboxId = `${checkboxIdPrefix}-${index}`;

              return (
                <label
                  className="filter-option"
                  key={item.value}
                  htmlFor={checkboxId}
                >
                  <Checkbox
                    id={checkboxId}
                    checked={selected.includes(item.value)}
                    onCheckedChange={() => onToggle(item.value)}
                  />
                  <Text as="span" size="2" className="filter-option__label">
                    {item.value}
                  </Text>
                  <Text as="span" size="1" color="gray">
                    {item.count.toLocaleString()}
                  </Text>
                </label>
              );
            })}

            {!items.length && (
              <Text size="2" color="gray" className="filter-empty">
                {emptyMessage}
              </Text>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
