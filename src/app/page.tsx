//view in client
"use client";

//React imports
import { useRef } from "react";

//Prebuilt ui imports
import Header from "@/components/ui/header";
import SmoothProvider from "@/components/ui/smooth-provider";
import SnackBar from "@/components/ui/snackbar";
import LandingStage from "@/components/marketing/landing-stage";

//Landing page
export default function HomePage(){
  const snackbar = useRef(null);

  return (
    <div className="bg-background min-h-dvh overflow-x-clip">
      <SnackBar ref={snackbar} />

      <Header />

      <main
      id="content">
        <SmoothProvider />
        <LandingStage />
      </main>
    </div>
  )
}
