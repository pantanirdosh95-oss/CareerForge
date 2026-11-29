import Link from "next/link";

export default function NotFound() {
    return (
        <main className="grid min-h-screen place-items-center px-5 text-center">
            <div>
                <p className="font-serif text-8xl italic text-gradient">404</p>
                <h1 className="mt-4 text-2xl font-semibold">This page isn&apos;t on the map</h1>
                <p className="mt-2 text-ink-soft">The link may be outdated, or the page may have moved.</p>
                <div className="mt-8 flex justify-center gap-3">
                    <Link href="/" className="btn btn-secondary">Home</Link>
                    <Link href="/dashboard" className="btn btn-primary">Go to dashboard</Link>
                </div>
            </div>
        </main>
    );
}
