import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "../../custom";

interface CategoryPillsProps {
  items: string[];
  activeItem?: string;
  onSelect?: (item: string) => void;
}

function CategoryPills({ items, activeItem, onSelect }: CategoryPillsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = () => {
    const el = scrollRef.current;
    if (!el) return;

    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateScrollState();

    const el = scrollRef.current;
    if (!el) return;

    el.addEventListener("scroll", updateScrollState);
    window.addEventListener("resize", updateScrollState);

    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [items]);

  const scrollByAmount = (direction: 1 | -1) => {
    scrollRef.current?.scrollBy({
      left: direction * 220,
      behavior: "smooth",
    });
  };

  return (
    <div className="relative flex items-center">
      {canScrollLeft && (
        <button
          type="button"
          aria-label="Scroll left"
          onClick={() => scrollByAmount(-1)}
          className="absolute left-0 z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-button bg-background shadow-sm transition-colors hover:bg-button-hover"
        >
          <ChevronLeft className="h-4 w-4 text-primary-text" />
        </button>
      )}

      <div
        ref={scrollRef}
        className={`flex snap-x gap-3 overflow-x-auto scroll-smooth py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          canScrollLeft ? "pl-10" : ""
        } ${canScrollRight ? "pr-10" : ""}`}
      >
        {items.map((pill) => {
          const isActive =
            activeItem?.toLowerCase() === pill.trim().toLowerCase();

          return (
            <div key={pill} className="shrink-0 snap-start">
              <Button
                variant={isActive ? "bold" : "outline"}
                onClick={() => onSelect?.(pill)}
              >
                {pill}
              </Button>
            </div>
          );
        })}
      </div>

      {canScrollRight && (
        <button
          type="button"
          aria-label="Scroll right"
          onClick={() => scrollByAmount(1)}
          className="absolute right-0 z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-button bg-background shadow-sm transition-colors hover:bg-button-hover"
        >
          <ChevronRight className="h-4 w-4 text-primary-text" />
        </button>
      )}
    </div>
  );
}

export default CategoryPills;
