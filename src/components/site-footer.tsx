import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background/50">
      <div className="container grid grid-cols-2 gap-8 py-12 md:grid-cols-4">
        <div className="col-span-2 md:col-span-1">
          <div className="font-display text-lg font-bold">
            Esports<span className="text-primary">Arena</span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Tournaments, auctions and live scoring for every esport.
          </p>
        </div>
        <FooterCol title="Compete">
          <FooterLink href="/tournaments">Tournaments</FooterLink>
          <FooterLink href="/games">Games</FooterLink>
          <FooterLink href="/teams">Teams</FooterLink>
          <FooterLink href="/auctions">Auctions</FooterLink>
        </FooterCol>
        <FooterCol title="Players">
          <FooterLink href="/leaderboards">Leaderboards</FooterLink>
          <FooterLink href="/feed">Activity Feed</FooterLink>
          <FooterLink href="/dashboard">Dashboard</FooterLink>
        </FooterCol>
        <FooterCol title="Company">
          <FooterLink href="/about">About</FooterLink>
          <FooterLink href="/terms">Terms</FooterLink>
          <FooterLink href="/privacy">Privacy</FooterLink>
        </FooterCol>
      </div>
      <div className="border-t border-border">
        <div className="container py-4 text-xs text-muted-foreground">
          © {new Date().getFullYear()} Esports Arena. Built by ESDS.
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-3 text-sm font-semibold">{title}</div>
      <ul className="space-y-2">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-sm text-muted-foreground hover:text-foreground">
        {children}
      </Link>
    </li>
  );
}
