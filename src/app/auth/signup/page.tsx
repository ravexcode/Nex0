"use client";

import { useEffect, useRef, useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import AuthForm from "@/components/auth/auth-form";
import AuthShell, { AuthDivider } from "@/components/auth/auth-shell";
import { Input, PasswordInput } from "@/components/auth/inputs";
import GithubButton from "@/components/auth/provider-buttons";
import SnackBar from "@/components/ui/snackbar";

import { signUpModule, verifyModule } from "@/modules/auth.module";
import { authSwitchPath, postLoginPath, rememberLoginNext } from "@/utils/safe-path";

export default function SignUpPage() {
  const router = useRouter();
  const snackbar = useRef(null);

  // true while the form can be submitted
  const [ isFormDisponible, setIsFormDisponible ] = useState(true);
  const [ email, setEmail ] = useState<string>("");
  const [ name, setName ] = useState<string>("");
  const [ password, setPassword ] = useState<string>("");

  // Already signed in: go straight to where the user was heading.
  useEffect(() => {
    rememberLoginNext();
    if(verifyModule()) return router.push(postLoginPath());
  }, [router]);

  return (
    <>
      <SnackBar ref={snackbar} />

      <AuthShell
      title="Create your account"
      subtitle={
        <>
          Already have one?{" "}
          <Link href={authSwitchPath("/auth/signin")} className="font-medium text-text underline-offset-4 hover:underline">
            Sign in
          </Link>
        </>
      }
      footer={
        <>
          By continuing you agree to our{" "}
          <Link href="/legal/tos" className="underline underline-offset-4 hover:text-text">Terms of service</Link>.
        </>
      }>
        <GithubButton
        snackbar={snackbar}
        toggler={setIsFormDisponible}
        toggled={isFormDisponible} />

        <AuthDivider />

        <AuthForm
        onSubmit={(e) => signUpModule(
          e,
          { email, name, password },
          setIsFormDisponible,
          // The password field has a show toggle, so there is no confirm field.
          password,
          router,
          snackbar
        )}
        submitText="Create account"
        disponible={!isFormDisponible}>
          <Input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          guide="Jane Doe"
          title="Name"
          name="name"/>
          <Input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          guide="you@company.com"
          title="Email"
          name="email"/>
          <PasswordInput
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          title="Password"
          name="password"
          isNew/>
        </AuthForm>
      </AuthShell>
    </>
  )
}
