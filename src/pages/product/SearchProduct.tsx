import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { ArrowUpDown, SearchX } from "lucide-react";
import { API_ACTION, MESSAGE, MODAL_TITLE } from "../../../config";
import {
  Button,
  InputSelect,
  ProductCard,
  type Product,
} from "../../components/custom";
import { heroImage } from "../../assets";
import { useApi } from "../../api/useApi";
import { useModal } from "../../hooks/useModal";

const sortOptions = [
  { label: "Price: Lowest to Highest", value: "price-asc" },
  { label: "Price: Highest to Lowest", value: "price-desc" },
  { label: "Name: A to Z", value: "name-asc" },
  { label: "Name: Z to A", value: "name-desc" },
];

function SearchProduct() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get("search") ?? "").trim();
  const [sort, setSort] = useState("");
  const [products, setProducts] = useState<Product[]>([]);

  const { request } = useApi();
  const { handleOpenModalAlert } = useModal();

  useEffect(() => {
    let isActive = true;

    const retrieveProducts = async () => {
      const endpoint = query
        ? `${API_ACTION.PRODUCT.SEARCH_PRODUCT}?query=${encodeURIComponent(query)}`
        : API_ACTION.PRODUCT.GET_PRODUCT_LIST;

      setProducts([]);

      const response = await request({
        method: "GET",
        endpoint,
        payload: {},
        showModal: false,
      });

      if (!isActive) return;

      if (response) {
        setProducts(response.data || []);
      } else {
        handleOpenModalAlert({
          title: MODAL_TITLE.FAILED,
          message: MESSAGE.RETREVE_DATA_FAILED,
        });
      }
    };

    retrieveProducts();

    return () => {
      isActive = false;
    };
  }, [query, request]);

  const results = useMemo(() => {
    const sortedProducts = [...products];

    if (sort === "price-asc") {
      sortedProducts.sort((a, b) => a.price - b.price);
    }

    if (sort === "price-desc") {
      sortedProducts.sort((a, b) => b.price - a.price);
    }

    if (sort === "name-asc") {
      sortedProducts.sort((a, b) => a.name.localeCompare(b.name));
    }

    if (sort === "name-desc") {
      sortedProducts.sort((a, b) => b.name.localeCompare(a.name));
    }

    return sortedProducts;
  }, [products, sort]);

  const handleClearSearch = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("search");

    setSearchParams(next);
    setSort("");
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
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-xl font-semibold text-primary-text">
                Search Results
              </h1>

              {query && (
                <p className="mt-1 text-sm text-primary-text/60">
                  Showing results for "{query}"
                </p>
              )}
            </div>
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

          {results.length === 0 ? (
            <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-button px-6 py-16 text-center">
              <SearchX className="h-14 w-14 text-primary-text/30" />
              <h2 className="mt-4 text-lg font-semibold text-primary-text">
                No products found
              </h2>
              <p className="mt-1 max-w-sm text-sm text-primary-text/60">
                {query
                  ? `We couldn't find anything for "${query}". Try a different keyword.`
                  : "There are currently no products available."}
              </p>
              {query && (
                <Button
                  variant="bold"
                  className="mt-6 px-8"
                  onClick={handleClearSearch}
                >
                  Clear Search
                </Button>
              )}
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
