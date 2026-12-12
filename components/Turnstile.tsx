import Script from "next/script";

/**
 * CAPTCHA Cloudflare Turnstile (anti-robots) pour les formulaires de connexion et d'inscription.
 * Ne s'affiche que si NEXT_PUBLIC_TURNSTILE_SITE_KEY est défini ; le widget ajoute au formulaire
 * un champ caché « cf-turnstile-response » que les server actions transmettent à Supabase Auth.
 */
export function Turnstile() {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  if (!siteKey) return null;
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />
      <div className="cf-turnstile min-h-[65px]" data-sitekey={siteKey} data-language="fr" data-theme="auto" />
    </>
  );
}
