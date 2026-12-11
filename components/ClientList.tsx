"use client";

import { useLanguage } from "@/lib/i18n";

// Other clients and projects without a card. Names that already have a card in
// lib/projects.ts do not go here. No url = name only, no link.
const clients = [
  { name: "Taller Multidisciplinar",       url: "https://tallermulti.mx" },
  { name: "Grupo Ruz",                     url: "https://gruporuz.com.mx" },
  { name: "Eliot Channel",                 url: "https://ec.argand.mx" },
  { name: "Eliot Media",                   url: "https://em.argand.mx" },
  { name: "Innout Casa Productora",        url: "https://innoutshoots.com" },
  { name: "Shanti Casa Productora" }, // sin liga hasta que el sitio esté arriba
  { name: "INK PR" }, // sin liga: inkpr.com.mx ahora es otro sitio
  { name: "Melding.tv",                    url: "https://melding.tv" },
  { name: "Prieto Estudio",                url: "https://estudioprieto.mx" },
  { name: "Divots Sportsbar",              url: "https://divots.mx" },
  { name: "VicoverPro",                    url: "https://vicoverpro.com" },
  { name: "Mochilas Truzt",                url: "https://truzt.com.mx" },
  { name: "Glis Packaging",                url: "https://glismx.com" },
  { name: "Pablo Navajas · Nelly Mercado", url: "https://pablonavajas.com" },
  { name: "Ariel Rojo · Nelly Mercado",    url: "https://arielrojo.com" },
  { name: "Peek Toys",                     url: "https://peektoys.com" },
  { name: "Casa de Kids",                  url: "https://casadekids.org" },
];

interface Props {
  // true on the home page, where the scroll-reveal animation is active
  reveal?: boolean;
}

export default function ClientList({ reveal = false }: Props) {
  const { t } = useLanguage();
  const fade = reveal ? "reveal " : "";

  return (
    <>
      <p
        className={`${fade}mb-6 font-mono text-sm tracking-widest`}
        style={{ color: "rgba(245,158,11,0.5)", fontFamily: "var(--font-space-mono), monospace" }}
      >
        {t("clients.tag")}
      </p>
      <div className={`${fade}flex flex-wrap gap-2`}>
        {clients.map((client) => {
          const className = "font-mono text-sm";
          const style = {
            color: "rgba(224,230,236,0.35)",
            border: "1px solid rgba(245,158,11,0.08)",
            padding: "6px 14px",
            borderRadius: "2px",
            fontFamily: "var(--font-space-mono), monospace",
            textDecoration: "none",
          };
          return client.url ? (
            <a
              key={client.name}
              href={client.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`${className} transition-all duration-200 hover:text-cyan-400 hover:border-cyan-400`}
              style={style}
            >
              {client.name}
            </a>
          ) : (
            <span key={client.name} className={className} style={style}>
              {client.name}
            </span>
          );
        })}
      </div>
    </>
  );
}
