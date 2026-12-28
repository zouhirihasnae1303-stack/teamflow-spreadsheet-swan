import { Link } from "@tanstack/react-router";
import { BellRing, History, House, Menu, ScanSearch } from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";

import logoClair from "@/assets/SOUR_Logo_Couleur_FondClair.png.asset.json";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";

const NAV = [
  { to: "/tableau-de-bord", label: "Accueil", icon: House },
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
          className="relative flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] font-medium text-muted-foreground outline-offset-[-2px] transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-primary data-[status=active]:bg-secondary data-[status=active]:font-semibold data-[status=active]:text-primary data-[status=active]:before:absolute data-[status=active]:before:top-2 data-[status=active]:before:bottom-2 data-[status=active]:before:-left-3 data-[status=active]:before:w-1 data-[status=active]:before:rounded-r-full data-[status=active]:before:bg-primary"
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
    <div className="flex h-full flex-col gap-8 border-r border-border bg-card p-6 text-foreground">
      <Link
        to="/"
        {...(onNavigate ? { onClick: onNavigate } : {})}
        className="block w-32 rounded-sm focus-visible:outline-primary"
        aria-label="SOUR — Accueil"
      >
        <img src={logoClair.url} alt="SOUR" width={128} height={29} className="h-auto w-32" />
      </Link>
      <div className="flex flex-col gap-2">
        <p className="px-3 font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
          Console
        </p>
        <NavLinks {...(onNavigate ? { onNavigate } : {})} />
      </div>
      <div className="mt-auto flex items-center gap-3 rounded-lg border border-border bg-background p-3">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-navy font-mono text-sm font-semibold text-brand-cyan">
          AD
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">Agence Démo</span>
          <span className="block text-xs text-muted-foreground">3 assistants</span>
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
          <SheetContent side="left" className="w-64 border-0 bg-card p-0 text-foreground">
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
