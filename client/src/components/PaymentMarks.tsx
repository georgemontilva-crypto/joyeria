import visa from "payment-icons/min/flat/visa.svg";
import mastercard from "payment-icons/min/flat/mastercard.svg";
import amex from "payment-icons/min/flat/amex.svg";
import discover from "payment-icons/min/flat/discover.svg";

const MARKS = [
  ["Visa", visa],
  ["Mastercard", mastercard],
  ["American Express", amex],
  ["Discover", discover],
] as const;

/** The card brands accepted at checkout, shown in the footer and on the checkout page. */
export function PaymentMarks({ label }: { label: string }) {
  return (
    <ul className="marks" aria-label={label}>
      {MARKS.map(([name, src]) => (
        <li key={name}>
          <img src={src} alt={name} width={48} height={30} loading="lazy" />
        </li>
      ))}
    </ul>
  );
}
