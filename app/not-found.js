import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center">
      <h2 className="text-2xl font-bold text-head">Page nahi mila</h2>
      <Link href="/" className="btn btn-primary">Dashboard par jayen</Link>
    </div>
  );
}
