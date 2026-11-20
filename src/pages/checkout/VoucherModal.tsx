import { TicketPercent } from "lucide-react";
import { Button, CheckButton, Modal } from "../../components/custom";
import { formatPrice } from "../../utils/formatPrice";

export interface Voucher {
  id: number;
  name: string;
  source: "SELLER" | "PLATFORM";
  sellerId: number | null;
  voucherType: "DISCOUNT" | "FREE_SHIPPING";
  stock: number;
  discountType: "FIXED" | "PERCENTAGE";
  discountValue: number;
  minimumPurchase: number;
  maximumDiscount: number | null;
  shippingDiscountTiers:
    | {
        minimumSubtotal: number;
        maximumShippingDiscount: number;
      }[]
    | null;
  isStackable: boolean;
  startsAt: string;
  endsAt: string;
}

interface VoucherModalProps {
  open: boolean;
  title: string;
  storeName?: string;
  subtotal: number;
  vouchers: Voucher[];
  selectedVoucherIds: number[];
  loading?: boolean;
  error?: string;
  onClose: () => void;
  onToggle: (voucherId: number) => void;
  onApply: () => void;
}

function VoucherModal({
  open,
  title,
  storeName,
  subtotal,
  vouchers,
  selectedVoucherIds,
  loading = false,
  error = "",
  onClose,
  onToggle,
  onApply,
}: VoucherModalProps) {
  const getVoucherDescription = (voucher: Voucher) => {
    if (voucher.voucherType === "FREE_SHIPPING") {
      return "Voucher gratis ongkir";
    }

    if (voucher.discountType === "PERCENTAGE") {
      return `${voucher.discountValue}% discount${
        voucher.maximumDiscount
          ? ` (maks. ${formatPrice(voucher.maximumDiscount)})`
          : ""
      }`;
    }

    return `${formatPrice(voucher.discountValue)} discount`;
  };

  const getVoucherDetail = (voucher: Voucher) => {
    const details = [];

    if (voucher.minimumPurchase > 0) {
      details.push(`Minimum pembelian ${formatPrice(voucher.minimumPurchase)}`);
    }

    details.push(`Stok: ${voucher.stock}`);

    details.push(
      voucher.isStackable
        ? "Dapat digabung dengan promo lain"
        : "Tidak dapat digabung dengan promo lain",
    );

    return details.join(" • ");
  };

  return (
    <Modal open={open} title={title} onClose={onClose}>
      <div className="max-h-[60vh] overflow-y-auto pr-1">
        <div className="mb-4 rounded-xl bg-accent/50 p-3">
          <p className="text-sm font-medium text-primary-text">
            {storeName || "Voucher dari Eashop"}
          </p>

          <p className="mt-1 text-xs text-primary-text/60">
            Subtotal: {formatPrice(subtotal)}
          </p>
        </div>

        {loading ? (
          <div className="py-8 text-center">
            <p className="text-sm text-primary-text/60">Memuat voucher...</p>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-300 p-4 text-center">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        ) : vouchers.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {vouchers.map((voucher) => {
              const isSelected = selectedVoucherIds.includes(voucher.id);
              const isEligible = subtotal >= voucher.minimumPurchase;
              const isOutOfStock = voucher.stock <= 0;

              return (
                <li
                  key={voucher.id}
                  className={`rounded-xl border p-4 transition-colors ${
                    isSelected
                      ? "border-primary-text bg-accent/40"
                      : "border-button/60"
                  } ${!isEligible || isOutOfStock ? "opacity-50" : ""}`}
                >
                  <CheckButton
                    id={`voucher-${voucher.id}`}
                    label={voucher.name}
                    checked={isSelected}
                    disabled={!isEligible || isOutOfStock}
                    onChange={() => onToggle(voucher.id)}
                  />

                  <div className="mt-1 pl-8">
                    <p className="text-sm font-semibold text-primary-text">
                      {getVoucherDescription(voucher)}
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-primary-text/60">
                      {getVoucherDetail(voucher)}
                    </p>

                    {!isEligible && (
                      <p className="mt-1 text-xs text-red-500">
                        Minimum pembelian belum terpenuhi
                      </p>
                    )}

                    {isOutOfStock && (
                      <p className="mt-1 text-xs text-red-500">Voucher habis</p>
                    )}

                    {voucher.voucherType === "FREE_SHIPPING" &&
                      voucher.shippingDiscountTiers && (
                        <div className="mt-2 rounded-lg bg-background p-2">
                          <p className="text-xs font-medium text-primary-text">
                            Ketentuan gratis ongkir:
                          </p>

                          {voucher.shippingDiscountTiers.map((tier, index) => (
                            <p
                              key={index}
                              className="mt-1 text-xs text-primary-text/60"
                            >
                              Min. subtotal {formatPrice(tier.minimumSubtotal)}{" "}
                              — maks. diskon ongkir{" "}
                              {formatPrice(tier.maximumShippingDiscount)}
                            </p>
                          ))}
                        </div>
                      )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="rounded-xl border border-dashed border-button p-6 text-center">
            <TicketPercent size={28} className="mx-auto text-primary-text/30" />

            <p className="mt-2 text-sm font-medium text-primary-text">
              Belum ada voucher
            </p>

            <p className="mt-1 text-xs text-primary-text/50">
              Tidak ada voucher yang tersedia.
            </p>
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
        <Button variant="outline" fullWidth onClick={onClose}>
          Cancel
        </Button>

        <Button
          variant="bold"
          fullWidth
          disabled={loading || !!error}
          onClick={onApply}
        >
          Apply voucher
        </Button>
      </div>
    </Modal>
  );
}

export default VoucherModal;
