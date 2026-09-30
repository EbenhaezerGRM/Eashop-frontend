import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

import { Button, CategoryPills } from "../../components/custom";
import { promoImage, heroImage } from "../../assets";

const categoryPills = [
  "Fashion",
  "Accessories",
  "Healthcare",
  "Electronic",
  "Other",
];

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

function formatPrice(price: number) {
  return `Rp ${price.toLocaleString("id-ID")},00`;
}

function ProductCard({ product }: { product: Product }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-button/60 bg-background">
      <Link to={`/products/${product.id}`} className="relative block">
        <span className="absolute right-2 top-2 rounded-md bg-background/90 px-2 py-0.5 text-[10px] font-medium text-primary-text shadow-sm">
          {product.badge}
        </span>

        <img
          src={product.image}
          alt={product.name}
          className="h-40 w-full object-cover sm:h-48"
        />
      </Link>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <Link
          to={`/products/${product.id}`}
          className="text-sm font-medium text-primary-text hover:underline"
        >
          {product.name}
        </Link>

        <p className="mt-1 text-sm font-semibold text-primary-text">
          {formatPrice(product.price)}
        </p>

        <Button variant="bold" className="mt-4">
          Add to Cart
        </Button>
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
        <section ref={heroRef} className="relative overflow-hidden">
          <div
            className="h-[280px] w-full bg-fixed bg-cover bg-center sm:h-[380px] md:h-[440px]"
            style={{ backgroundImage: `url(${promoImage})` }}
          />

          <div className="relative z-10 mx-auto -mt-8 w-[calc(100%-32px)] max-w-7xl">
            <CategoryPills items={categoryPills} />
          </div>
        </section>

        <section className="mx-auto mt-8 w-[calc(100%-32px)] max-w-7xl">
          <Link to="/products?promo=zepetto" className="block">
            <img
              src={heroImage}
              alt="Eashop"
              className="h-48 w-full rounded-2xl border border-button/60 object-cover sm:h-64 md:h-80"
            />
          </Link>
        </section>

        <section className="mx-auto mt-12 w-[calc(100%-32px)] max-w-7xl pb-16">
          <h2 className="text-lg font-semibold text-primary-text">
            We have everything you need...
          </h2>
          <p className="mt-1 text-sm text-primary-text/60">
            Handpicked picks across fashion, beauty, and home.
          </p>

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
