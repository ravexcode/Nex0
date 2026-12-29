import Header from "@/components/ui/header";
import Footer from "@/components/ui/footer";

export default function PageLayout({
  children
} : {
  children: React.ReactNode;
}) {
  return (
    <div
    className="grid min-h-screen grid-rows-[auto_1fr_auto] bg-background text-text">
      <Header />

        <div id="content">
          {children}
        </div>

      <Footer />
    </div>
  )
}
