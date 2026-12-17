import Link from "next/link";
import AccountAddresses from "@/components/account-addresses";
export const metadata = { title: "My Account | Cell Mart Pro" };
export default function AccountPage() {
  return <main className="page-shell min-h-screen px-4 pb-16 sm:px-6"><div className="mx-auto max-w-6xl">
    <header className="flex min-h-20 items-center justify-between border-b border-white/10"><Link href="/" className="text-sm font-black text-white">CELL MART <span className="text-blue-400">PRO</span></Link><Link href="/products" className="text-xs text-slate-300">Continue shopping</Link></header>
    <section className="py-10"><p className="text-[10px] font-bold uppercase tracking-[.24em] text-blue-300">Customer centre</p><h1 className="mt-3 text-3xl font-black text-white">My account</h1><p className="mt-2 text-sm text-slate-400">Manage your sign-in and delivery details.</p></section>
    <AccountAddresses />
  </div></main>;
}
