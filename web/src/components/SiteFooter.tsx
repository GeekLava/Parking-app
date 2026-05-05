import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="border-t border-gray-100 mt-24">
      <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm text-ink-700">
        <div>
          <div className="font-semibold text-ink-900 mb-3">Parkway</div>
          <p className="text-ink-500">Park anywhere, pay from your phone.</p>
        </div>
        <div>
          <div className="font-semibold text-ink-900 mb-3">Product</div>
          <ul className="space-y-2">
            <li><Link href="/how-it-works">How it works</Link></li>
            <li><Link href="/cities">Cities</Link></li>
            <li><Link href="/help">Help center</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold text-ink-900 mb-3">Business</div>
          <ul className="space-y-2">
            <li><Link href="/operators">For operators</Link></li>
            <li><Link href="/operators#fleets">For fleets</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold text-ink-900 mb-3">Company</div>
          <ul className="space-y-2">
            <li><Link href="/about">About</Link></li>
            <li><Link href="/privacy">Privacy</Link></li>
            <li><Link href="/terms">Terms</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-4 text-xs text-ink-500 flex justify-between">
          <span>© {new Date().getFullYear()} Parkway, Inc.</span>
          <span>Made for the curb.</span>
        </div>
      </div>
    </footer>
  );
}
