import { Link } from "react-router";
import { PAGE_ROUTE_PATH } from "../../../config";
import { heroImage } from "../../assets";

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
      <Link
        // to={`/products/${product.id}`}
        to={PAGE_ROUTE_PATH.PRODUCT_DETAIL}
        className="relative block"
      >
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
          // to={`/products/${product.id}`}
          to={PAGE_ROUTE_PATH.PRODUCT_DETAIL}
          className="text-sm font-medium text-primary-text hover:underline"
        >
          {product.name}
        </Link>

        <p className="mt-1 text-sm font-semibold text-primary-text">
          {formatPrice(product.price)}
        </p>
      </div>
    </div>
  );
}

function Products() {
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="mx-auto mt-8 w-[calc(100%-32px)] max-w-7xl">
          <img
            src={heroImage}
            alt="Eashop"
            className="h-48 w-full rounded-2xl border border-button/60 object-cover sm:h-64 md:h-80"
          />
        </section>

        <section className="mx-auto mt-12 w-[calc(100%-32px)] max-w-7xl pb-16">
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

export default Products;
