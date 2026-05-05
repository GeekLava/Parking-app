export default function HowItWorks() {
  const steps = [
    {
      n: '01',
      title: 'Look for the zone number',
      body: 'Every Parkway street, lot, or garage has a 4-5 digit zone number on the signs and pavement.',
    },
    {
      n: '02',
      title: 'Open the app, enter the zone',
      body: 'Or let the app pick the closest zone using your location.',
    },
    {
      n: '03',
      title: 'Pick your time and pay',
      body: 'Choose a duration up to the zone’s posted maximum. Pay with the card on file or Apple/Google Pay.',
    },
    {
      n: '04',
      title: 'Get notified before you expire',
      body: 'A push and SMS reminder land 10 minutes before your session ends. Extend in two taps.',
    },
  ];
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="text-4xl font-bold">How Parkway works</h1>
      <p className="mt-4 text-ink-500">
        Park anywhere we operate without ever feeding a meter.
      </p>
      <ol className="mt-12 space-y-8">
        {steps.map((s) => (
          <li key={s.n} className="grid grid-cols-[auto_1fr] gap-6">
            <div className="text-3xl font-bold text-brand-500">{s.n}</div>
            <div>
              <div className="text-xl font-semibold">{s.title}</div>
              <p className="mt-1 text-ink-500">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
