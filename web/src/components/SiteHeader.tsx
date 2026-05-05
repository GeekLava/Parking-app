import Link from 'next/link';

export function SiteHeader() {
  return (
    <header className="border-b border-gray-100 sticky top-0 bg-white/95 backdrop-blur z-30">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold text-lg">
          <span className="inline-block w-7 h-7 rounded-md bg-brand-500 text-white grid place-items-center">P</span>
          <span>Parkway</span>
        </Link>
        <nav className="hidden md:flex items-center gap-7 text-sm text-ink-700">
          <Link href="/how-it-works" className="hover:text-brand-600">How it works</Link>
          <Link href="/cities" className="hover:text-brand-600">Cities</Link>
          <Link href="/operators" className="hover:text-brand-600">For operators</Link>
          <Link href="/help" className="hover:text-brand-600">Help</Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm text-ink-700 hover:text-brand-600">Sign in</Link>
          <Link
            href="/signup"
            className="text-sm bg-brand-500 hover:bg-brand-600 text-white rounded-md px-3 py-2 font-medium"
          >
            Sign up
          </Link>
        </div>
      </div>
    </header>
  );
}
