import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Search, ShoppingCart, User, X } from "lucide-react";
import { PAGE_ROUTE_PATH } from "../../config";
import { logo } from "../assets";
import { InputText } from "../components/custom";

function NavigationBar() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = search.trim();

    if (!query) {
      return;
    }

    navigate(
      `${PAGE_ROUTE_PATH.PRODUCT.SEARCH_PRODUCT}?search=${encodeURIComponent(query)}`,
    );

    setIsMobileSearchOpen(false);
  };

  const handleMobileSearchToggle = () => {
    setIsMobileSearchOpen((prev) => !prev);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-button/60 bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
        <Link
          to={PAGE_ROUTE_PATH.HOME}
          aria-label="Eashop Home"
          className="flex shrink-0 items-center"
        >
          <img src={logo} alt="Eashop" className="h-13 w-auto" />
        </Link>

        <form onSubmit={handleSearchSubmit} className="hidden flex-1 md:block">
          <div className="mx-auto w-full max-w-xl">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-primary-text/40" />

              <InputText
                name="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="h-10 rounded-full border-button bg-accent pl-11 pr-4"
              />
            </div>
          </div>
        </form>

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-label={isMobileSearchOpen ? "Close search" : "Open search"}
            onClick={handleMobileSearchToggle}
            className="
              flex h-10 w-10 items-center justify-center
              rounded-full text-primary-text/70
              transition-colors
              hover:bg-accent
              hover:text-primary-text
              md:hidden
            "
          >
            {isMobileSearchOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Search className="h-6 w-6" />
            )}
          </button>

          <Link
            to={PAGE_ROUTE_PATH.PAYMENT_PROCESS.CART}
            aria-label="Shopping cart"
            className="
              flex h-10 w-10 items-center justify-center
              rounded-full text-primary-text/70
              transition-colors
              hover:bg-accent
              hover:text-primary-text
            "
          >
            <ShoppingCart className="h-6 w-6" />
          </Link>

          <Link
            to={PAGE_ROUTE_PATH.PROFILE.PROFILE}
            aria-label="Profile"
            className="
              flex h-10 w-10 items-center justify-center
              rounded-full text-primary-text/70
              transition-colors
              hover:bg-accent
              hover:text-primary-text
            "
          >
            <User className="h-6 w-6" />
          </Link>
        </div>
      </div>

      {isMobileSearchOpen && (
        <div className="border-t border-button/40 bg-background px-4 py-3 md:hidden">
          <form onSubmit={handleSearchSubmit}>
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-primary-text/40" />

              <InputText
                name="mobileSearch"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                autoFocus
                className="h-10 rounded-full border-button bg-accent pl-11 pr-4"
              />
            </div>
          </form>
        </div>
      )}
    </header>
  );
}

export default NavigationBar;
