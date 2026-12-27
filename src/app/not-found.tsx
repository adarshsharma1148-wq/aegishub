import Link from "next/link";

export default function NotFound() {
  return (
    <div className="glass-card mx-auto max-w-md rounded-2xl p-8 text-center space-y-4 mt-12">
      <div className="text-4xl font-bold text-white">404</div>
      <h1 className="text-lg font-semibold text-slate-200">Page Not Found</h1>
      <p className="text-xs text-slate-400">
        The workspace or route you requested does not exist.
      </p>
      <Link
        href="/"
        className="inline-block rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
      >
        Return Home
      </Link>
    </div>
  );
}
