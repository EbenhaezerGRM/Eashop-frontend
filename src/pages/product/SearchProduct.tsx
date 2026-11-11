import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowUpDown, SearchX } from "lucide-react";
import { PAGE_ROUTE_PATH } from "../../../config";
import { formatPrice } from "../../utils/formatPrice";
import { Button, InputSelect } from "../../components/custom";
import { heroImage } from "../../assets";

interface Product {
  id: string;
  name: string;
  badge: string;
  image: string;
  price: number;
}

// TODO: replace with real search results (from API).
const continueProducts: Product[] = [
  {
    id: "pixiedust-barrier-skincare",
    name: "Pixiedust Barrier Skincare",
    badge: "Healthcare",
    image: "/images/products/pixiedust-barrier-skincare.jpg",
    price: 200000,
  },
  {
    id: "mary-jane-flatshoes",
    name: "Mary Jane Flatshoes",
    badge: "Fashion",
    image: "/images/products/mary-jane-flatshoes.jpg",
    price: 150000,
  },
  {
    id: "bookshelf-lamp",
    name: "Bookshelf Lamp",
    badge: "Other",
    image: "/images/products/bookshelf-lamp.jpg",
    price: 450000,
  },
  {
    id: "sandalwood-perfume",
    name: "SandalWood Perfume",
    badge: "Fashion",
    image: "/images/products/sandalwood-perfume.jpg",
    price: 80000,
  },
  {
    id: "golden-ring",
    name: "Golden Ring",
    badge: "Accessories",
    image: "/images/products/golden-ring.jpg",
    price: 600000,
  },
];

const sortOptions = [
  { label: "Price: Lowest to Highest", value: "price-asc" },
  { label: "Price: Highest to Lowest", value: "price-desc" },
  { label: "Name: A to Z", value: "name-asc" },
  { label: "Name: Z to A", value: "name-desc" },
];

function ProductCard({ product }: { product: Product }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-button/60 bg-background transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <Link
        to={PAGE_ROUTE_PATH.PRODUCT_DETAIL}
        className="relative block overflow-hidden bg-accent"
      >
        <span className="absolute right-3 top-3 z-10 rounded-md bg-background/90 px-2.5 py-1 text-[10px] font-medium text-primary-text shadow-sm backdrop-blur">
          {product.badge}
        </span>

        <img
          src={product.image}
          alt={product.name}
          className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-52"
        />
      </Link>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <Link
          to={PAGE_ROUTE_PATH.PRODUCT_DETAIL}
          className="text-sm font-medium text-primary-text hover:underline"
        >
          {product.name}
        </Link>

        <p className="mt-auto pt-2 text-base font-bold text-primary-text">
          {formatPrice(product.price)}
        </p>
      </div>
    </div>
  );
}

function SearchProduct() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get("search") ?? "").trim();

  // Empty value = original order, the dropdown shows its placeholder.
  const [sort, setSort] = useState("");

  const results = useMemo(() => {
    const keyword = query.toLowerCase();

    const filtered = continueProducts.filter((item) =>
      item.name.toLowerCase().includes(keyword),
    );

    if (sort === "price-asc") filtered.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") filtered.sort((a, b) => b.price - a.price);
    if (sort === "name-asc") {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sort === "name-desc") {
      filtered.sort((a, b) => b.name.localeCompare(a.name));
    }

    return filtered;
  }, [query, sort]);

  const handleClearSearch = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("search");
    setSearchParams(next);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="mx-auto mt-8 w-[calc(100%-32px)] max-w-7xl">
          <img
            src={heroImage}
            alt="Eashop"
            className="h-48 w-full rounded-2xl border border-button/60 object-cover shadow-sm sm:h-64 md:h-80"
          />
        </section>

        <section className="mx-auto mt-10 w-[calc(100%-32px)] max-w-7xl pb-16">
          {/* Heading + sort */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex w-full items-center gap-2 sm:w-64">
              <ArrowUpDown className="h-4 w-4 shrink-0 text-primary-text/60" />

              <InputSelect
                name="sort"
                aria-label="Sort products"
                placeholder="Sort by"
                options={sortOptions}
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              />
            </div>
          </div>

          <div className="mt-6 h-px bg-button/60" />

          {/* Results */}
          {results.length === 0 ? (
            <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-button px-6 py-16 text-center">
              <SearchX className="h-14 w-14 text-primary-text/30" />

              <h2 className="mt-4 text-lg font-semibold text-primary-text">
                No products found
              </h2>

              <p className="mt-1 max-w-sm text-sm text-primary-text/60">
                We couldn&apos;t find anything for “{query}”. Try a different
                keyword.
              </p>

              <Button
                variant="bold"
                className="mt-6 px-8"
                onClick={handleClearSearch}
              >
                Clear Search
              </Button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default SearchProduct;
