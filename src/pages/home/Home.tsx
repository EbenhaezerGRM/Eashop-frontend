import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Truck,
} from "lucide-react";
import { CATEGORY } from "../../../config";
import { formatPrice } from "../../utils/formatPrice";
import { Button, CategoryPills } from "../../components/custom";
import { promoImage, heroImage } from "../../assets";

const categoryPills = CATEGORY;

interface Product {
  id: string;
  name: string;
  badge: string;
  image: string;
  price: number;
}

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

// Placeholder copy, adjust to match Eashop's real policies.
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

function ProductCard({ product }: { product: Product }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-button/60 bg-background transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <Link
        to={`/products/${product.id}`}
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

      <div className="flex flex-1 flex-col p-4">
        <Link
          to={`/products/${product.id}`}
          className="text-sm font-medium text-primary-text hover:underline"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-3">
          <p className="text-base font-bold text-primary-text">
            {formatPrice(product.price)}
          </p>

          <Button variant="bold" fullWidth className="mt-3 gap-2">
            <ShoppingCart className="h-4 w-4" />
            Add to Cart
          </Button>
        </div>
      </div>
    </div>
  );
}

function Home() {
  const heroRef = useRef<HTMLDivElement>(null);
  const [showQuickFilter, setShowQuickFilter] = useState(false);

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => setShowQuickFilter(!entry.isIntersecting),
      { rootMargin: "-64px 0px 0px 0px" },
    );

    observer.observe(heroEl);

    return () => observer.disconnect();
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <div
        className={`sticky top-16 z-30 overflow-hidden border-button bg-background/95 backdrop-blur transition-[max-height] duration-300 ease-in-out ${
          showQuickFilter ? "max-h-20 border-b" : "max-h-0 border-b-0"
        }`}
      >
        <div className="mx-auto w-[calc(100%-32px)] max-w-7xl py-3">
          <CategoryPills items={categoryPills} />
        </div>
      </div>

      <main className="flex-1">
        {/* Hero */}
        <section ref={heroRef} className="relative overflow-hidden">
          <div
            className="h-[280px] w-full bg-fixed bg-cover bg-center sm:h-[380px] md:h-[440px]"
            style={{ backgroundImage: `url(${promoImage})` }}
          />

          {/* Soft fade so the image blends into the page below */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background to-transparent" />

          <div className="relative z-10 mx-auto -mt-8 w-[calc(100%-32px)] max-w-7xl">
            <CategoryPills items={categoryPills} />
          </div>
        </section>

        {/* Promo banner */}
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

        {/* Benefits */}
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

        {/* Products */}
        <section className="mx-auto mt-14 w-[calc(100%-32px)] max-w-7xl pb-16">
          <SectionHeader
            eyebrow="Featured"
            title="We have everything you need..."
            subtitle="Handpicked picks across fashion, beauty, and home."
            actionLabel="View all"
            actionTo="/product"
          />

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {continueProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Home;
