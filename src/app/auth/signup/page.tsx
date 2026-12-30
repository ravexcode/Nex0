//Client page
"use client";

//React imports
import { useRef, useState, useEffect } from "react";

//Next imports
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

//Prebuilt ui components
import AuthForm from "@/components/auth/auth-form";
import { Input, PasswordInput } from "@/components/auth/inputs";
import ProviderButton from "@/components/auth/provider-buttons";
import Footer from "@/components/ui/footer";
import SnackBar from "@/components/ui/snackbar";

//Icons imports
import { IconArrowLeft } from "@tabler/icons-react";

//Actions imports
import { signUpModule, verifyModule } from "@/modules/auth.module";
import { authSwitchPath, postLoginPath, rememberLoginNext } from "@/utils/safe-path";

export default function RegisterPage() {
  //NextJS Setup
  const router = useRouter();

  //Ref components
  const snackbar = useRef(null);

  //States handler
  //Form avaible/unavaible
  const [ isFormDisponible, setIsFormDisponible ] = useState(true);
  //Emai
  const [ email, setEmail ] = useState<string>("");
  //Password
  const [ name, setName ] = useState<string>("");
  //Emai
  const [ password, setPassword ] = useState<string>("");
  //Password
  const [ confirm, setConfirm ] = useState<string>("");

  //Verifies session status
  useEffect(() => {
    rememberLoginNext();
    if(verifyModule()) return router.push(postLoginPath());
  }, [router]);


  return (
    <div className="bg-background min-h-screen grid grid-rows-[1fr_auto]">
      <SnackBar
      ref={snackbar} />

        <main
        id="content"
        className="relative flex min-h-screen w-full items-center justify-start">

        <section
        className="relative z-2 flex h-full w-full flex-col items-center justify-center bg-background p-6 sm:p-10 lg:w-max lg:min-w-150 lg:border-r lg:border-border">
          <Link
          href="/"
          aria-label="Back to home"
          className="absolute left-3 top-3 flex h-11 w-11 items-center justify-center rounded-md text-text transition-colors duration-150 hover:bg-white/8">
            <IconArrowLeft
            size={22}
            stroke={2}
            aria-hidden />
          </Link>

          <AuthForm
          onSubmit={(e) => signUpModule(
            e,
            {
              email,
              name,
              password,
            },
            setIsFormDisponible,
            confirm,
            router,
            snackbar
          )}
          title="Get started!"
          submitText="Sign up"
          disponible={isFormDisponible ? false : true}>

            <div
            className="flex flex-col gap-3 w-full justify-center items-center">
              <p className="text-sm text-text-secondary">Sign up with</p>
              <ProviderButton
              provider="Github"
              snackbar={snackbar}
              toggled={isFormDisponible}
              toggler={setIsFormDisponible} />
              <ProviderButton
              provider="Google"
              snackbar={snackbar}
              toggled={isFormDisponible}
              toggler={setIsFormDisponible} />
              <ProviderButton
              provider="Gitlab"
              snackbar={snackbar}
              toggler={setIsFormDisponible}
              toggled={isFormDisponible} />
            </div>

            <div className="flex items-center w-full my-6">
              <div className="h-px flex-1 bg-border"></div>
              
              <p className="whitespace-nowrap px-4 text-center text-sm text-text-secondary">
                Or
              </p>
              
              <div className="h-px flex-1 bg-border"></div>
            </div>

            <Input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
            }}
            guide="Jhon Doe"
            title="Insert your username"
            name="name"/>

            <span className="h-3"></span>

            <Input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
            }}
            guide="me@email.com"
            title="Insert your email"
            name="email"/>

            <span className="h-3"></span>

            <PasswordInput
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
            }}
            title="Insert your password"
            name="password"
            isNew/>

            <span className="h-3"></span>

            <PasswordInput
            value={confirm}
            onChange={(e) => {
              setConfirm(e.target.value)
            }}
            title="Confirm your password"
            name="confirm"/>
          </AuthForm>

          <div
          className="z-2 flex w-full max-w-100 min-w-0 flex-col justify-center text-center text-sm text-text-secondary">
            <p>
              Already have an account{" "}
               <Link
               href={authSwitchPath("/auth/signin")}
               className="text-text underline-offset-4 transition-colors duration-150 hover:underline">
                Sign in
              </Link>
            </p>

            <p>
              By signing up you agree to our{" "}
              <Link
              href="/legal/tos"
              className="text-text underline-offset-4 transition-colors duration-150 hover:underline">
                Terms of service
              </Link>
            </p>
          </div>

        </section>

        <section
        className="relative hidden h-full w-full items-start justify-center overflow-hidden bg-background text-center text-text lg:flex">
          <div
          className="absolute left-1/2 top-1/3 h-80 w-80 -translate-x-1/2 rounded-full bg-main/15 blur-3xl"
          aria-hidden />

          <div
          className="my-auto py-10 z-5">
            <Image
            src="/logos/large_white.svg"
            alt="Logo made by ravexcode"
            height={1}
            width={300}
            className="z-3"
            preload
            loading="eager" />

            <p
            className="text-lg font-medium tracking-wide mt-2">
              All your projects in a single App
            </p>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  )
}