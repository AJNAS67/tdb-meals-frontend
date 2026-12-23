const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

/** Formats whole rupees, for example 1200 as "₹1,200". */
export function formatRupees(amount: number): string {
  return rupees.format(amount)
}
