import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

import {
  signInController,
  signUpController,
  verifyController,
} from "@/controllers/auth.controller";

import { saveSession } from "./session.service";
import { showSnackbar } from "@/components/ui/snackbar";
import { postLoginPath } from "@/utils/safe-path";
import { startSignIn } from "@/utils/sign-in-transition";

type SignInCredentials = {
  email: string;
  password: string;
};

type SignUpCredentials = {
  email: string;
  name: string;
  password: string;
};

// setAvailable(false) locks the form while the request runs; it is unlocked
// again on failure, with the reason shown in the snackbar.
export async function signInService(
  e: React.SubmitEvent<HTMLFormElement>,
  credentials: SignInCredentials,
  setAvailable: React.Dispatch<React.SetStateAction<boolean>>,
  router: AppRouterInstance,
  snackbar: React.RefObject<null>
) {
  e.preventDefault();

  if (!credentials.email.trim() || !credentials.password) {
    showSnackbar("Enter your email and password", "warn", snackbar);
    return false;
  }

  setAvailable(false);

  try {
    const response = await signInController(credentials);

    if (response.status === 200 && response.token) {
      saveSession(response.token, response.refreshToken);
      const destination = postLoginPath();
      startSignIn(destination);
      router.push(destination);
      return true;
    }

    showSnackbar(
      response.message ?? "Could not sign in",
      response.status >= 500 ? "critic" : "warn",
      snackbar
    );
  } catch {
    showSnackbar("Network error. Try again.", "critic", snackbar);
  }

  setAvailable(true);
  return false;
}

export async function signUpService(
  e: React.SubmitEvent<HTMLFormElement>,
  credentials: SignUpCredentials,
  setAvailable: React.Dispatch<React.SetStateAction<boolean>>,
  confirm: string,
  router: AppRouterInstance,
  snackbar: React.RefObject<null>
) {
  e.preventDefault();

  if (!credentials.name.trim() || !credentials.email.trim() || !credentials.password) {
    showSnackbar("Fill in your name, email and password", "warn", snackbar);
    return false;
  }

  if (credentials.password.length < 8) {
    showSnackbar("Password must be at least 8 characters", "warn", snackbar);
    return false;
  }

  if (credentials.password !== confirm) {
    showSnackbar("Passwords don't match", "warn", snackbar);
    return false;
  }

  setAvailable(false);

  try {
    const response = await signUpController(credentials);

    if (response.status === 201 && response.token) {
      saveSession(response.token, response.refreshToken);
      const destination = postLoginPath();
      startSignIn(destination);
      router.push(destination);
      return true;
    }

    if (response.status === 201) {
      showSnackbar(response.message ?? "Check your email to confirm your account", "valid", snackbar);
      setAvailable(true);
      return true;
    }

    showSnackbar(
      response.message ?? "Could not create the account",
      response.status >= 500 ? "critic" : "warn",
      snackbar
    );
  } catch {
    showSnackbar("Network error. Try again.", "critic", snackbar);
  }

  setAvailable(true);
  return false;
}

export function verifySessionService() {
  return verifyController();
}
