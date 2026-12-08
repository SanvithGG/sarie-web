import Link from "next/link";
import type { Saree } from "@/lib/types";

interface TempleArchMoodsProps {
  sarees: Saree[];
}

const MOOD_PRESETS = [
  {
    title: "Wedding Edit",
    subtitle: "Pure Kanchipuram & real zari",
    href: "/catalogue?fabric=Kanjeevaram+Silk",
    fallbackImg: "kanjeevaram-crimson.webp",
    fabricMatch: "Kanjeevaram Silk",
  },
  {
    title: "Banarasi Heirlooms",
    subtitle: "Varanasi kadwa floral jaal",
    href: "/catalogue?fabric=Banarasi+Silk",
    fallbackImg: "banarasi-indigo.webp",
    fabricMatch: "Banarasi Silk",
  },
  {
    title: "Festive Gadwal",
    subtitle: "Crisp cotton-silk & haldi gold",
    href: "/catalogue?fabric=Cotton+Silk",
    fallbackImg: "cottonsilk-mustard.webp",
    fabricMatch: "Cotton Silk",
  },
  {
    title: "Morning Sangeet",
    subtitle: "Translucent handpainted organza",
    href: "/catalogue?fabric=Organza",
    fallbackImg: "organza-mint.webp",
    fabricMatch: "Organza",
  },
  {
    title: "Chanderi Light",
    subtitle: "Gossamer tissue lustre & butis",
    href: "/catalogue?fabric=Chanderi",
    fallbackImg: "chanderi-rosewood.webp",
    fabricMatch: "Chanderi",
  },
  {
    title: "Tussar Heritage",
    subtitle: "Raw handspun Bhagalpuri kosa",
    href: "/catalogue?fabric=Tussar+Silk",
    fallbackImg: "tussar-kosa.webp",
    fabricMatch: "Tussar Silk",
  },
];

export function TempleArchMoods({ sarees }: TempleArchMoodsProps) {
  const baseStorageUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/saree-photos/sarees`
    : "";

  return (
    <section
      aria-labelledby="six-moods-heading"
      className="mx-auto max-w-7xl px-4 sm:px-6 py-12"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8e1b2b]">
            The Kora &amp; Zari Archive
          </p>
          <h2
            id="six-moods-heading"
            className="mt-1 font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#1f1916]"
          >
            Six Moods.{" "}
            <span className="text-loom-gradient italic font-medium">
              Timeless Drapes.
            </span>
          </h2>
        </div>
        <p className="text-sm italic text-[#5f544d]">
          Woven by hand, worn for a lifetime.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
        {MOOD_PRESETS.map((mood) => {
          const matchedSaree = sarees.find((s) => s.fabric === mood.fabricMatch);
          const photoUrl =
            matchedSaree?.saree_variants[0]?.image_url ||
            `${baseStorageUrl}/${mood.fallbackImg}`;

          return (
            <Link
              key={mood.title}
              href={mood.href}
              className="group flex flex-col items-center text-center focus-visible:outline-offset-4"
            >
              {/* Temple Finial Crown */}
              <svg
                aria-hidden="true"
                width="28"
                height="14"
                viewBox="0 0 28 14"
                className="text-[#b68938] -mb-1 transition-transform duration-300 motion-reduce:transition-none group-hover:-translate-y-1"
                fill="currentColor"
              >
                <path d="M14 0 L17 6 L22 10 L28 14 H0 L6 10 L11 6 Z" />
              </svg>

              <div className="temple-arch-frame relative w-full aspect-[3/4.1] overflow-hidden border-2 border-[#b68938]/70 bg-[#f2eadf] p-1.5 shadow-sm group-hover:border-[#8e1b2b] group-hover:shadow-[0_14px_30px_-8px_rgba(182,137,56,0.42)]">
                <div className="relative h-full w-full overflow-hidden rounded-t-full rounded-b-xl">
                  <img
                    src={photoUrl}
                    alt={`${mood.title} — ${mood.subtitle}`}
                    width={450}
                    height={615}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 motion-reduce:transition-none group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#1f1916]/80 via-[#1f1916]/20 to-transparent"
                  />
                </div>
              </div>
              <h3 className="mt-3 text-xs font-bold uppercase tracking-[0.16em] text-[#1f1916] group-hover:text-[#8e1b2b] transition-colors">
                {mood.title}
              </h3>
              <p className="mt-0.5 text-xs text-[#5f544d] leading-snug">
                {mood.subtitle}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
