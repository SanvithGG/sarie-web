import Link from "next/link";

export default function SareeNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8e1b2b]">
        404 · Not Found
      </p>
      <h1 className="font-serif text-4xl font-semibold text-[#1f1916]">
        This saree has left the loom
      </h1>
      <p className="text-sm text-[#5f544d]">
        It may have been archived or moved. Explore our full handloom catalogue
        for available weaves.
      </p>
      <Link
        href="/catalogue"
        className="inline-flex min-h-[44px] items-center rounded-full bg-[#8e1b2b] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#6d1320]"
      >
        Browse Catalogue
      </Link>
    </div>
  );
}
