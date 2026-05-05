const faqs = [
  { q: 'How do I start a session?', a: 'Open the app, enter the zone number from the sign or pavement, choose a duration, and tap Start.' },
  { q: 'Can I extend my time remotely?', a: 'Yes. Open the active session in the app and tap Extend. Some zones have a posted maximum.' },
  { q: 'I got a ticket — what now?', a: 'Email a photo of the ticket to support@parkway.app along with the time and zone. We sort it out with the city.' },
  { q: 'Is my card secure?', a: 'We never store full card numbers. Payments are tokenized through our PCI-compliant processor.' },
  { q: 'How do I add a vehicle?', a: 'Account → Vehicles → Add. You can have multiple plates and pick a default.' },
];

export default function Help() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="text-4xl font-bold">Help center</h1>
      <div className="mt-10 divide-y divide-gray-100">
        {faqs.map((f) => (
          <details key={f.q} className="py-5 group">
            <summary className="cursor-pointer font-semibold flex justify-between">
              {f.q}
              <span className="text-brand-500 group-open:rotate-45 transition-transform">+</span>
            </summary>
            <p className="mt-3 text-ink-500">{f.a}</p>
          </details>
        ))}
      </div>
      <div className="mt-12 text-sm text-ink-500">
        Still stuck? Email <a className="text-brand-600 underline" href="mailto:support@parkway.app">support@parkway.app</a>.
      </div>
    </div>
  );
}
