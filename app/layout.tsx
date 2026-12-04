import type { Metadata } from "next";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ChatLauncher from "@/components/ChatLauncher";
export const metadata:Metadata={
 title:{default:"Deurali Travel | Wherever You Fly",template:"%s | Deurali Travel"},
 description:"Independent travel specialists established in 2005, with a focus on Nepal flights and personal support for international travel enquiries. Based in South Harrow, London.",
 robots:{index:false,follow:false},
 openGraph:{title:"Deurali Travel | Wherever You Fly",description:"Personal travel support for Nepal flights and international travel enquiries.",type:"website",locale:"en_GB"}
};
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="en-GB"><body><div className="site-shell"><SiteHeader/><main>{children}</main><SiteFooter/><ChatLauncher/></div></body></html>;
}
