import Link from "next/link";
import { Suspense } from "react";
import { getAllSarees } from "@/lib/sarees";
import { SareeCard } from "@/components/SareeCard";
import { TempleArchMoods } from "@/components/TempleArchMoods";
import { TryTheLook } from "@/components/TryTheLook";
import { PickASilkDeck } from "@/components/PickASilkDeck";
import { SareeGarmentRail } from "@/components/SareeGarmentRail";
import { MuseCounterScroll } from "@/components/MuseCounterScroll";
import { BridalArchCarousel } from "@/components/BridalArchCarousel";
import { ThreeSilksBuilder } from "@/components/ThreeSilksBuilder";

export const dynamic = "force-dynamic";

const HERO_BANNER_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/saree-photos/hero-loom-banner.webp`
  : "/images/hero-loom-banner.webp";

export default async function HomePage() {
  const allSarees = await getAllSarees();
  const featuredList = allSarees.filter((s) => s.is_featured);
  const featured = (featuredList.length > 0 ? featuredList : allSarees).slice(
    0,
    4
  );

  const heroSaree =
    featured.find((s) => s.slug === "kanjeevaram-zari-bridal") ?? featured[0];
  const leadPhoto =
    heroSaree?.saree_variants[0]?.image_url || HERO_BANNER_URL;

  return (
    <div className="pb-12">
      {/* Mobile-first Editorial Hero */}
      <section
        id="hero-stage"
        tabIndex={-1}
        className="mx-auto max-w-7xl px-4 sm:px-6 pt-6 pb-10 sm:pt-10 sm:pb-14 outline-none"
      >
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="hero-animate-1 inline-flex items-center gap-2 rounded-full border border-[#d6c7b2] bg-[#f2eadf] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#8e1b2b]">
              Pure Handloom Collection
            </p>
            <h1 className="hero-animate-2 font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.05] text-[#1f1916]">
              Woven for the Divine,
              <span className="block text-loom-gradient italic font-medium">
                Draped in Grace
              </span>
            </h1>
            <p className="hero-animate-3 text-base sm:text-lg text-[#5f544d] max-w-xl leading-relaxed">
              Heirloom Kanjeevarams, luminous Banarasi silks, airy Chanderis,
              and handpainted organzas. Explore every shade and order directly
              with our boutique stylists on WhatsApp.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/#try-the-look"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#8e1b2b] px-7 py-3 text-sm font-semibold text-[#faf6f0] shadow-sm hover:bg-[#6d1320] transition-colors"
              >
                <span>Try the Look</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/#garment-rail"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#1f1916]/25 bg-[#fffdf9] px-6 py-3 text-sm font-semibold text-[#1f1916] hover:bg-[#f2eadf] transition-colors"
              >
                <span>Browse the Rail</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>

            <dl className="grid grid-cols-3 gap-4 pt-4 border-t border-[#e5dac9] max-w-md">
              <div>
                <dt className="text-xs text-[#5f544d]">Weaves</dt>
                <dd className="font-serif text-2xl font-semibold text-[#1f1916]">
                  6 Clusters
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5f544d]">Silk Mark</dt>
                <dd className="font-serif text-2xl font-semibold text-[#1f1916]">
                  100% Pure
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5f544d]">Ordering</dt>
                <dd className="font-serif text-2xl font-semibold text-[#1f1916]">
                  WhatsApp
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-md lg:max-w-none overflow-hidden rounded-3xl border border-[#e5dac9] bg-[#f2eadf] shadow-md aspect-[4/5] sm:aspect-[4/4]">
              <img
                src={leadPhoto}
                alt={
                  heroSaree
                    ? `${heroSaree.name} in ${
                        heroSaree.saree_variants[0]?.colour_name ?? "Pure Silk"
                      }`
                    : "Handwoven crimson and gold zari silk saree from Kora & Zari"
                }
                width={800}
                height={800}
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-[#e5dac9]/80 bg-[#faf6f0]/92 p-4 backdrop-blur-md">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8e1b2b]">
                  Atelier Spotlight
                </p>
                <p className="mt-0.5 font-serif text-lg font-semibold text-[#1f1916]">
                  {heroSaree?.name ?? "Kanjeevaram Zari Bridal"}
                </p>
                <p className="text-xs text-[#5f544d]">
                  Tap any saree to preview shades, zoom into the weave, and
                  reserve via WhatsApp.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Scroll-Driven Unrolling Saree Banner */}
      <section
        aria-label="Atelier Craftsmanship Showcase"
        className="mx-auto max-w-7xl px-4 sm:px-6 py-4"
      >
        <div className="unroll-banner relative overflow-hidden rounded-3xl border border-[#d6c7b2] bg-[#1f1916] text-[#faf6f0] shadow-lg">
          <div className="relative aspect-[16/10] sm:aspect-[21/9] w-full">
            <img
              src={HERO_BANNER_URL}
              alt="Artisanal silk saree unrolling across a teakwood loom table with gold zari threads"
              width={1400}
              height={600}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover opacity-80"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#1f1916]/90 via-[#1f1916]/45 to-transparent sm:bg-gradient-to-r sm:from-[#1f1916]/90 sm:via-[#1f1916]/55 sm:to-transparent"
              aria-hidden="true"
            />
            <div className="absolute inset-0 flex flex-col justify-end sm:justify-center p-6 sm:p-10 lg:p-14 max-w-2xl">
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#e5cc96]">
                Six Yards of Living Craft
              </span>
              <h2 className="mt-2 font-serif text-2xl sm:text-4xl font-semibold leading-tight text-white">
                Unroll the Loom: Hand-dyed Silks &amp; Real Zari Borders
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#f2eadf]/90 leading-relaxed">
                Every piece is inspected for warp density, zari purity, and
                natural drape before reaching your wardrobe.
              </p>
              <div className="mt-4">
                <Link
                  href="/catalogue"
                  className="inline-flex min-h-[44px] items-center rounded-full bg-[#e5cc96] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#1f1916] hover:bg-[#faf6f0] transition-colors"
                >
                  Browse All Sarees →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Six Moods — Temple Arch Frames */}
      <TempleArchMoods sarees={allSarees} />

      {/* Try The Look — Shoppable Ensemble Breakdown */}
      <TryTheLook sarees={allSarees} />

      {/* Pick A Silk — Fanned 3D Tilt Cards */}
      <PickASilkDeck sarees={allSarees} />

      {/* Every Silk, On The Rail — Interactive Garment Rail + Lift Inspection */}
      <SareeGarmentRail sarees={allSarees} />

      {/* Feel The Drape — Counter-Scrolling Muse Showcase */}
      <MuseCounterScroll sarees={allSarees} />

      {/* The Bridal Collection — 3D Curved Arch Carousel */}
      <BridalArchCarousel sarees={allSarees} />

      {/* Featured Sarees Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8e1b2b]">
              Curated Selection
            </p>
            <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#1f1916]">
              Featured Sarees
            </h2>
          </div>
          <Link
            href="/catalogue"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[#d6c7b2] bg-[#fffdf9] px-5 py-2 text-sm font-medium text-[#1f1916] hover:bg-[#f2eadf] transition-colors"
          >
            Open Full Catalogue
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="aspect-[3/4] rounded-2xl bg-[#f2eadf] animate-pulse"
                />
              ))}
            </div>
          }
        >
          {featured.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {featured.map((saree) => (
                <SareeCard key={saree.id} saree={saree} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#e5dac9] bg-[#fffdf9] p-8 text-center">
              <p className="font-serif text-xl text-[#1f1916]">
                Our atelier showcase is being updated.
              </p>
              <p className="mt-1 text-sm text-[#5f544d]">
                Visit the catalogue or sign in via Admin to add new sarees.
              </p>
            </div>
          )}
        </Suspense>
      </section>

      {/* Three Silks, One Weave — Seer Varisai 3-Saree Bundle Builder */}
      <ThreeSilksBuilder sarees={allSarees} />

      {/* WhatsApp Concierge Flow */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-4">
        <div className="rounded-3xl border border-[#e5dac9] bg-[#f2eadf]/75 p-6 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8e1b2b]">
            Personal Boutique Service
          </p>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#1f1916]">
            Simple WhatsApp Ordering, Zero Checkout Friction
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            {[
              {
                step: "01",
                title: "Choose Your Drape & Shade",
                body: "Filter by fabric, colour, and price. Preview colour variants directly on the saree card or garment rail.",
              },
              {
                step: "02",
                title: "Tap Order on WhatsApp",
                body: "Your message opens pre-filled with the exact saree name, selected colour, and price — or your full 3-silk bundle.",
              },
              {
                step: "03",
                title: "Stylist Confirmation & Dispatch",
                body: "We share live close-up drape videos if requested, confirm payment link/COD, and ship insured across India.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-[#e5dac9] bg-[#fffdf9] p-5"
              >
                <span className="font-serif text-2xl font-semibold text-[#b68938]">
                  {item.step}
                </span>
                <h3 className="mt-2 font-serif text-xl font-semibold text-[#1f1916]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#5f544d] leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
