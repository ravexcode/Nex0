//Lib imports
import { stripe } from "@/lib/server/stripe";
import supabase from "@/lib/server/db";
import { resend } from "@/lib/server/resend";
import { PaymentTemplate } from "@/lib/server/email-templates";

//Next imports
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

//Handlers imports
import * as Handler from "@/app/api/handlers";

//DotEnv constants
const stripewh : string | undefined = process.env.WH_STRIPE;

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const stripeSignature : string | null = (await headers()).get("stripe-signature");

    //Verifies if the data inserted is OK
    if(!body || !stripeSignature) return Handler.badRequestErrorHandler();

    //Verifies if the stripe webhook key is declared
    if(!stripewh) throw new Error("Stripe webhook is not declared");

    //Hears the event
    const event = stripe.webhooks.constructEvent(
      body,
      stripeSignature,
      stripewh
    );

    //Looks at the event type
    switch(event.type) {
      case "checkout.session.completed": { //Payment success
        const checkout = event.data.object;
        const meta = checkout.metadata ?? {};
        const paidAt = new Date();

        //Team invoice: the lead paid, and each member gets their own plan for 30 days
        let rows: Array<Record<string, unknown>>;
        if(meta.kind === "team") {
          const items = await stripe.checkout.sessions.listLineItems(checkout.id, {
            limit: 100,
            expand: ["data.price.product"],
          });

          rows = items.data.flatMap((item) => {
            const product = item.price?.product;
            const productMeta = product && typeof product === "object" && !("deleted" in product && product.deleted)
              ? (product as { metadata?: Record<string, string> }).metadata ?? {}
              : {};
            if(!productMeta.user_id || !productMeta.plan) return [];
            return [{
              user_id: productMeta.user_id,
              payment_type: "team",
              payment: String(item.amount_total),
              plan: productMeta.plan,
              paid_at: paidAt,
              paid_by: meta.user_id,
              team_id: meta.team_id,
            }];
          });
        } else {
          rows = [{
            user_id: meta.user_id,
            payment_type: "subscription",
            payment: meta.payment,
            plan: meta.plan,
            paid_at: paidAt,
          }];
        }

        if(rows.length === 0) throw new Error(`Checkout ${checkout.id} has no plan to record`);

        //Saves the payments in the BD
        const { error: savePaymentError } = await supabase
        .from("payments")
        .insert(rows);

        //Detects the error
        if(savePaymentError) return Handler.supabaseErrorHandler(savePaymentError);

        const { error: resendError } = await resend
        .emails
        .send({
          from: 'Ravexzero <noreply@ravexcode.com>',
          to: meta.email ?? "",
          subject: "Request recivied",
          react: PaymentTemplate({
            amount: Number(meta.payment ?? 0),
            recipt_link: checkout.invoice?.toString() ?? "",
            orderId: checkout.id
          })
        });

        if(resendError){
          return Handler.resendErrorHandler(resendError)
        };

        break;
      }

      default:
        return NextResponse.json({
          message: "Method not supported"
        }, {
          status: 403
        });
    }

    return NextResponse.json({ message: "Success" });
  } catch(e: unknown) {
    return Handler.serverErrorHandler(e);
  }
}