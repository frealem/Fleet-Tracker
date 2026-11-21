'use client';
import { useState } from "react";
import BookDispatch from '@/components/bookdispatch'

export default function CustomerDashboardPage(){

    const[isActive,setIsActive]=useState<'book'|'track'|'account'>('track')
    return(<div className="py-8">
        <div className=""><h1 className="flex items-center justify-center font-bold font-mono my-2 lg:my-6">CUSTOMER DASHBOARD</h1>
        <p className="m-3 rounded-2xl shadow-2xl shadow shadow-emerald-500 p-4 md:p-10 text-emerald-400">you can manage you activity here.If you want book for dispatch,to track what you ordered and manage your account,Everything is Setup here for our Dear customer.and you also contact manager using contact information in tracking area.</p></div>
        <div className=" flex justify-around">
<button onClick={()=>setIsActive("track")} className={`font-mono${isActive === "track" ? "text-white font-semibold border border-0 border-b-3 border-emerald-500 shadow-2xl shadow-emerald-800" :"text-white"} `}>Tracking</button>
<button onClick={()=>setIsActive("book")} className={`font-mono${isActive ==="book"?  "text-white font-semibold border border-0 border-b-3 border-emerald-500 shadow-2xl shadow-emerald-800" :"text-white"}`}>Book Now</button>
<button onClick={()=>setIsActive("account")} className={`font-mono${isActive ==="account"?  "text-white font-semibold border border-0 border-b-3 border-emerald-500 shadow-2xl shadow-emerald-800" :"text-white"}`}>Account</button>

</div>
<main>
{isActive === "track" && <div className="m-3 rounded-2xl shadow-2xl shadow shadow-emerald-500 p-4 md:p-10 text-emerald-400">Tracking</div>}
{isActive === "book" && <BookDispatch />}
{isActive === "account" && <div className="m-3 rounded-2xl shadow-2xl shadow shadow-emerald-500 p-4 md:p-10 text-emerald-400">Account</div>}    
</main>
    </div>)
}