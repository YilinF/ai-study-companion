"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const steps = [
  ["/", "Start"],
  ["/chats", "Choose chats"],
  ["/review", "Review draft"],
  ["/progress", "Progress"],
  ["/results", "Results"],
  ["/quality", "Quality"],
] as const;

export function Nav() {
  const path = usePathname();
  return (
    <nav aria-label="Steps" className="flex flex-wrap gap-1 text-sm">
      {steps.map(([href, label]) => (
        <Link
          key={href}
          href={href}
          aria-current={path === href ? "page" : undefined}
          className={`rounded-md px-3 py-1.5 ${path === href ? "bg-gray-900 text-white" : "text-gray-600 hover:bg-gray-100"}`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
