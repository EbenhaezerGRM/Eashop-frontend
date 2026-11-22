import { Link } from "react-router";
import {
  Package,
  Ticket,
  ChevronRight,
  Store,
  // ClipboardList,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  API_ACTION,
  MESSAGE,
  MODAL_TITLE,
  PAGE_ROUTE_PATH,
} from "../../../../config";
// import { formatDate, formatPrice } from "../../../utils/helper";
import { useApi } from "../../../api/useApi";
import { BackLink } from "../../../components/custom";
import { useModal } from "../../../contexts/ModalContext";

const sellerMenus = [
  {
    label: "Manage Products",
    description: "Manage your products and inventory",
    path: PAGE_ROUTE_PATH.SELLER.MANAGE_PRODUCT,
    icon: Package,
  },
  {
    label: "Manage Vouchers",
    description: "Create and manage store vouchers",
    path: PAGE_ROUTE_PATH.SELLER.MANAGE_VOUCHER,
    icon: Ticket,
  },
];

interface SellerProfile {
  sellerId: number;
  userId: number;
  storeName: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

// interface SellerOrderItem {
//   productName: string;
//   quantity: number;
//   unitPrice: number;
//   lineSubtotal: number;
// }

// interface SellerOrder {
//   id: number;
//   customerName: string;
//   status: string;
//   totalPayable: number;
//   createdAt: string;
//   items: SellerOrderItem[];
// }

function SellerDashboard() {
  const { request } = useApi();
  const { handleOpenModalAlert } = useModal();

  // const [orders, setOrders] = useState<SellerOrder[]>([]);
  // const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [sellerProfile, setSellerProfile] = useState<SellerProfile | null>(
    null,
  );

  // Get seller profile me
  const retrieveSellerProfile = useCallback(async () => {
    setIsLoadingProfile(true);

    try {
      const response = await request({
        method: "GET",
        endpoint: API_ACTION.SELLER.PROFILE_ME,
        showModal: false,
      });

      if (response?.success) {
        setSellerProfile(response.data);
      } else {
        handleOpenModalAlert({
          title: MODAL_TITLE.FAILED,
          message: MESSAGE.RETREVE_DATA_FAILED,
        });
      }
    } finally {
      setIsLoadingProfile(false);
    }
  }, [request, handleOpenModalAlert]);

  // Order History API Integration
  // const retrieveOrderHistory = useCallback(async () => {
  //   setIsLoadingOrders(true);

  //   try {
  //     // Temporary empty data until API is integrated
  //     setOrders([]);
  //   } finally {
  //     setIsLoadingOrders(false);
  //   }
  // }, []);

  useEffect(() => {
    retrieveSellerProfile();
    // retrieveOrderHistory();
  }, [
    retrieveSellerProfile,
    // retrieveOrderHistory
  ]);

  // Order Status
  // const getOrderStatus = (status: string) => {
  //   const statusConfig: Record<string, { label: string; className: string }> = {
  //     PENDING: {
  //       label: "Pending",
  //       className: "bg-yellow-100 text-yellow-700",
  //     },
  //     PAID: {
  //       label: "Paid",
  //       className: "bg-green-100 text-green-700",
  //     },
  //     CANCELLED: {
  //       label: "Cancelled",
  //       className: "bg-red-100 text-red-700",
  //     },
  //   };

  //   return (
  //     statusConfig[status] || {
  //       label: status,
  //       className: "bg-gray-100 text-gray-700",
  //     }
  //   );
  // };

  // const renderOrderHistory = () => {
  //   if (isLoadingOrders) {
  //     return (
  //       <div className="py-12 text-center text-sm text-primary-text/60">
  //         Loading orders...
  //       </div>
  //     );
  //   }

  //   if (orders.length === 0) {
  //     return (
  //       <div className="flex flex-col items-center justify-center py-12 text-center">
  //         <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent">
  //           <ClipboardList className="h-6 w-6 text-primary-text/60" />
  //         </div>
  //         <p className="mt-4 font-medium text-primary-text">No orders yet</p>
  //         <p className="mt-1 text-sm text-primary-text/60">
  //           Orders from your customers will appear here.
  //         </p>
  //       </div>
  //     );
  //   }

  //   return (
  //     <div className="divide-y divide-button/40">
  //       {orders.map((order) => {
  //         const status = getOrderStatus(order.status);

  //         return (
  //           <div key={order.id} className="py-5 first:pt-0 last:pb-0">
  //             <div className="flex flex-wrap items-start justify-between gap-3">
  //               <div>
  //                 <p className="text-sm font-semibold text-primary-text">
  //                   Order #{order.id}
  //                 </p>
  //                 <p className="mt-1 text-xs text-primary-text/60">
  //                   {formatDate(order.createdAt)}
  //                 </p>
  //                 <p className="mt-1 text-sm text-primary-text">
  //                   Customer: {order.customerName}
  //                 </p>
  //               </div>

  //               <span
  //                 className={`rounded-full px-3 py-1 text-xs font-medium ${status.className}`}
  //               >
  //                 {status.label}
  //               </span>
  //             </div>

  //             <div className="mt-4 space-y-2">
  //               {order.items.map((item, index) => (
  //                 <div
  //                   key={`${order.id}-${index}`}
  //                   className="flex justify-between gap-4 text-sm"
  //                 >
  //                   <div className="min-w-0">
  //                     <p className="text-primary-text">{item.productName}</p>
  //                     <p className="text-xs text-primary-text/60">
  //                       {item.quantity} × {formatPrice(item.unitPrice)}
  //                     </p>
  //                   </div>
  //                   <p className="shrink-0 font-medium text-primary-text">
  //                     {formatPrice(item.lineSubtotal)}
  //                   </p>
  //                 </div>
  //               ))}
  //             </div>

  //             <div className="mt-4 flex items-center justify-between border-t border-button/40 pt-3">
  //               <span className="text-sm text-primary-text/60">
  //                 Order Total
  //               </span>
  //               <span className="font-semibold text-primary-text">
  //                 {formatPrice(order.totalPayable)}
  //               </span>
  //             </div>
  //           </div>
  //         );
  //       })}
  //     </div>
  //   );
  // };

  return (
    <div className="mx-auto w-[calc(100%-32px)] max-w-4xl py-10">
      <BackLink to={PAGE_ROUTE_PATH.PROFILE.PROFILE} label="Back to Profile" />

      <div className="mt-2 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-primary-text">
          <Store className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm text-primary-text/60">Seller Dashboard</p>
          <h1 className="text-xl font-bold text-primary-text">
            {isLoadingProfile
              ? "Loading store..."
              : sellerProfile?.storeName || "My Store"}
          </h1>
          {sellerProfile?.description && (
            <p className="mt-1 text-sm text-primary-text/60">
              {sellerProfile.description}
            </p>
          )}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {sellerMenus.map((menu) => {
          const Icon = menu.icon;
          return (
            <Link
              key={menu.path}
              to={menu.path}
              className="group flex items-center gap-4 rounded-2xl border border-button/60 bg-background p-4 transition-colors hover:bg-button-hover/60"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary-text">
                <Icon className="h-5 w-5" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm font-semibold text-primary-text">
                  {menu.label}
                </span>
                <span className="mt-1 text-xs text-primary-text/60">
                  {menu.description}
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-primary-text/40 transition-transform group-hover:translate-x-0.5" />
            </Link>
          );
        })}
      </div>

      {/* <section className="mt-10 rounded-2xl border border-button/60 bg-background p-5 sm:p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-primary-text">
              Order History
            </h2>
            <p className="mt-1 text-sm text-primary-text/60">
              Orders received from your customers
            </p>
          </div>
          <button
            type="button"
            onClick={retrieveOrderHistory}
            disabled={isLoadingOrders}
            className="text-sm font-medium text-primary-text/70 transition-colors hover:text-primary-text disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {renderOrderHistory()}
      </section> */}
    </div>
  );
}

export default SellerDashboard;
