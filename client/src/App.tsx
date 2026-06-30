import { useEffect, useMemo, useState } from "react";
import debounce from "lodash/debounce";
import {
  Badge,
  Button,
  Dialog,
  Flex,
  IconButton,
  Select,
  Text,
  TextField,
} from "@radix-ui/themes";
import { useSearchParams } from "react-router-dom";
import FilterPanel from "@/components/FilterPanel";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CloseIcon,
  RefreshIcon,
  SearchIcon,
  SlidersIcon,
  SortIcon,
} from "@/components/icons";
import type { DirectoryState, SortDirection, SortField } from "@/types";
import { useDirectory } from "@/hooks/useDirectory";
import Header from "@/components/Header";
import VirtualUserList from "@/components/VirtualUserList";

const VALID_SORT_FIELDS: SortField[] = [
  "first_name",
  "last_name",
  "age",
  "nationality",
];

function getUrlState(searchParams: URLSearchParams): DirectoryState {
  const requestedSort = searchParams.get("sort") as SortField | null;
  return {
    query: searchParams.get("q") ?? "",
    hobbies: searchParams.getAll("hobby"),
    nationalities: searchParams.getAll("nationality"),
    sort:
      requestedSort && VALID_SORT_FIELDS.includes(requestedSort)
        ? requestedSort
        : "first_name",
    direction: searchParams.get("sortOrder") === "desc" ? "desc" : "asc",
  };
}

export default function App() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlState = useMemo(() => getUrlState(searchParams), [searchParams]);
  const [searchInput, setSearchInput] = useState(urlState.query);

  useEffect(() => setSearchInput(urlState.query), [urlState.query]);

  const updateSearchQuery = useMemo(
    () =>
      debounce((value: string) => {
        const normalized = value.trim();

        setSearchParams(
          (current) => {
            if (normalized === (current.get("q") ?? "")) return current;

            const next = new URLSearchParams(current);
            if (normalized) next.set("q", normalized);
            else next.delete("q");
            return next;
          },
          { replace: true },
        );
      }, 350),
    [setSearchParams],
  );

  useEffect(() => {
    updateSearchQuery(searchInput);

    return () => updateSearchQuery.cancel();
  }, [searchInput, updateSearchQuery]);

  const directory = useDirectory(urlState);
  const selectedFilterCount =
    urlState.hobbies.length + urlState.nationalities.length;

  function setParam(name: string, value?: string) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(name, value);
      else next.delete(name);
      return next;
    });
  }

  function toggleMultiParam(name: "hobby" | "nationality", value: string) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      const values = next.getAll(name);
      next.delete(name);
      const updated = values.includes(value)
        ? values.filter((item) => item !== value)
        : [...values, value];
      updated.forEach((item) => next.append(name, item));
      return next;
    });
  }

  function clearFilters() {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      next.delete("hobby");
      next.delete("nationality");
      return next;
    });
  }

  function clearEverything() {
    setSearchInput("");
    setSearchParams(new URLSearchParams());
  }

  const filterPanel = (
    <FilterPanel
      hobbies={directory.facets.hobbies}
      nationalities={directory.facets.nationalities}
      selectedHobbies={urlState.hobbies}
      selectedNationalities={urlState.nationalities}
      onToggleHobby={(value) => toggleMultiParam("hobby", value)}
      onToggleNationality={(value) => toggleMultiParam("nationality", value)}
      onClear={clearFilters}
    />
  );

  return (
    <div className="app-shell">
      <Header />

      <main className="container main-content">
        <section className="toolbar" aria-label="Directory controls">
          <TextField.Root
            size="3"
            className="search-field"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by first or last name…"
            aria-label="Search people by first or last name"
          >
            <TextField.Slot>
              <SearchIcon />
            </TextField.Slot>
            {searchInput && (
              <TextField.Slot side="right">
                <IconButton
                  size="1"
                  variant="ghost"
                  color="gray"
                  aria-label="Clear search"
                  onClick={() => setSearchInput("")}
                >
                  <CloseIcon width="15" height="15" />
                </IconButton>
              </TextField.Slot>
            )}
          </TextField.Root>

          <div className="sort-controls">
            <Dialog.Root>
              <Dialog.Trigger>
                <Button
                  className="mobile-filter-trigger"
                  variant="surface"
                  color="gray"
                  aria-label={
                    selectedFilterCount
                      ? `Filters, ${selectedFilterCount} selected`
                      : "Filters"
                  }
                >
                  <SlidersIcon width="16" height="16" />
                  Filters
                  {selectedFilterCount > 0 && (
                    <Badge color="teal" variant="solid" radius="full">
                      {selectedFilterCount}
                    </Badge>
                  )}
                </Button>
              </Dialog.Trigger>

              <Dialog.Content
                className="mobile-filter-dialog"
                width="calc(100% - 28px)"
                maxWidth="520px"
                maxHeight="calc(100dvh - 48px)"
              >
                <Dialog.Title className="sr-only">
                  Directory filters
                </Dialog.Title>
                <Dialog.Description className="sr-only">
                  Filter people by nationality and hobby.
                </Dialog.Description>

                <Dialog.Close>
                  <IconButton
                    className="mobile-filter-dialog__close"
                    size="2"
                    variant="ghost"
                    color="gray"
                    aria-label="Close filters"
                  >
                    <CloseIcon />
                  </IconButton>
                </Dialog.Close>

                <div className="mobile-filter-dialog__body">{filterPanel}</div>

                <div className="mobile-filter-dialog__footer">
                  <Dialog.Close>
                    <Button size="3" className="mobile-filter-dialog__done">
                      View {directory.total.toLocaleString()}{" "}
                      {directory.total === 1 ? "person" : "people"}
                    </Button>
                  </Dialog.Close>
                </div>
              </Dialog.Content>
            </Dialog.Root>

            <Flex align="center" gap="2" className="sort-label">
              <SortIcon width="16" height="16" />
              <Text size="2" color="gray">
                Sort by
              </Text>
            </Flex>
            <Select.Root
              value={urlState.sort}
              onValueChange={(value) => setParam("sort", value)}
            >
              <Select.Trigger
                variant="surface"
                aria-label="Sort field"
                className="sort-select"
              />
              <Select.Content>
                <Select.Item value="first_name">First name</Select.Item>
                <Select.Item value="last_name">Last name</Select.Item>
                <Select.Item value="age">Age</Select.Item>
                <Select.Item value="nationality">Nationality</Select.Item>
              </Select.Content>
            </Select.Root>
            <IconButton
              size="2"
              variant="surface"
              color="gray"
              aria-label={`Sort ${
                urlState.direction === "asc" ? "descending" : "ascending"
              }`}
              onClick={() =>
                setParam(
                  "sortOrder",
                  (urlState.direction === "asc"
                    ? "desc"
                    : "asc") as SortDirection,
                )
              }
            >
              {urlState.direction === "asc" ? (
                <ArrowUpIcon width="16" height="16" />
              ) : (
                <ArrowDownIcon width="16" height="16" />
              )}
            </IconButton>
          </div>
        </section>

        <div className="directory-layout">
          <aside className="filter-sidebar">{filterPanel}</aside>

          <section className="results-panel" aria-live="polite">
            <div className="results-heading">
              <div>
                <Text as="div" size="4" weight="bold">
                  People
                </Text>
                <Text as="div" size="2" color="gray" mt="1">
                  {directory.isInitialLoading
                    ? "Finding people…"
                    : `${directory.total.toLocaleString()} ${
                        directory.total === 1 ? "person" : "people"
                      } found`}
                </Text>
              </div>

              <Flex align="center" gap="4" className="results-heading__meta">
                {!directory.isInitialLoading && (
                  <Text as="div" size="2" color="gray">
                    Loaded people: {directory.users.length.toLocaleString()} /{" "}
                    {directory.total.toLocaleString()}
                  </Text>
                )}
              </Flex>
            </div>

            {directory.error ? (
              <div className="state-card" role="alert">
                <span className="state-card__icon">
                  <RefreshIcon width="24" height="24" />
                </span>
                <Text as="div" size="4" weight="bold">
                  The directory took a detour
                </Text>
                <Text as="p" size="2" color="gray">
                  {directory.error}
                </Text>
                <Button onClick={directory.retry}>
                  <RefreshIcon width="16" height="16" />
                  Try again
                </Button>
              </div>
            ) : directory.users.length === 0 ? (
              <div className="state-card">
                <span className="state-card__icon">
                  <SearchIcon width="24" height="24" />
                </span>
                <Text as="div" size="4" weight="bold">
                  No people found
                </Text>
                <Text as="p" size="2" color="gray">
                  Try a broader search or remove a few filters.
                </Text>
                <Button variant="soft" onClick={clearEverything}>
                  Clear search and filters
                </Button>
              </div>
            ) : (
              <VirtualUserList
                key={JSON.stringify(urlState)}
                users={directory.users}
                hasNextPage={directory.hasNextPage}
                isFetchingMore={directory.isFetchingMore}
                onLoadMore={directory.loadMore}
              />
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
