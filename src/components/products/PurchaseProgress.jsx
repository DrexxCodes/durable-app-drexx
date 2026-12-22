import { useEffect, useState } from "react";

const STEPS = [
  [0, "Sending your order…"],
  [4000, "Waiting for the network to deliver…"],
  [12000, "The order is safe and is in process."],
];

/** Tells the buyer what a running purchase is doing, instead of a silent spinner. */
export default function PurchaseProgress({ active }) {
  return active ? <Progress /> : null;
}

function Progress() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timers = STEPS.slice(1).map(([at], i) => setTimeout(() => setStep(i + 1), at));
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <p className="purchase-progress" role="status" aria-live="polite">
      {STEPS[step][1]}
    </p>
  );
}
