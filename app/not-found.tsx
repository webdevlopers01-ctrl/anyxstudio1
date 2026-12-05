import Link from "next/link";

export default function NotFound() {
  return <main className="anyx-not-found"><span>404</span><h1>Page not found.</h1><p>This route does not exist or has moved.</p><Link href="/" className="btn btn-primary">Back to home</Link></main>;
}
