//Next imports
import { type NextRequest, NextResponse } from "next/server";

//Lib imports
import { getAuthUser } from "@/lib/server/billing-team";
import { checkoutModeOf, createCheckout } from "@/lib/server/checkout";

//Handlers imports
import * as Handler from "@/app/api/handlers";

//Plans
import { isPaidPlan, PLANS } from "@/utils/plans";

const PLAN_IMAGE = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTDl2gg4N0WhybinSClgsZD6KePMVZ0B39thQ&s";

export async function POST(req: NextRequest) {
  try {
    //Get the payment data
    const body = await req.json();
    const plan = body?.plan;

    //If isn't sent we return an error
    if(!plan) return Handler.badRequestErrorHandler();

    //401 lets the browser refresh an expired session and retry
    const user = await getAuthUser();
    if(!user) return Handler.unauthorizedErrorHandler("Sign in to buy a plan");

    //Only paid plans can be bought; prices come from the shared catalog
    if(!isPaidPlan(plan)) {
      return NextResponse.json({
        message: "Invalid plan type",
        error: "Bad request"
      }, {
        status: 403
      });
    }

    const mode = checkoutModeOf(body);
    const price = PLANS[plan].price * 100; //Dollar cents
    const name = `Ravexzero ${PLANS[plan].name} plan`;

    return await createCheckout(mode, {
      invoice_creation: {
        enabled: true,
      },
      //The hosted page asks for the email itself; ours sends the account's
      ...(mode === "embedded" && user.email ? { customer_email: user.email } : {}),
      line_items: [
        {
          price_data: {
            currency: "usd",
            unit_amount: price,
            product_data: {
              name,
              images: [PLAN_IMAGE],
            },
          },
          quantity: 1,
        }
      ],
      //Read back by the webhook
      metadata: {
        email: user.email ?? "",
        user_id: user.id,
        payment: price.toString(),
        plan
      }
    }, {
      title: name,
      lines: [{ name, plan, amount: price }],
      subtotal: price,
      discount: 0,
      total: price,
    });
  } catch(e: unknown) {
    return Handler.serverErrorHandler(e);
  }
}
