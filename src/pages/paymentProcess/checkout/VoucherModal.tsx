import { TicketPercent } from "lucide-react";
import { Button, CheckButton, Modal } from "../../../components/custom";
import { formatPrice } from "../../../utils/helper";
import { MESSAGE } from "../../../../config";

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

interface VoucherStoreGroup {
  sellerId: number;
  storeName: string;
}

interface PromoValidation {
  promoId: number;
  source: "SELLER" | "PLATFORM";
  voucherType: "DISCOUNT" | "FREE_SHIPPING";
  canSelect: boolean;
  reasonCode: string | null;
  reason: string | null;
  discountAmount: number;
}

interface VoucherModalProps {
  open: boolean;
  vouchers: Voucher[];
  storeGroups: VoucherStoreGroup[];
  selectedVoucherIds: number[];
  validation: PromoValidation[];
  selectionValid: boolean;
  selectionError: {
    promoId: number;
    reasonCode: string;
    reason: string;
  } | null;
  loading: boolean;
  validationLoading: boolean;
  error: string;
  onClose: () => void;
  onToggle: (voucherId: number) => void;
  onApply: () => void;
}

function VoucherModal({
  open,
  vouchers,
  storeGroups,
  selectedVoucherIds,
  validation,
  selectionValid,
  selectionError,
  loading,
  validationLoading,
  error,
  onClose,
  onToggle,
  onApply,
}: VoucherModalProps) {
  const getVoucherDescription = (voucher: Voucher) => {
    if (voucher.voucherType === "FREE_SHIPPING") {
      return "Free shipping voucher";
    }

    if (voucher.discountType === "PERCENTAGE") {
      return `${voucher.discountValue}% discount${
        voucher.maximumDiscount
          ? ` (Max. ${formatPrice(voucher.maximumDiscount)})`
          : ""
      }`;
    }

    return `${formatPrice(voucher.discountValue)} discount`;
  };

  const getVoucherDetail = (voucher: Voucher) => {
    const details = [];

    if (voucher.minimumPurchase > 0) {
      details.push(`Minimum purchase ${formatPrice(voucher.minimumPurchase)}`);
    }

    details.push(`Stock: ${voucher.stock}`);

    details.push(
      voucher.isStackable
        ? MESSAGE.VOUCHER_STACKABLE
        : MESSAGE.VOUCHER_UNSTACKABLE,
    );

    return details.join(" • ");
  };

  const renderVoucher = (voucher: Voucher) => {
    const isSelected = selectedVoucherIds.includes(voucher.id);

    const voucherValidation = validation.find(
      (item) => item.promoId === voucher.id,
    );

    const isUnavailable = !isSelected && voucherValidation?.canSelect === false;

    return (
      <li
        key={voucher.id}
        className={`rounded-xl border p-4 transition-colors ${
          isSelected ? "border-primary-text bg-accent/40" : "border-button/60"
        } ${isUnavailable ? "opacity-50" : ""}`}
      >
        <CheckButton
          id={`voucher-${voucher.id}`}
          label={voucher.name}
          checked={isSelected}
          disabled={isUnavailable || (!voucherValidation && validationLoading)}
          onChange={() => onToggle(voucher.id)}
        />

        <div className="mt-1 pl-8">
          <p className="text-sm font-semibold text-primary-text">
            {getVoucherDescription(voucher)}
          </p>

          <p className="mt-1 text-xs leading-relaxed text-primary-text/60">
            {getVoucherDetail(voucher)}
          </p>

          {voucherValidation && (
            <p className="mt-1 text-xs text-primary-text/60">
              Potential discount:{" "}
              <span className="font-medium text-primary-text">
                {formatPrice(voucherValidation.discountAmount)}
              </span>
            </p>
          )}

          {!isSelected && voucherValidation?.canSelect === false && (
            <p className="mt-1 text-xs text-red-500">
              {voucherValidation.reason || "Voucher tidak dapat digunakan"}
            </p>
          )}

          {voucher.voucherType === "FREE_SHIPPING" &&
            voucher.shippingDiscountTiers && (
              <div className="mt-2 rounded-lg bg-background p-2">
                <p className="text-xs font-medium text-primary-text">
                  Free shipping terms:
                </p>

                {voucher.shippingDiscountTiers.map((tier, index) => (
                  <p key={index} className="mt-1 text-xs text-primary-text/60">
                    Min. subtotal {formatPrice(tier.minimumSubtotal)} — max.
                    shipping discount{" "}
                    {formatPrice(tier.maximumShippingDiscount)}
                  </p>
                ))}
              </div>
            )}
        </div>
      </li>
    );
  };

  const platformVouchers = vouchers.filter(
    (voucher) => voucher.source === "PLATFORM",
  );

  const sellerVouchers = vouchers.filter(
    (voucher) => voucher.source === "SELLER",
  );

  return (
    <Modal open={open} title="Select voucher" onClose={onClose}>
      <div className="max-h-[60vh] overflow-y-auto pr-1">
        {loading ? (
          <div className="py-8 text-center">
            <p className="text-sm text-primary-text/60">Loading voucher...</p>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-300 p-4 text-center">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        ) : vouchers.length > 0 ? (
          <div className="flex flex-col gap-6">
            <section>
              <h3 className="mb-3 text-sm font-semibold text-primary-text">
                Platform Voucher
              </h3>

              {platformVouchers.length > 0 ? (
                <ul className="flex flex-col gap-3">
                  {platformVouchers.map(renderVoucher)}
                </ul>
              ) : (
                <p className="rounded-xl border border-dashed border-button p-4 text-center text-xs text-primary-text/50">
                  No platform vouchers.
                </p>
              )}
            </section>

            {storeGroups.map((store) => {
              const storeVouchers = sellerVouchers.filter(
                (voucher) => voucher.sellerId === store.sellerId,
              );

              if (storeVouchers.length === 0) {
                return null;
              }

              return (
                <section key={store.sellerId}>
                  <h3 className="mb-3 text-sm font-semibold text-primary-text">
                    Voucher {store.storeName}
                  </h3>

                  <ul className="flex flex-col gap-3">
                    {storeVouchers.map(renderVoucher)}
                  </ul>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-button p-6 text-center">
            <TicketPercent size={28} className="mx-auto text-primary-text/30" />

            <p className="mt-2 text-sm font-medium text-primary-text">
              No vouchers yet
            </p>

            <p className="mt-1 text-xs text-primary-text/50">
              No vouchers available.
            </p>
          </div>
        )}

        {!loading && !error && selectionError && (
          <div className="mt-4 rounded-xl border border-red-300 bg-red-50 p-3">
            <p className="text-sm font-medium text-red-600">
              Vouchers cannot be combined
            </p>

            <p className="mt-1 text-xs text-red-600">{selectionError.reason}</p>
          </div>
        )}

        {validationLoading && !loading && (
          <p className="mt-3 text-center text-xs text-primary-text/50">
            Validating vouchers...
          </p>
        )}
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
        <Button variant="outline" fullWidth onClick={onClose}>
          Cancel
        </Button>

        <Button
          variant="bold"
          fullWidth
          disabled={loading || !!error || validationLoading || !selectionValid}
          onClick={onApply}
        >
          Apply voucher
        </Button>
      </div>
    </Modal>
  );
}

export default VoucherModal;
