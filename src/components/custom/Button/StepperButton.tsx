import { Minus, Plus } from "lucide-react";

interface StepperButtonProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
}

function StepperButton({
  value,
  min = 1,
  max = 99,
  onChange,
}: StepperButtonProps) {
  const handleDecrease = () => {
    if (value > min) {
      onChange(value - 1);
    }
  };

  const handleIncrease = () => {
    if (value < max) {
      onChange(value + 1);
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = Number(event.target.value);

    if (Number.isNaN(nextValue)) {
      return;
    }

    if (nextValue < min) {
      onChange(min);
      return;
    }

    if (nextValue > max) {
      onChange(max);
      return;
    }

    onChange(nextValue);
  };

  return (
    <div className="flex h-10 items-center overflow-hidden rounded-lg border border-button">
      <button
        type="button"
        onClick={handleDecrease}
        disabled={value <= min}
        className="flex h-full w-10 items-center justify-center text-primary-text transition-colors hover:bg-button-hover disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Decrease quantity"
      >
        <Minus size={16} />
      </button>

      <input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={handleInputChange}
        className="h-full w-12 border-x border-button bg-background text-center text-sm font-medium text-primary-text outline-none"
        aria-label="Quantity"
      />

      <button
        type="button"
        onClick={handleIncrease}
        disabled={value >= max}
        className="flex h-full w-10 items-center justify-center text-primary-text transition-colors hover:bg-button-hover disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Increase quantity"
      >
        <Plus size={16} />
      </button>
    </div>
  );
}

export default StepperButton;
