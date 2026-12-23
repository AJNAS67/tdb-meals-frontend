import { Button } from './Button'

interface QuantityStepperProps {
  /** What is being counted, for example "Dinner". Used in the button names. */
  itemName: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}

export function QuantityStepper({ itemName, value, min, max, onChange }: QuantityStepperProps) {
  // aria-disabled, not disabled: a disabled button would drop keyboard focus at the limit.
  function step(change: number) {
    const next = value + change
    if (next >= min && next <= max) onChange(next)
  }

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="secondary"
        className="w-11 aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
        aria-label={`Decrease ${itemName}`}
        aria-disabled={value <= min}
        onClick={() => step(-1)}
      >
        −
      </Button>
      <span role="status" className="min-w-10 text-center font-semibold">
        <span className="sr-only">{itemName} quantity </span>
        {value}
      </span>
      <Button
        variant="secondary"
        className="w-11 aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
        aria-label={`Increase ${itemName}`}
        aria-disabled={value >= max}
        onClick={() => step(1)}
      >
        +
      </Button>
    </div>
  )
}
