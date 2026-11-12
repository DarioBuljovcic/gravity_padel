import { Suspense, use } from "react";
import { setRequestLocale } from "next-intl/server";
import Navbar from "@/components/navigation/Navbar";
import Hero from "@/components/Hero";
import Pricing from "@/components/Pricing";
import BookingCTA from "@/components/BookingCta";
import Footer from "@/components/Footer";
import Schema from "@/components/schema";
import About from "@/components/About";
import Gallery from "@/components/Gallery";
import { LatestBlogs } from "@/components/LatestBlogs";

export default function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return (
    <main className="bg-slate-950 min-h-screen">
      <Schema />
      <Navbar />

      <div className="relative">
        <Hero />
        <About />
        <BookingCTA />
        {/* Supabase-backed sections stream in, so the shell above paints without waiting for them. */}
        <Suspense fallback={<SectionPlaceholder id="blog" />}>
          <LatestBlogs />
        </Suspense>
        <Suspense fallback={<SectionPlaceholder id="gallery" />}>
          <Gallery />
        </Suspense>
        <Pricing />
        <Footer />
      </div>
    </main>
  );
}

// Keeps the in-page anchors (#blog, #gallery) valid and reserves space while the section streams in.
const SectionPlaceholder = ({ id }: { id: string }) => (
  <section id={id} aria-busy="true" className="w-full min-h-[600px] max-w-7xl mx-auto" />
);
