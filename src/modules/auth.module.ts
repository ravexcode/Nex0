import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

import {
  signInService,
  signUpService,
  verifySessionService,
} from "@/services/auth.service";

type SignInCredentials = {
  email: string;
  password: string;
};

type SignUpCredentials = {
  email: string;
  name: string;
  password: string;
};

export function signInModule(
  e: React.SubmitEvent<HTMLFormElement>,
  credentials: SignInCredentials,
  setAvailable: React.Dispatch<React.SetStateAction<boolean>>,
  router: AppRouterInstance,
  snackbar: React.RefObject<null>
) {
  return signInService(
    e,
    credentials,
    setAvailable,
    router,
    snackbar
  );
}

export function signUpModule(
  e: React.SubmitEvent<HTMLFormElement>,
  credentials: SignUpCredentials,
  setAvailable: React.Dispatch<React.SetStateAction<boolean>>,
  confirm: string,
  router: AppRouterInstance,
  snackbar: React.RefObject<null>
) {
  return signUpService(
    e,
    credentials,
    setAvailable,
    confirm,
    router,
    snackbar
  );
}

export function verifyModule() {
  return verifySessionService();
}
