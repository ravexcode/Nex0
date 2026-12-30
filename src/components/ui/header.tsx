"use client";

import Link from "next/link";
import Image from "next/image";

import { getSessionStr } from "@/services/session.service";

import { useState, useSyncExternalStore } from "react";

import { MenuIcon, XIcon } from "lucide-react";

function subscribeSigned(callback: () => void) {
  window.addEventListener("signin-change", callback);
  return () => window.removeEventListener("signin-change", callback);
}

function getSignedSnapshot() {
  return Boolean(getSessionStr());
}

function OptionsButton(props: {
  link: string,
  children: React.ReactNode
}){
  return (
    <li>
      <Link
      href={props.link}
      className="inline-flex h-8 items-center justify-center rounded-md px-3 text-sm text-text-tertiary transition-colors duration-150 hover:text-text">
        {props.children}
      </Link>
    </li>
  )
}

export default function Header(){
  const [ menuOpen, setMenuOpen ] = useState(false);
  const signed = useSyncExternalStore(
    subscribeSigned,
    getSignedSnapshot,
    () => false
  );

  const mobileLinks = [
    { href: "/product", label: "Product" },
    { href: "/pricing", label: "Pricing" },
    { href: "/insiders", label: "Docs" },
    { href: "/insiders/mcp", label: "MCP" },
    { href: "/support", label: "Support" },
    ...(signed ? [] : [{ href: "/auth/signin", label: "Sign in" }]),
  ];

  return (
    <header
    className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/5 bg-background/70 px-4 text-sm text-text backdrop-blur-xl md:px-8">
      <Link href="/"
      className="relative rounded-md transition-opacity duration-150 hover:opacity-80"
      aria-label="Ravexzero home">
        <Image src="/logos/large.svg" alt="Ravexzero"
        width={109}
        height={20}
        className="h-5 w-auto"/>
      </Link>

      <ul
      className="hidden items-center justify-center gap-1 md:flex">
        <OptionsButton link="/product">Product</OptionsButton>
        <OptionsButton link="/pricing">Pricing</OptionsButton>
        <OptionsButton link="/insiders">Docs</OptionsButton>
        <OptionsButton link="/insiders/mcp">MCP</OptionsButton>
        <OptionsButton link="/support">Support</OptionsButton>
      </ul>

      <div
      className="flex items-center gap-2">
        {!signed && (
          <Link
          href="/auth/signin"
          className="hidden h-8 items-center justify-center rounded-md px-3 text-sm text-text-tertiary transition-colors duration-150 hover:text-text sm:inline-flex">
            Sign in
          </Link>
        )}
        <Link
        href={signed ? "/dashboard" : "/auth/signup"}
        className="inline-flex h-8 items-center justify-center rounded-md bg-main px-3 text-sm font-medium text-on-main shadow-card transition-colors duration-150 hover:bg-main-hover">
          {signed ? "Open dashboard" : "Get started"}
        </Link>

        <button
        type="button"
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        aria-controls="mobile-nav"
        onClick={() => setMenuOpen((value) => !value)}
        className="flex h-11 w-11 items-center justify-center rounded-md text-text transition-colors duration-150 hover:bg-white/8 md:hidden">
          {
            menuOpen ? <XIcon size={22} aria-hidden /> : <MenuIcon size={22} aria-hidden />
          }
        </button>
      </div>

      {
        menuOpen && (
          <nav
          id="mobile-nav"
          className="absolute inset-x-0 top-full flex flex-col gap-1 border-b border-border bg-background-secondary px-4 py-3 shadow-pop md:hidden">
            {
              mobileLinks.map((link) => (
                <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-11 items-center rounded-md px-3 text-sm text-text-secondary transition-colors duration-150 hover:bg-white/8 hover:text-text">
                  {link.label}
                </Link>
              ))
            }
          </nav>
        )
      }
    </header>
  )
}
