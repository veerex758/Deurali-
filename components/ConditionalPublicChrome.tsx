"use client";

import { usePathname } from "next/navigation";

export default function ConditionalPublicChrome({ children }: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname() ?? "/";
  if (pathname.startsWith("/admin") || pathname.startsWith("/login") || pathname.startsWith("/auth") || pathname.startsWith("/novavoyage")) {
    return null;
  }
  return <>{children}</>;
}
