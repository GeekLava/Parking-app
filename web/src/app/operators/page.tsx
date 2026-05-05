export default function Operators() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-16">
      <h1 className="text-4xl font-bold">For operators</h1>
      <p className="mt-4 text-ink-500 max-w-2xl">
        Cities, universities, garages, stadiums, and event venues use Parkway to power digital
        payments, enforcement, real-time analytics, and dynamic pricing.
      </p>

      <div className="mt-12 grid md:grid-cols-3 gap-6">
        {[
          { t: 'Cities & curbs', b: 'Replace meters or augment them. Stripe-grade payments, LPR-friendly enforcement, and revenue dashboards.' },
          { t: 'Garages & lots', b: 'Gateless entry/exit with LPR, dynamic pricing, and validations through partner businesses.' },
          { t: 'Events & venues', b: 'Pre-sell parking with the ticket. Capacity-aware pricing and surge management on game day.' },
        ].map((c) => (
          <div key={c.t} className="border border-gray-100 rounded-xl p-6">
            <div className="font-semibold">{c.t}</div>
            <p className="mt-2 text-ink-500 text-sm">{c.b}</p>
          </div>
        ))}
      </div>

      <div id="fleets" className="mt-16 rounded-2xl bg-gray-50 p-8 md:p-12">
        <h2 className="text-2xl font-bold">For fleets</h2>
        <p className="mt-3 text-ink-500 max-w-2xl">
          Centralize parking spend across a fleet of vehicles. Driver-level controls, automatic
          receipts, and reimbursement workflows.
        </p>
      </div>

      <div className="mt-16 border-t border-gray-100 pt-10">
        <div className="font-semibold text-lg">Get in touch</div>
        <p className="mt-2 text-ink-500">sales@parkway.app · (555) 010-1234</p>
      </div>
    </div>
  );
}
