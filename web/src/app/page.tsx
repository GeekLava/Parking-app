import Link from 'next/link';

export default function Home() {
  return (
    <>
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-20 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-ink-900">
            Park anywhere. <br /> Pay from your phone.
          </h1>
          <p className="mt-5 text-lg text-ink-500 max-w-md">
            Tap a zone, choose how long, and walk away. Parkway works in 8,000+ cities and parking
            lots across the country.
          </p>
          <div className="mt-8 flex gap-3">
            <Link
              href="/signup"
              className="bg-brand-500 hover:bg-brand-600 text-white font-medium rounded-md px-5 py-3"
            >
              Get the app
            </Link>
            <Link
              href="/how-it-works"
              className="border border-gray-300 hover:border-brand-500 text-ink-900 font-medium rounded-md px-5 py-3"
            >
              How it works
            </Link>
          </div>
          <div className="mt-6 text-sm text-ink-500 flex gap-4">
            <span>★ 4.8 on the App Store</span>
            <span>•</span>
            <span>50M+ drivers</span>
          </div>
        </div>
        <div className="relative">
          <div className="aspect-[4/5] rounded-3xl bg-gradient-to-br from-brand-500 to-brand-900 shadow-2xl p-8 text-white flex flex-col justify-between">
            <div>
              <div className="text-xs uppercase tracking-widest opacity-80">Zone 1234</div>
              <div className="text-2xl font-semibold mt-1">Downtown — Main St</div>
              <div className="opacity-80 text-sm">$2.00 / hour</div>
            </div>
            <div className="bg-white/10 rounded-xl p-5">
              <div className="flex justify-between text-sm">
                <span>Time remaining</span>
                <span>1h 47m</span>
              </div>
              <div className="mt-2 h-2 bg-white/20 rounded-full">
                <div className="h-2 bg-white rounded-full" style={{ width: '60%' }} />
              </div>
              <div className="mt-4 flex gap-2">
                <button className="flex-1 bg-white text-brand-700 rounded-md py-2 text-sm font-semibold">Extend</button>
                <button className="flex-1 bg-white/20 rounded-md py-2 text-sm">Stop</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-gray-50 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center">A meter in your pocket</h2>
          <div className="mt-12 grid md:grid-cols-3 gap-6">
            {[
              { title: 'Find your zone', body: 'Look at the signs for the zone number, or let the app find you.' },
              { title: 'Pick your time', body: 'Pay exactly for the time you need. Extend later if plans change.' },
              { title: 'Walk away', body: 'No tickets, no rushing back. We text you before time runs out.' },
            ].map((f) => (
              <div key={f.title} className="bg-white rounded-xl p-6 border border-gray-100">
                <div className="w-10 h-10 rounded-md bg-brand-100 text-brand-700 grid place-items-center font-bold">
                  {f.title[0]}
                </div>
                <div className="mt-4 font-semibold">{f.title}</div>
                <p className="mt-2 text-ink-500 text-sm">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="rounded-3xl bg-ink-900 text-white p-10 md:p-16 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-3xl font-bold">Manage parking for your city or lot</h2>
            <p className="mt-4 text-white/80">
              Parkway powers thousands of curbside zones, garages, universities, and stadiums. Real-time
              occupancy, dynamic pricing, and frictionless payments.
            </p>
          </div>
          <div className="flex md:justify-end">
            <Link
              href="/operators"
              className="bg-white text-brand-700 font-semibold rounded-md px-5 py-3 inline-block"
            >
              Talk to sales →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
