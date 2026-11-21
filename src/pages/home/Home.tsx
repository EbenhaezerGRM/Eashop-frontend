import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import {
  ArrowRight,
  PackageOpen,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import {
  CATEGORY,
  API_ACTION,
  PAGE_ROUTE_PATH,
  MESSAGE,
  MODAL_TITLE,
  DEFAULT_VALUE,
} from "../../../config";
import { useApi } from "../../api/useApi";
import {
  CategoryPills,
  ProductCard,
  type Product,
} from "../../components/custom";
import { promoImage, heroImage } from "../../assets";
import { useAuth } from "../../contexts/AuthContext";
import { useModal } from "../../hooks/useModal";

const benefits = [
  {
    icon: Truck,
    title: "Fast Delivery",
    description: "Sent straight to your door",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payment",
    description: "Safe and trusted checkout",
  },
  {
    icon: Sparkles,
    title: "Curated Quality",
    description: "Picked from trusted shops",
  },
  {
    icon: RotateCcw,
    title: "Easy Returns",
    description: "Help when you need it",
  },
];

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  actionTo?: string;
}

function SectionHeader({
  eyebrow,
  title,
  subtitle,
  actionLabel,
  actionTo,
}: SectionHeaderProps) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary-text/50">
          {eyebrow}
        </p>
        <h2 className="mt-1 text-2xl font-bold text-primary-text">{title}</h2>
        {subtitle && (
          <p className="mt-1 text-sm text-primary-text/60">{subtitle}</p>
        )}
      </div>

      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="group flex shrink-0 items-center gap-1 text-sm font-medium text-primary-text"
        >
          <span className="group-hover:underline">{actionLabel}</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

const getCategorySectionId = (category: string) =>
  `category-section-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

function Home() {
  const { user, isAuthenticated } = useAuth();
  const { request } = useApi();
  const navigate = useNavigate();
  const location = useLocation();
  const { handleOpenModalAlert } = useModal();

  const heroRef = useRef<HTMLDivElement>(null);
  const [showQuickFilter, setShowQuickFilter] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [products, setProducts] = useState<Product[]>([]);

  const isOwnProduct = useCallback(
    (product: Product) =>
      Boolean(
        user?.sellerId &&
        product.sellerId !== null &&
        product.sellerId !== undefined &&
        product.sellerId === user.sellerId,
      ),
    [user?.sellerId],
  );

  const retrieveProductList = useCallback(async () => {
    const response = await request({
      method: "GET",
      endpoint: API_ACTION.PRODUCT.GET_PRODUCT_LIST,
      payload: {},
      showModal: false,
    });

    if (response) {
      setProducts(response.data || []);
    } else {
      handleOpenModalAlert({
        title: MODAL_TITLE.FAILED,
        message: MESSAGE.RETREVE_DATA_FAILED,
      });
    }
  }, [request, handleOpenModalAlert]);

  useEffect(() => {
    retrieveProductList();
  }, [retrieveProductList]);

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowQuickFilter(!entry.isIntersecting);
      },
      {
        rootMargin: "-64px 0px 0px 0px",
      },
    );

    observer.observe(heroEl);

    return () => observer.disconnect();
  }, []);

  const groupedProducts = useMemo(() => {
    return CATEGORY.map((category) => {
      const items = products
        .filter(
          (product) =>
            product.category?.trim().toLowerCase() ===
            category.trim().toLowerCase(),
        )
        .slice(0, DEFAULT_VALUE.HOME.MAX_ITEMS_PER_CATEGORY);

      return {
        category,
        items,
      };
    });
  }, [products]);

  const handleSelectCategory = (category: string) => {
    const matchedCategory = CATEGORY.find(
      (item) => item.toLowerCase() === category.trim().toLowerCase(),
    );
    if (!matchedCategory) return;

    setActiveCategory(matchedCategory);

    const sectionEl = document.getElementById(
      getCategorySectionId(matchedCategory),
    );
    if (!sectionEl) return;

    const headerOffset = 140;
    const elementPosition = sectionEl.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.scrollY - headerOffset;

    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth",
    });
  };

  const handleAddToCart = async (product: Product) => {
    if (!isAuthenticated) {
      navigate(PAGE_ROUTE_PATH.AUTHENTICATION.LOGIN, {
        state: {
          from: location,
        },
      });

      return;
    }

    if (isOwnProduct(product)) {
      handleOpenModalAlert({
        title: MODAL_TITLE.FAILED,
        message: MESSAGE.ADD_OWN_PRODUCT_FAILED,
      });

      return;
    }

    const response = await request({
      method: "POST",
      endpoint: API_ACTION.CART.ADD_ITEM,
      payload: {
        productId: product.id,
        quantity: 1,
      },
      showModal: false,
    });

    if (response?.success) {
      handleOpenModalAlert({
        title: MODAL_TITLE.SUCCESS,
        message: response.message,
      });
    } else {
      handleOpenModalAlert({
        title: MODAL_TITLE.FAILED,
        message: response?.message || MESSAGE.DEFAULT_ERROR,
      });
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <div
        className={`sticky top-16 z-30 overflow-hidden border-button bg-background/95 backdrop-blur transition-[max-height] duration-300 ease-in-out ${
          showQuickFilter ? "max-h-20 border-b" : "max-h-0 border-b-0"
        }`}
      >
        <div className="mx-auto w-[calc(100%-32px)] max-w-7xl py-3">
          <CategoryPills
            items={CATEGORY}
            activeItem={activeCategory}
            onSelect={handleSelectCategory}
          />
        </div>
      </div>

      <main className="flex-1">
        <section ref={heroRef} className="relative overflow-hidden">
          <div
            className="h-[280px] w-full bg-fixed bg-cover bg-center sm:h-[380px] md:h-[440px]"
            style={{
              backgroundImage: `url(${promoImage})`,
            }}
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background to-transparent" />
          <div className="relative z-10 mx-auto -mt-8 w-[calc(100%-32px)] max-w-7xl">
            <CategoryPills
              items={CATEGORY}
              activeItem={activeCategory}
              onSelect={handleSelectCategory}
            />
          </div>
        </section>

        <section className="mx-auto mt-8 w-[calc(100%-32px)] max-w-7xl">
          <div className="group block overflow-hidden rounded-2xl border border-button/60 shadow-sm transition-shadow duration-300 hover:shadow-lg">
            <img
              src={heroImage}
              alt="Eashop"
              className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] sm:h-64 md:h-80"
            />
          </div>
        </section>

        <section className="mx-auto mt-10 w-[calc(100%-32px)] max-w-7xl">
          <div className="grid grid-cols-2 gap-4 rounded-2xl bg-accent p-5 lg:grid-cols-4">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div key={benefit.title} className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-background text-primary-text shadow-sm">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-primary-text">
                      {benefit.title}
                    </p>
                    <p className="text-xs text-primary-text/60">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mx-auto mt-14 w-[calc(100%-32px)] max-w-7xl pb-20">
          <SectionHeader
            eyebrow="Featured"
            title="We have everything you need..."
            subtitle="Handpicked picks across fashion, beauty, and home."
            actionLabel="View all"
            actionTo="/product"
          />

          <div className="mt-8">
            {groupedProducts.map(({ category, items }, index) => {
              const isHighlighted = activeCategory === category;

              return (
                <div key={category}>
                  {index > 0 && (
                    <div className="my-12 flex items-center gap-4">
                      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-button to-button/60" />
                      <span className="rounded-full border border-button/70 bg-accent/60 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-primary-text/60">
                        {category}
                      </span>
                      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-button to-button/60" />
                    </div>
                  )}

                  <div
                    id={getCategorySectionId(category)}
                    className={`scroll-mt-36 rounded-2xl transition-all duration-300 ${
                      isHighlighted
                        ? "bg-accent/30 p-5 ring-1 ring-button/80 sm:p-6"
                        : ""
                    }`}
                  >
                    <h3 className="text-lg font-bold text-primary-text">
                      {category}
                    </h3>

                    {items.length > 0 ? (
                      <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {items.map((product) => (
                          <ProductCard
                            key={product.id}
                            product={product}
                            showAddToCart
                            isOwnProduct={isOwnProduct(product)}
                            onAddToCart={handleAddToCart}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-button/80 bg-accent/20 px-4 py-10 text-center">
                        <PackageOpen className="h-8 w-8 text-primary-text/30" />
                        <p className="mt-2 text-sm text-primary-text/60">
                          No products available in {category} yet.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Home;
