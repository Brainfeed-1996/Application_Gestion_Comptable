export function Footer() {
  return (
    <footer className="border-t border-border bg-background/50 px-4 py-2 text-center text-xs text-muted-foreground" role="contentinfo">
      <p>Utilisateur local · Mode local — aucun compte requis · © {new Date().getFullYear()} Application Comptable. Tous droits réservés.</p>
    </footer>
  );
}
