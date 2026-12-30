"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Contact, LayoutDashboard, Network, Truck, Users } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";

const workspace = {
  title: "Workspace",
  links: [
    { href: "/", label: "Overview", icon: LayoutDashboard },
    { href: "/organization", label: "Organization", icon: Building2 },
    { href: "/divisions", label: "Divisions", icon: Network },
  ],
};

const business = {
  title: "Business",
  links: [
    { href: "/clients", label: "Clients", icon: Contact },
    { href: "/suppliers", label: "Suppliers", icon: Truck },
  ],
};

const administration = {
  title: "Administration",
  links: [{ href: "/admin/users", label: "Users", icon: Users }],
};

export default function Sidebar({ onNavigate }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const sections = user?.is_org_admin
    ? [workspace, business, administration]
    : [workspace, business];

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-navy-900 px-4 py-6 text-slate-300">
      <Link href="/" onClick={onNavigate} className="mb-8 block">
        <span className="flex h-16 items-center justify-center p-2">
          <Image
            src="/pulsecore_logo.webp"
            alt="PulseCore Technologies"
            width={208}
            height={48}
            priority
            className="h-full w-full object-contain"
          />
        </span>
        <span className="mt-2 block text-center text-xs font-semibold tracking-[0.3em] text-accent">
          ERP
        </span>
      </Link>

      <nav aria-label="Main">
        {sections.map((section) => (
          <div key={section.title} className="mb-4">
            <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              {section.title}
            </p>
            {section.links.map(({ href, label, icon: Icon }) => {
              const active =
                href === "/" ? pathname === "/" : pathname.startsWith(href);

              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`mb-1 flex items-center gap-3 rounded-lg px-3 py-2 transition-colors ${
                    active
                      ? "bg-navy-800 text-accent"
                      : "hover:bg-navy-800 hover:text-white"
                  }`}
                >
                  <Icon size={18} />
                  {label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    </div>
  );
}