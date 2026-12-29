import Link from "next/link";
import Image from "next/image";

function CustomLi({ link, children }: { link: string; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={link}
        prefetch={false}
        className="text-sm text-text-secondary transition-colors duration-150 hover:text-text">
        {children}
      </Link>
    </li>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start">
      <h3 className="mb-3 text-sm font-medium text-text">
        {title}
      </h3>
      <ul className="flex flex-col gap-2">
        {children}
      </ul>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="relative z-10 h-max border-t border-border bg-background text-text">
      <div className="mx-auto px-6 py-12 lg:px-8">
        <div className="flex flex-col gap-12 xl:flex-row xl:justify-between">
          <div className="flex min-w-52 flex-col items-start">
            <Link href="/" prefetch={false} className="rounded-md transition-opacity duration-150 hover:opacity-80" aria-label="NexZero home">
              <Image
                src="/logos/white_gradient.svg"
                alt="NexZero"
                width={40}
                height={40}
                className="mb-4 aspect-square w-10"
                preload
                loading="eager"
              />
            </Link>
            <p className="max-w-xs text-sm text-text-secondary">
              Building your workflow with a single app
            </p>
          </div>

          <div className="grid w-full grid-cols-2 gap-8 sm:grid-cols-3 md:grid-cols-5 xl:mt-0 xl:w-auto">
            <FooterColumn title="About">
              <CustomLi link="/product">More info</CustomLi>
              <CustomLi link="/">Home</CustomLi>
              <CustomLi link="/#pricing">Pricing</CustomLi>
            </FooterColumn>

            <FooterColumn title="Insiders">
              <CustomLi link="/insiders">More info</CustomLi>
              <CustomLi link="/insiders#arch">Architecture</CustomLi>
              <CustomLi link="/insiders#techs">Technologies</CustomLi>
              <CustomLi link="/insiders#lnt">Libraries</CustomLi>
            </FooterColumn>

            <FooterColumn title="Social media">
              <CustomLi link="/">Youtube</CustomLi>
              <CustomLi link="/">X (Twitter)</CustomLi>
              <CustomLi link="/">Reddit</CustomLi>
              <CustomLi link="/">Facebook</CustomLi>
            </FooterColumn>

            <FooterColumn title="Support">
              <CustomLi link="/support/bugs">Report a bug</CustomLi>
              <CustomLi link="/support/suggestions">Make a suggestion</CustomLi>
              <CustomLi link="/support/tickets">Request a ticket</CustomLi>
            </FooterColumn>

            <FooterColumn title="Legal">
              <CustomLi link="/legal/tos">Terms of service</CustomLi>
              <CustomLi link="/legal/privacy">Privacy policy</CustomLi>
              <CustomLi link="/legal/license">License</CustomLi>
            </FooterColumn>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row">
          <p className="text-sm text-text-secondary">
            © 2026 NexZero.
          </p>
          <p className="text-sm text-text-secondary">
            Powered by{" "}
            <Link
              href="https://github.com/RDev00"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-text transition-colors duration-150 hover:text-white">
              RavexCode
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
