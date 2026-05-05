const cities = [
  { name: 'Atlanta', state: 'GA', zones: 4200 },
  { name: 'Washington', state: 'DC', zones: 3700 },
  { name: 'San Francisco', state: 'CA', zones: 5100 },
  { name: 'Chicago', state: 'IL', zones: 6800 },
  { name: 'Miami', state: 'FL', zones: 2400 },
  { name: 'Pittsburgh', state: 'PA', zones: 1900 },
  { name: 'Houston', state: 'TX', zones: 3300 },
  { name: 'Boston', state: 'MA', zones: 4100 },
  { name: 'Denver', state: 'CO', zones: 2100 },
];

export default function Cities() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-16">
      <h1 className="text-4xl font-bold">Where Parkway works</h1>
      <p className="mt-4 text-ink-500 max-w-xl">
        Parkway operates in thousands of cities, lots, and venues. A few highlights:
      </p>
      <div className="mt-10 grid grid-cols-2 md:grid-cols-3 gap-4">
        {cities.map((c) => (
          <div key={c.name} className="border border-gray-100 rounded-xl p-5 hover:border-brand-500 transition-colors">
            <div className="font-semibold">{c.name}, {c.state}</div>
            <div className="text-sm text-ink-500 mt-1">{c.zones.toLocaleString()} zones</div>
          </div>
        ))}
      </div>
    </div>
  );
}
