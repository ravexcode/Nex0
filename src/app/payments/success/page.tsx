import type { Metadata } from "next";

import PageLayout from "@/components/layouts/page";
import PaymentResult from "@/components/checkout/payment-result";

export const metadata: Metadata = {
  title: "Payment status",
  robots: { index: false, follow: false },
};

export default async function SuccessPayment({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { session_id } = await searchParams;

  return (
    <PageLayout>
      <main className="flex h-full w-full flex-col items-center justify-center px-4 py-20">
        <PaymentResult sessionId={typeof session_id === "string" && session_id ? session_id : null} />
      </main>
    </PageLayout>
  );
}
