"use client";

import { searchCategoriesEndpoint } from "@/constants/api";
import { fetchPage } from "@/lib/pagination";
import { cn } from "@/lib/utils";
import type { CategoriesPage, CategoryData } from "@/types/category/category";
import { Combobox } from "@base-ui/react/combobox";
import { CaretDown, Check, X } from "phosphor-react";
import { useEffect, useState } from "react";
import { Spinner } from "../ui/spinner";

const categoriesLimit = 5;
const searchDebounceMs = 300;

const categoriesTexts = {
  placeholder: "Search categories",
  notFound: "No categories found.",
  loadError: "Unable to load categories.",
};

interface Props {
  id?: string;
  selected: CategoryData[];
  invalid: boolean;
  onChange: (categories: CategoryData[]) => void;
  onBlur: () => void;
}

function CategoriesSelect({ id, selected, invalid, onChange, onBlur }: Props) {
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState<CategoryData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const searchToken = query.trim();

  useEffect(() => {
    let isCancelled = false;
    const timeout = setTimeout(async () => {
      const page = await fetchPage<CategoriesPage>(
        searchCategoriesEndpoint,
        { searchToken, limit: categoriesLimit },
      );
      if (isCancelled) {
        return;
      }
      setOptions(page?.categories ?? []);
      setHasError(page === null);
      setIsLoading(false);
    }, searchDebounceMs);

    return () => {
      isCancelled = true;
      clearTimeout(timeout);
    };
  }, [searchToken]);

  const handleQueryChange = (nextQuery: string) => {
    if (nextQuery.trim() !== searchToken) {
      setIsLoading(true);
    }
    setQuery(nextQuery);
  };

  return (
    <Combobox.Root
      items={options}
      multiple
      filter={null}
      value={selected}
      onValueChange={onChange}
      inputValue={query}
      onInputValueChange={handleQueryChange}
      onOpenChange={(isOpen, details) => {
        if (!isOpen && details.reason === "item-press") {
          details.cancel();
        }
      }}
      itemToStringLabel={(category: CategoryData) => category.name}
      isItemEqualToValue={(item: CategoryData, value: CategoryData) => item.id === value.id}
    >
      <Combobox.InputGroup
        className={cn(
          "flex min-h-7 w-full min-w-0 cursor-text items-center gap-1 rounded-md border border-input bg-input/20 py-0.5 pr-0.5 pl-1 transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30 dark:bg-input/30",
          invalid && "border-destructive ring-2 ring-destructive/20 dark:border-destructive/50 dark:ring-destructive/40",
        )}
      >
        <Combobox.Chips className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
          {selected.map(category => (
            <Combobox.Chip
              key={category.id}
              className="flex h-5 max-w-full items-center gap-0.5 rounded-sm bg-input pr-0.5 pl-1.5 text-xs font-medium text-foreground outline-none data-highlighted:ring-2 data-highlighted:ring-ring/50"
              aria-label={category.name}
            >
              <span className="truncate">{category.name}</span>
              <Combobox.ChipRemove
                className="flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-sm hover:bg-foreground/10"
                aria-label={`Remove ${category.name}`}
              >
                <X className="size-3" />
              </Combobox.ChipRemove>
            </Combobox.Chip>
          ))}
          <Combobox.Input
            id={id}
            aria-invalid={invalid}
            onBlur={onBlur}
            placeholder={selected.length === 0 ? categoriesTexts.placeholder : ""}
            className="h-6 min-w-20 flex-1 bg-transparent px-1 text-sm text-foreground outline-none placeholder:text-foreground/50 md:text-xs/relaxed"
          />
        </Combobox.Chips>
        <Combobox.Trigger
          className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-foreground/50 hover:text-foreground"
          aria-label="Show categories"
        >
          <CaretDown className="size-3.5" />
        </Combobox.Trigger>
      </Combobox.InputGroup>

      <Combobox.Portal>
        <Combobox.Positioner className="isolate z-50" sideOffset={4}>
          <Combobox.Popup
            className="max-h-[min(var(--available-height),16rem)] w-(--anchor-width) origin-(--transform-origin) overflow-y-auto overscroll-contain rounded-lg bg-popover p-1 text-xs/relaxed text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
            aria-busy={isLoading}
          >
            <Combobox.Status>
              {isLoading && (
                <div className="flex justify-center py-1.5">
                  <Spinner className="size-5" />
                </div>
              )}
            </Combobox.Status>
            <Combobox.Empty>
              {!isLoading && (
                <div className={cn("px-2 py-1.5", hasError ? "text-destructive" : "text-foreground/60")}>
                  {hasError ? categoriesTexts.loadError : categoriesTexts.notFound}
                </div>
              )}
            </Combobox.Empty>
            <Combobox.List>
              {(category: CategoryData) => (
                <Combobox.Item
                  key={category.id}
                  value={category}
                  className="flex min-h-7 cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-foreground outline-none select-none data-highlighted:bg-input"
                >
                  <span className="min-w-0 flex-1 truncate">{category.name}</span>
                  <Combobox.ItemIndicator className="shrink-0">
                    <Check className="size-3.5" />
                  </Combobox.ItemIndicator>
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}

export default CategoriesSelect;
