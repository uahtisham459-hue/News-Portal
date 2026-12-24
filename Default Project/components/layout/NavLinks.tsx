"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CATEGORY_LIST } from "@/lib/feeds";

const LINKS = [
  { href: "/", label: "Home", accent: "var(--ink)" },
  ...CATEGORY_LIST.map((category) => ({
    href: `/category/${category.slug}`,
    label: category.label,
    accent: `var(--${category.slug})`,
  })),
];

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <ul className="nav">
      {LINKS.map((link) => {
        const active =
          link.href === "/"
            ? pathname === "/"
            : pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              className={`nav__link${active ? " is-active" : ""}`}
              aria-current={active ? "page" : undefined}
              style={{ "--link-accent": link.accent } as CSSProperties}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
