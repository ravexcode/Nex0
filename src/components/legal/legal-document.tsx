import Header from "@/components/ui/header";
import Footer from "@/components/ui/footer";

export default function LegalDocument({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr_auto] bg-background text-text">
      <Header />
      <main id="content" className="mx-auto w-full max-w-3xl px-4 py-12 md:px-8">
        <h1 className="text-4xl font-semibold tracking-tight text-text">{title}</h1>
        <p className="mt-3 text-sm text-text-secondary">Updated {updated}</p>
        <div className="mt-10 flex flex-col gap-8 text-base leading-7 text-text-secondary [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-text [&_a]:text-text [&_a]:underline [&_a]:underline-offset-2 [&_li]:ml-5 [&_li]:list-disc [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
