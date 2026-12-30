import Link from "next/link";
import { LockIcon } from "lucide-react";

export default function PaymentNotice() {
  return (
    <div className="flex items-start gap-2.5 text-sm leading-6 text-text-secondary">
      <LockIcon size={15} className="mt-1 shrink-0 text-text-tertiary" aria-hidden />
      <p>
        <strong className="font-medium text-text">Ravexzero never stores your card or bank details.</strong>{" "}
        They go straight to Stripe, which processes the payment. We only keep the plan, amount and date.{" "}
        <Link href="/legal/privacy-policy#data-we-store" target="_blank" className="text-text underline underline-offset-4">
          Privacy policy
        </Link>
      </p>
    </div>
  );
}
