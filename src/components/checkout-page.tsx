"use client";

import Link from "next/link";
import { useEffect,useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart-provider";
import { createClient } from "@/lib/supabase/client";

type Address={id:string;recipient_name:string;phone:string;line1:string;line2:string|null;city:string;district:string};
const money=(n:number)=>new Intl.NumberFormat("en-LK",{style:"currency",currency:"LKR",maximumFractionDigits:0}).format(n);

export default function CheckoutPage(){
 const router=useRouter();const {items,ready,clearCart}=useCart();
 const [addresses,setAddresses]=useState<Address[]>([]);const [addressId,setAddressId]=useState("");
 const [note,setNote]=useState("");const [signedIn,setSignedIn]=useState(false);const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 useEffect(()=>{(async()=>{const supabase=createClient();const auth=await supabase.auth.getUser();if(!auth.data.user){setLoading(false);return;}setSignedIn(true);const result=await supabase.from("addresses").select("id,recipient_name,phone,line1,line2,city,district").eq("user_id",auth.data.user.id).order("created_at",{ascending:false});const list=(result.data||[]) as Address[];setAddresses(list);setAddressId(list[0]?.id||"");if(result.error)setError("Could not load your addresses. Check your account settings.");setLoading(false);})();},[]);
 async function placeOrder(){setBusy(true);setError("");try{const response=await fetch("/api/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({address_id:addressId,items:items.map(item=>({product_id:item.id,quantity:item.quantity})),customer_note:note})});const result=await response.json();if(!response.ok)throw new Error(result.error||"Could not place order.");clearCart();router.push("/checkout/success?order="+encodeURIComponent(result.order?.order_number||""));}catch(e){setError(e instanceof Error?e.message:"Could not place order. Please try again.");}finally{setBusy(false);}}
 if(!ready||loading)return <p className="py-16 text-center text-sm text-slate-400">Preparing secure checkout…</p>;
 if(!signedIn)return <section className="rounded-2xl border border-white/10 bg-[#0c1525] p-6"><h2 className="text-xl font-bold text-white">Sign in to continue</h2><p className="mt-2 text-sm text-slate-400">Your cart will remain saved on this device.</p><Link href="/auth" className="mt-5 inline-flex rounded-full bg-blue-500 px-5 py-3 text-sm font-bold text-white">Sign in / Register</Link></section>;
 if(items.length===0)return <section className="rounded-2xl border border-white/10 bg-[#0c1525] p-6"><h2 className="text-xl font-bold text-white">Your cart is empty</h2><Link href="/products" className="mt-4 inline-flex text-sm text-cyan-300">Browse products</Link></section>;
 const subtotal=items.reduce((sum,item)=>sum+item.price*item.quantity,0);
 return <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
  <section className="rounded-2xl border border-white/10 bg-[#0c1525] p-5"><h2 className="text-lg font-bold text-white">Delivery address</h2>
   {addresses.length===0?<div className="mt-4"><p className="text-sm text-slate-400">Add a delivery address before placing your order.</p><Link href="/account" className="mt-4 inline-flex rounded-full bg-blue-500 px-5 py-3 text-sm font-bold text-white">Add address</Link></div>:<><div className="mt-4 space-y-3">{addresses.map(a=><label key={a.id} className={"block cursor-pointer rounded-xl border p-4 "+(addressId===a.id?"border-blue-400 bg-blue-500/10":"border-white/10")}><span className="flex gap-3"><input type="radio" name="address" checked={addressId===a.id} onChange={()=>setAddressId(a.id)}/><span><strong className="text-sm text-white">{a.recipient_name} · {a.phone}</strong><span className="mt-1 block text-xs leading-5 text-slate-400">{a.line1}{a.line2?", "+a.line2:""}, {a.city}, {a.district} District</span></span></span></label>)}</div><Link href="/account" className="mt-4 inline-block text-xs text-cyan-300">Manage addresses</Link></>}
   <label className="mt-6 block text-xs font-semibold text-slate-300">Order note (optional)<textarea value={note} onChange={e=>setNote(e.target.value)} maxLength={500} rows={3} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 p-3 text-sm text-white"/></label>
  </section>
  <aside className="h-fit rounded-2xl border border-white/10 bg-[#0c1525] p-5"><h2 className="text-lg font-bold text-white">Order summary</h2><div className="mt-4 space-y-3">{items.map(i=><div key={i.id} className="flex justify-between gap-3 text-xs"><span className="text-slate-300">{i.name} × {i.quantity}</span><span className="whitespace-nowrap text-white">{money(i.price*i.quantity)}</span></div>)}</div><div className="my-4 border-t border-white/10"/><div className="flex justify-between text-sm"><span className="text-slate-400">Subtotal</span><strong className="text-white">{money(subtotal)}</strong></div><p className="mt-2 text-xs text-slate-500">Delivery fee is confirmed by the secure order service.</p>{error&&<p role="alert" className="mt-4 text-xs text-red-300">{error}</p>}<button onClick={placeOrder} disabled={busy||!addressId||addresses.length===0} className="mt-5 w-full rounded-full bg-blue-500 px-5 py-3.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">{busy?"Placing order…":"Place order"}</button><p className="mt-3 text-[11px] leading-5 text-slate-500">Prices, availability and stock are rechecked securely before the order is accepted.</p></aside>
 </div>;
}
