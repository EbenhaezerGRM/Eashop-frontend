import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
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
} from "../../../config";
import { useApi } from "../../api/useApi";
import {
  CategoryPills,
  ProductCard,
  type Product,
} from "../../components/custom";
import { promoImage, heroImage } from "../../assets";
import { useLocation, useNavigate } from "react-router";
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

function Home() {
  const heroRef = useRef<HTMLDivElement>(null);
  const [showQuickFilter, setShowQuickFilter] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);

  const navigate = useNavigate();
  const location = useLocation();

  const { request } = useApi();
  const { handleOpenModalAlert } = useModal();
  const { isAuthenticated } = useAuth();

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
  }, [request]);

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

  const handleAddToCart = async (product: Product) => {
    if (!isAuthenticated) {
      navigate(PAGE_ROUTE_PATH.AUTHENTICATION.LOGIN, {
        state: {
          from: location,
        },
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
      // showModal: false,
    });

    if (response.success) {
      handleOpenModalAlert({
        title: MODAL_TITLE.SUCCESS,
        message: response.message,
      });
    } else {
      handleOpenModalAlert({
        title: MODAL_TITLE.FAILED,
        message: response.message,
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
          <CategoryPills items={CATEGORY} />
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
            <CategoryPills items={CATEGORY} />
          </div>
        </section>

        <section className="mx-auto mt-8 w-[calc(100%-32px)] max-w-7xl">
          <Link
            to="/products?promo=zepetto"
            className="group block overflow-hidden rounded-2xl border border-button/60 shadow-sm transition-shadow duration-300 hover:shadow-lg"
          >
            <img
              src={heroImage}
              alt="Eashop"
              className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] sm:h-64 md:h-80"
            />
          </Link>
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

        <section className="mx-auto mt-14 w-[calc(100%-32px)] max-w-7xl pb-16">
          <SectionHeader
            eyebrow="Featured"
            title="We have everything you need..."
            subtitle="Handpicked picks across fashion, beauty, and home."
            actionLabel="View all"
            actionTo="/product"
          />
          {products.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  showAddToCart
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-button/60 bg-background px-4 py-10 text-center">
              <p className="text-sm text-primary-text/60">
                No products available at the moment.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Home;
