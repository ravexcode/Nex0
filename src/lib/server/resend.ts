import { Resend } from "resend";

function createResend() {
  const key = process.env.RESEND_API_KEY;

  if (!key) {
    return {
      emails: {
        async send() {
          return { data: { id: "local" }, error: null };
        },
      },
    };
  }

  return new Resend(key);
}

export const resend = createResend();
