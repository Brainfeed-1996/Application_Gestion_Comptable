export function Footer() {
  return (
    <footer className="border-t border-border bg-background/50 py-4 text-center text-sm text-muted-foreground" role="contentinfo">
      <p>Utilisateur local · Mode local — aucun compte requis</p>
      <p className="mt-1">© {new Date().getFullYear()} Application Comptable. Tous droits réservés.</p>
    </footer>
  );
}