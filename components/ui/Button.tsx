import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

export default function Button({
  href,
  children,
  line = false,
  className = "",
}: {
  href: string;
  children: ReactNode;
  line?: boolean;
  className?: string;
}) {
  return (
    <Link href={href} className={`btn ${line ? "btn-line" : "btn-solid"} ${className}`}>
      {children}
      <ArrowUpRight size={18} strokeWidth={2.2} aria-hidden />
    </Link>
  );
}
