import { useEffect, useMemo, useRef, useState } from 'react';

// The one hydrated island (client:visible): catalog filters, per-card image
// slider, and fullscreen lightbox. Everything else on the page is zero-JS.

export interface VehicleImage {
  src: string;
  srcSet?: string;
  alt: string;
}

export interface Vehicle {
  id: string;
  title: string;
  marca: string;
  year: number;
  km: number;
  fuel: string;
  transmission: string;
  price: string | null;
  featured: boolean;
  sold: boolean;
  images: VehicleImage[];
}

interface Props {
  vehicles: Vehicle[];
  whatsapp: string; // digits only, e.g. 5491150062962
}

const ALL = 'todas';

function waLink(whatsapp: string, v: Vehicle): string {
  const text = `Hola, me interesa el ${v.title} (${v.year}).`;
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`;
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-current">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.8 1-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3 0-.2 0-.3-.1-.5l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.4.1-.7.3-.2.2-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.8 2.7 4.3 3.8.6.3 1.1.4 1.4.5.6.2 1.2.2 1.6.1.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2l-.3-.3Z" />
    </svg>
  );
}

function Placeholder({ title }: { title: string }) {
  return (
    <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 bg-brand/10 text-brand">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-10 w-10 fill-current opacity-60">
        <path d="M5 11 6.5 6.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11h1a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-1v1a1 1 0 0 1-2 0v-1H7v1a1 1 0 0 1-2 0v-1H4a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1h1Zm2.1 0h9.8l-1.2-3.5a.5.5 0 0 0-.5-.3H8.8a.5.5 0 0 0-.5.3L7.1 11ZM7 15.5a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4Zm10 0a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4Z" />
      </svg>
      <span className="px-4 text-center text-xs font-semibold opacity-70">
        Fotos próximamente — {title}
      </span>
    </div>
  );
}

function CardSlider({
  vehicle,
  onOpen,
}: {
  vehicle: Vehicle;
  onOpen: (index: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  if (vehicle.images.length === 0) return <Placeholder title={vehicle.title} />;

  const onScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    setActive(Math.round(el.scrollLeft / el.clientWidth));
  };

  return (
    <div className="relative">
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="no-scrollbar flex aspect-[4/3] w-full snap-x snap-mandatory overflow-x-auto"
      >
        {vehicle.images.map((img, i) => (
          <button
            key={img.src}
            type="button"
            onClick={() => onOpen(i)}
            className="h-full w-full flex-none snap-center"
            aria-label={`Ampliar foto ${i + 1} de ${vehicle.title}`}
          >
            <img
              src={img.src}
              srcSet={img.srcSet}
              sizes="(min-width: 1024px) 350px, 100vw"
              alt={img.alt}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </button>
        ))}
      </div>
      {vehicle.images.length > 1 && (
        <div className="pointer-events-none absolute bottom-2 left-0 right-0 flex justify-center gap-1.5">
          {vehicle.images.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 w-1.5 rounded-pill ${i === active ? 'bg-surface-subtle' : 'bg-surface-subtle/50'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function Lightbox({
  vehicle,
  startIndex,
  onClose,
}: {
  vehicle: Vehicle;
  startIndex: number;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(startIndex);

  useEffect(() => {
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  useEffect(() => {
    const el = trackRef.current;
    if (el) el.scrollLeft = startIndex * el.clientWidth;
  }, [startIndex]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Fotos de ${vehicle.title}`}
      className="fixed inset-0 z-50 flex flex-col bg-brand/95"
      onClick={onClose}
    >
      <div className="flex items-center justify-between p-4 text-surface-subtle">
        <p className="font-semibold">{vehicle.title}</p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Cerrar galería"
          className="rounded-pill bg-surface-subtle/20 px-4 py-2 text-xl font-bold"
        >
          ✕
        </button>
      </div>
      <div
        ref={trackRef}
        onClick={(e) => e.stopPropagation()}
        onScroll={() => {
          const el = trackRef.current;
          if (el) setActive(Math.round(el.scrollLeft / el.clientWidth));
        }}
        className="no-scrollbar flex flex-1 snap-x snap-mandatory overflow-x-auto"
      >
        {vehicle.images.map((img) => (
          <figure key={img.src} className="flex h-full w-full flex-none snap-center items-center justify-center p-2">
            <img
              src={img.src}
              srcSet={img.srcSet}
              sizes="100vw"
              alt={img.alt}
              className="max-h-full max-w-full object-contain"
            />
          </figure>
        ))}
      </div>
      <p className="p-4 text-center text-sm text-surface-subtle/80">
        {active + 1} / {vehicle.images.length}
      </p>
    </div>
  );
}

export default function CatalogIsland({ vehicles, whatsapp }: Props) {
  const [search, setSearch] = useState('');
  const [marca, setMarca] = useState(ALL);
  const [caja, setCaja] = useState(ALL);
  const [combustible, setCombustible] = useState(ALL);
  const years = vehicles.map((v) => v.year);
  const minYear = Math.min(...years);
  const maxYear = Math.max(...years);
  const [yearFrom, setYearFrom] = useState(minYear);
  const [yearTo, setYearTo] = useState(maxYear);
  const [lightbox, setLightbox] = useState<{ vehicle: Vehicle; index: number } | null>(null);

  const marcas = useMemo(
    () => [...new Set(vehicles.map((v) => v.marca))].sort((a, b) => a.localeCompare(b)),
    [vehicles]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vehicles
      .filter(
        (v) =>
          (marca === ALL || v.marca === marca) &&
          (caja === ALL || v.transmission === caja) &&
          (combustible === ALL || v.fuel === combustible) &&
          v.year >= yearFrom &&
          v.year <= yearTo &&
          (q === '' || v.title.toLowerCase().includes(q))
      )
      .sort(
        (a, b) =>
          Number(a.sold) - Number(b.sold) ||
          Number(b.featured) - Number(a.featured) ||
          a.title.localeCompare(b.title)
      );
  }, [vehicles, search, marca, caja, combustible, yearFrom, yearTo]);

  const selectCls =
    'rounded-pill border border-ink-soft/30 bg-surface-subtle px-3 py-2 text-sm font-semibold text-brand';

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar (ej: Gol, Duster…)"
          aria-label="Buscar en el catálogo"
          className="w-full rounded-pill border border-ink-soft/30 bg-surface-subtle px-4 py-2 text-sm sm:w-64"
        />
        <select value={marca} onChange={(e) => setMarca(e.target.value)} aria-label="Filtrar por marca" className={selectCls}>
          <option value={ALL}>Marca: todas</option>
          {marcas.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <select value={caja} onChange={(e) => setCaja(e.target.value)} aria-label="Filtrar por caja" className={selectCls}>
          <option value={ALL}>Caja: todas</option>
          <option value="manual">Manual</option>
          <option value="automática">Automática</option>
        </select>
        <select
          value={combustible}
          onChange={(e) => setCombustible(e.target.value)}
          aria-label="Filtrar por combustible"
          className={selectCls}
        >
          <option value={ALL}>Combustible: todos</option>
          <option value="nafta">Nafta</option>
          <option value="diesel">Diesel</option>
          <option value="gnc">GNC</option>
        </select>
        <label className="flex items-center gap-2 text-sm font-semibold text-brand">
          Año
          <select value={yearFrom} onChange={(e) => setYearFrom(Number(e.target.value))} aria-label="Año desde" className={selectCls}>
            {years
              .filter((y, i, arr) => arr.indexOf(y) === i)
              .sort()
              .map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
          </select>
          –
          <select value={yearTo} onChange={(e) => setYearTo(Number(e.target.value))} aria-label="Año hasta" className={selectCls}>
            {years
              .filter((y, i, arr) => arr.indexOf(y) === i)
              .sort()
              .map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
          </select>
        </label>
      </div>

      {filtered.length === 0 ? (
        <p className="py-12 text-center text-ink-soft">
          No encontramos autos con esos filtros. Probá ampliar la búsqueda o{' '}
          <a
            href={`https://wa.me/${whatsapp}?text=${encodeURIComponent('Hola, busco un auto que no veo en el catálogo.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-accent underline underline-offset-4"
          >
            consultanos por WhatsApp
          </a>
          .
        </p>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((v) => (
            <article key={v.id} className="relative flex flex-col overflow-hidden rounded-card bg-surface-subtle shadow-sm">
              {v.sold && (
                <span className="absolute left-3 top-3 z-10 rounded-pill bg-accent px-3 py-1 text-xs font-bold text-surface-subtle">
                  VENDIDO
                </span>
              )}
              {v.featured && !v.sold && (
                <span className="absolute left-3 top-3 z-10 rounded-pill bg-brand px-3 py-1 text-xs font-bold text-surface-subtle">
                  Destacado
                </span>
              )}
              <CardSlider vehicle={v} onOpen={(index) => setLightbox({ vehicle: v, index })} />
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-lg font-bold text-brand">
                  {v.title} <span className="font-semibold text-ink-soft">({v.year})</span>
                </h3>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-ink-soft">
                  <div>
                    <dt className="inline font-semibold text-brand">Precio: </dt>
                    <dd className="inline font-bold text-accent">{v.price ?? 'Consultar precio'}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-brand">Km: </dt>
                    <dd className="inline">{v.km.toLocaleString('es-AR')}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-brand">Combustible: </dt>
                    <dd className="inline capitalize">{v.fuel}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-brand">Caja: </dt>
                    <dd className="inline capitalize">{v.transmission}</dd>
                  </div>
                </dl>
                <a
                  href={waLink(whatsapp, v)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 flex items-center justify-center gap-2 rounded-pill bg-accent px-6 py-3 font-semibold text-surface-subtle"
                >
                  <WhatsAppIcon />
                  Consultar por WhatsApp
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      {lightbox && lightbox.vehicle.images.length > 0 && (
        <Lightbox
          vehicle={lightbox.vehicle}
          startIndex={lightbox.index}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}
