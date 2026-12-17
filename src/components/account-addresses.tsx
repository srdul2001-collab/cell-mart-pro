"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Address = { id:string; recipient_name:string; phone:string; line1:string; line2:string|null; city:string; district:string; postal_code:string|null; is_default:boolean };
type AddressForm = { recipient_name:string; phone:string; line1:string; line2:string; city:string; district:string; postal_code:string };
const empty:AddressForm = {recipient_name:"",phone:"",line1:"",line2:"",city:"",district:"",postal_code:""};

export default function AccountAddresses() {
  const router=useRouter();
  const [userId,setUserId]=useState(""); const [rows,setRows]=useState<Address[]>([]);
  const [form,setForm]=useState<AddressForm>(empty); const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false); const [error,setError]=useState(""); const [notice,setNotice]=useState("");

  const load = useCallback(async () => {
    const supabase=createClient();
    const auth=await supabase.auth.getUser();
    if(!auth.data.user){setUserId("");setLoading(false);return;}
    setUserId(auth.data.user.id);
    const result=await supabase.from("addresses").select("id,recipient_name,phone,line1,line2,city,district,postal_code,is_default").eq("user_id",auth.data.user.id).order("created_at",{ascending:false});
    if(result.error) setError("Could not load addresses. Please check the database setup and address permissions.");
    else setRows((result.data||[]) as Address[]);
    setLoading(false);
  },[]);
  useEffect(()=>{void load();},[load]);

  async function add(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();setBusy(true);setError("");setNotice("");
    const supabase=createClient();
    const result=await supabase.from("addresses").insert({user_id:userId,recipient_name:form.recipient_name.trim(),phone:form.phone.trim(),line1:form.line1.trim(),line2:form.line2.trim()||null,city:form.city.trim(),district:form.district.trim(),postal_code:form.postal_code.trim()||null});
    if(result.error) setError("Address could not be saved. Confirm the address table and row-level security policies are installed.");
    else {setForm(empty);setNotice("Delivery address saved.");await load();}
    setBusy(false);
  }
  async function signOut(){const supabase=createClient();await supabase.auth.signOut();router.push("/auth");router.refresh();}

  if(loading)return <p className="py-12 text-center text-sm text-slate-400">Loading account…</p>;
  if(!userId)return <section className="rounded-2xl border border-white/10 bg-[#0c1525] p-6"><h2 className="text-xl font-bold text-white">Sign in required</h2><p className="mt-2 text-sm text-slate-400">Sign in or register to save delivery addresses.</p><Link href="/auth" className="mt-5 inline-flex rounded-full bg-blue-500 px-5 py-3 text-sm font-bold text-white">Sign in / Register</Link></section>;

  const fields:[keyof AddressForm,string,boolean][]=[["recipient_name","Recipient name",true],["phone","Phone number",true],["line1","Address line 1",true],["line2","Address line 2 (optional)",false],["city","City / town",true],["district","District",true],["postal_code","Postal code (optional)",false]];
  return <div className="grid gap-6 lg:grid-cols-2">
    <section className="rounded-2xl border border-white/10 bg-[#0c1525] p-5"><div className="flex items-center justify-between"><h2 className="text-lg font-bold text-white">Saved delivery addresses</h2><button onClick={signOut} className="text-xs text-slate-400">Sign out</button></div>
      {rows.length===0?<p className="mt-5 text-sm text-slate-400">No delivery addresses saved yet.</p>:<div className="mt-4 space-y-3">{rows.map(a=><article key={a.id} className="rounded-xl border border-white/10 p-4 text-sm"><strong className="text-white">{a.recipient_name}</strong><p className="mt-2 leading-6 text-slate-300">{a.line1}{a.line2?", "+a.line2:""}, {a.city}, {a.district} District</p><p className="mt-1 text-xs text-slate-400">{a.phone}</p></article>)}</div>}
    </section>
    <section className="rounded-2xl border border-white/10 bg-[#0c1525] p-5"><h2 className="text-lg font-bold text-white">Add delivery address</h2>
      <form onSubmit={add} className="mt-4 grid gap-3 sm:grid-cols-2">{fields.map(([key,label,required])=><label key={key} className={"text-xs font-semibold text-slate-300 "+(key==="line1"||key==="line2"?"sm:col-span-2":"")}>{label}<input required={required} value={form[key]} onChange={e=>setForm(v=>({...v,[key]:e.target.value}))} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3 text-sm text-white outline-none focus:border-blue-400"/></label>)}{error&&<p role="alert" className="sm:col-span-2 text-xs text-red-300">{error}</p>}{notice&&<p role="status" className="sm:col-span-2 text-xs text-emerald-300">{notice}</p>}<button disabled={busy} className="sm:col-span-2 rounded-full bg-blue-500 px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{busy?"Saving…":"Save address"}</button></form>
    </section>
  </div>;
}
