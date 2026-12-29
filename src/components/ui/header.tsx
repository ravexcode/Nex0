"use client";

import Link from "next/link";
import Image from "next/image";

import { getSessionStr } from "@/services/session.service";

import { useState, useSyncExternalStore } from "react";

import { IconMenu2, IconX } from "@tabler/icons-react";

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
      className="inline-flex min-h-10 items-center justify-center rounded-md px-3 text-sm text-text-secondary transition-[color,background-color] duration-150 hover:bg-white/8 hover:text-text">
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
    { href: "/product#contact", label: "Contact" },
  ];

  return (
    <header
    className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-background/80 px-4 text-sm text-text backdrop-blur-xl">
      <Link href="/"
      className="relative rounded-md transition-opacity duration-150 hover:opacity-80"
      aria-label="NexZero home">
        <Image src="/logos/large.svg" alt="NexZero"
        width={100}
        height={24}
        className="h-6"/>
      </Link>

      <ul
      className="hidden items-center justify-center gap-1 md:flex">
        <OptionsButton link="/product">Product</OptionsButton>
        <OptionsButton link="/pricing">Pricing</OptionsButton>
        <OptionsButton link="/product#contact">Contact</OptionsButton>
      </ul>

      <div
      className="flex items-center gap-2">
        <Link
        href={signed ? "/dashboard" : "/auth/signup"}
        className="inline-flex min-h-10 items-center justify-center rounded-md bg-stone-100 px-3 text-sm font-medium text-background transition-[background-color,opacity] duration-150 hover:bg-white">
          {signed ? "Dashboard" : "Get Started"}
        </Link>

        <button
        type="button"
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        aria-controls="mobile-nav"
        onClick={() => setMenuOpen((value) => !value)}
        className="flex h-11 w-11 items-center justify-center rounded-md text-text transition-colors duration-150 hover:bg-white/8 md:hidden">
          {
            menuOpen ? <IconX size={22} aria-hidden /> : <IconMenu2 size={22} aria-hidden />
          }
        </button>
      </div>

      {
        menuOpen && (
          <nav
          id="mobile-nav"
          className="absolute inset-x-0 top-full flex flex-col gap-1 border-b border-border bg-background px-4 py-3 md:hidden">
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
