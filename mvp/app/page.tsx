import Link from "next/link";

export default function Home() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-16">
      <header className="mb-12">
        <div className="text-sm font-semibold text-brand tracking-wide">GBPLY</div>
        <h1 className="text-4xl font-bold mt-2 leading-tight">
          Google Business Profile audit + AI content, built for local businesses
        </h1>
        <p className="text-lg text-gray-600 mt-4">
          Run a free GBP health audit in 10 seconds. Then let AI write Google Posts, Q&A, and
          review replies that earn you more local pack visibility.
        </p>
        <div className="mt-6 flex gap-3">
          <Link
            href="/audit"
            className="bg-brand text-white px-5 py-3 rounded-lg font-semibold hover:bg-brand-dark"
          >
            Free Health Audit →
          </Link>
          <Link
            href="/generate"
            className="border border-brand text-brand px-5 py-3 rounded-lg font-semibold hover:bg-brand-light"
          >
            AI Generate
          </Link>
        </div>
      </header>

      <section className="grid sm:grid-cols-3 gap-4">
        {[
          ["Free audit", "Score any profile 0–100 on the 6 signals Google rewards locally."],
          ["AI content", "Generate Posts, Q&A, descriptions, and review replies in one click."],
          ["Local-first", "Calibrated for service-area and storefront local SEO."],
        ].map(([t, d]) => (
          <div key={t} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
            <h3 className="font-semibold">{t}</h3>
            <p className="text-sm text-gray-600 mt-1">{d}</p>
          </div>
        ))}
      </section>

      <footer className="mt-16 text-sm text-gray-400">
        GBPly — indie tool for local businesses. No account needed for the free audit.
      </footer>
    </main>
  );
}
