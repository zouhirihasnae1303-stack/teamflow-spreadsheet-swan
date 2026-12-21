import { Link } from "@tanstack/react-router";
import { BellRing, History, LayoutDashboard, Menu, ScanSearch } from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";

import logoClair from "@/assets/SOUR_Logo_Couleur_FondClair.png.asset.json";
import logoMarine from "@/assets/SOUR_Logo_Couleur_FondMarine.png.asset.json";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";

const NAV = [
  { to: "/tableau-de-bord", label: "Vue d'ensemble", icon: LayoutDashboard },
  { to: "/analyse", label: "Analyse", icon: ScanSearch },
  { to: "/historique", label: "Historique", icon: History },
  { to: "/alertes", label: "Alertes", icon: BellRing },
] as const;

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Navigation principale" className="flex flex-col gap-1">
      {NAV.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          activeOptions={{ exact: true }}
          {...(onNavigate ? { onClick: onNavigate } : {})}
          className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-base font-medium text-navy-muted outline-offset-[-2px] transition-colors hover:bg-navy-raised hover:text-navy-foreground focus-visible:outline-brand-cyan data-[status=active]:bg-brand-cyan data-[status=active]:text-brand-cyan-foreground"
        >
          <item.icon className="size-5 shrink-0" aria-hidden="true" />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col gap-8 bg-navy p-6 text-navy-foreground">
      <Link
        to="/"
        {...(onNavigate ? { onClick: onNavigate } : {})}
        className="block w-36 rounded-sm focus-visible:outline-brand-cyan"
        aria-label="SOUR — Accueil"
      >
        <img src={logoMarine.url} alt="SOUR" width={144} height={33} className="h-auto w-36" />
      </Link>
      <NavLinks {...(onNavigate ? { onNavigate } : {})} />
      <div className="mt-auto flex items-center gap-3 rounded-lg border border-navy-raised p-3">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-navy-raised font-mono text-sm font-semibold text-brand-cyan">
          AD
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">Agence Démo</span>
          <span className="block text-xs text-navy-muted">3 assistants</span>
        </span>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_minmax(0,1fr)]">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-3"
      >
        Aller au contenu
      </a>
      <aside className="sticky top-0 hidden h-screen md:block">
        <SidebarBody />
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-card px-4 py-2 md:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-foreground hover:bg-secondary"
            aria-label="Ouvrir le menu"
          >
            <Menu className="size-6" aria-hidden="true" />
          </button>
          <Link to="/" aria-label="SOUR — Accueil" className="block rounded-sm p-1.5">
            <img
              src={logoClair.url}
              alt="SOUR"
              width={104}
              height={24}
              className="h-auto w-[104px]"
            />
          </Link>
        </header>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent side="left" className="w-64 border-0 bg-navy p-0 text-navy-foreground">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <SheetDescription className="sr-only">Navigation de la console SOUR</SheetDescription>
            <SidebarBody onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>

        <main id="contenu" className="mx-auto w-full max-w-[1200px] flex-1 p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
