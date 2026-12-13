import Link from "next/link";
import LoginForm from "./login-form";
export default async function LoginPage({searchParams}:{searchParams:Promise<{pending?:string;setup?:string;next?:string}>}){
 const params=await searchParams;
 return <section className="login-shell"><div><LoginForm/>{params.pending==="1"&&<p className="form-status error">This account is not yet approved for staff access. Please contact the administrator.</p>}{params.setup==="1"&&<p className="form-status error">The private staff login is awaiting database configuration.</p>}<p style={{textAlign:"center",fontSize:10,color:"#788078",marginTop:18}}><Link href="/">← Return to the hotel website</Link></p></div></section>;
}