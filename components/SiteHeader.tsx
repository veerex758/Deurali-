"use client";
import Link from "next/link";import {usePathname} from "next/navigation";import {useState} from "react";
const links=[["/","Home"],["/flights","Flights"],["/nepal-holidays","Nepal"],["/other-holidays","Other holidays"],["/about-us","About us"],["/contact","Contact"]];
export default function SiteHeader(){const path=usePathname();const[open,setOpen]=useState(false);return <>
<div className="utility-bar"><div className="container utility-inner"><span>Independent travel specialists <i/> Established 2005</span><a href="tel:+442089527061">Speak to our South Harrow team <b>0208 952 7061</b></a></div></div>
<header className="site-header"><div className="container header-inner">
<Link href="/" className="brand-lockup" aria-label="Deurali Travel home" onClick={()=>setOpen(false)}><span className="brand-symbol"><svg viewBox="0 0 104 104" aria-hidden="true"><path d="M62 5h23v52c0 26-17 43-42 43C19 100 1 82 1 59c0-25 18-43 43-43 6 0 12 1 18 4V5Z" fill="currentColor"/><path d="M62 43c-5-6-11-9-18-9-15 0-25 10-25 25s10 25 24 25 19-10 19-25V43Z" fill="var(--paper)"/></svg></span><span className="brand-type"><span className="brand-name">Deurali <b>Travel</b></span><span className="brand-tagline">wherever you fly<span>…</span></span></span></Link>
<button className={open?"menu-toggle is-open":"menu-toggle"} onClick={()=>setOpen(!open)} aria-expanded={open} aria-label={open?"Close menu":"Open menu"}><span/><span/></button>
<nav className={open?"primary-nav is-open":"primary-nav"} aria-label="Main navigation">{links.map(([href,label])=><Link key={href} href={href} onClick={()=>setOpen(false)} className={(href==="/" ? path==="/" : path.startsWith(href))?"nav-link active":"nav-link"}>{label}</Link>)}<Link href="/flights#flight-enquiry" className="nav-cta" onClick={()=>setOpen(false)}>Plan your trip <span>↗</span></Link></nav>
</div></header></>;}
