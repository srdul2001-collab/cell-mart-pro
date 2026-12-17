"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AuthPage() {
  const router = useRouter();
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      const supabase = createClient();
      if (signup) {
        const result = await supabase.auth.signUp({
          email: email.trim(), password,
          options: { data: { full_name: name.trim() }, emailRedirectTo: window.location.origin + "/auth/callback?next=/account" }
        });
        if (result.error) throw result.error;
        if (result.data.session) router.push("/account");
        else setNotice("Account created. Check your email to confirm your address, then sign in.");
      } else {
        const result = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (result.error) throw result.error;
        router.push("/account"); router.refresh();
      }
    } catch (e) { setError(e instanceof Error ? e.message : "Please try again."); }
    finally { setBusy(false); }
  }

  return <main className="page-shell min-h-screen px-4 py-10 sm:px-6"><div className="mx-auto max-w-md">
    <Link href="/" className="text-sm font-black text-white">CELL MART <span className="text-blue-400">PRO</span></Link>
    <section className="mt-10 rounded-3xl border border-white/10 bg-[#0c1525] p-6 sm:p-8">
      <p className="text-[10px] font-bold uppercase tracking-[.24em] text-blue-300">Customer account</p>
      <h1 className="mt-3 text-3xl font-black text-white">{signup ? "Create your account" : "Welcome back"}</h1>
      <div className="mt-6 grid grid-cols-2 rounded-xl bg-black/20 p-1">
        <button type="button" onClick={() => {setSignup(false);setError("");setNotice("");}} className={"rounded-lg py-2 text-sm font-semibold " + (!signup ? "bg-blue-500 text-white" : "text-slate-400")}>Sign in</button>
        <button type="button" onClick={() => {setSignup(true);setError("");setNotice("");}} className={"rounded-lg py-2 text-sm font-semibold " + (signup ? "bg-blue-500 text-white" : "text-slate-400")}>Register</button>
      </div>
      <form onSubmit={submit} className="mt-6 space-y-4">
        {signup && <label className="block text-xs font-semibold text-slate-300">Full name<input required value={name} onChange={e=>setName(e.target.value)} autoComplete="name" className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white" /></label>}
        <label className="block text-xs font-semibold text-slate-300">Email<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white" /></label>
        <label className="block text-xs font-semibold text-slate-300">Password<input required type="password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} autoComplete={signup?"new-password":"current-password"} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white" /><span className="mt-1 block text-[11px] text-slate-500">At least 8 characters.</span></label>
        {error && <p role="alert" className="rounded-xl bg-red-500/10 p-3 text-xs text-red-300">{error}</p>}
        {notice && <p role="status" className="rounded-xl bg-emerald-500/10 p-3 text-xs text-emerald-300">{notice}</p>}
        <button disabled={busy} className="w-full rounded-full bg-blue-500 px-5 py-3.5 text-sm font-bold text-white disabled:opacity-50">{busy ? "Please wait…" : signup ? "Create account" : "Sign in"}</button>
      </form>
    </section>
    <Link href="/products" className="mt-6 block text-center text-xs text-slate-400">Continue shopping</Link>
  </div></main>;
}
