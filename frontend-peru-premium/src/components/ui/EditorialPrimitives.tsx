import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Heart,
  MapPin,
  Maximize2,
  Mountain,
  Sparkles,
  Star,
  Timer,
  X,
} from 'lucide-react';
import { useFavorites, type SavedTravelItem } from '../../context/FavoritesContext';
import { formatPen, parseDecimal } from '../../lib/format';
import {
  EDITORIAL_SVG_PLACEHOLDER,
  extractHotelEditorialMeta,
  inferDestination,
  PERU_ASSETS,
  resolveMediaUrl,
} from '../../lib/peruCatalog';
import type { CatalogOfferDto, HotelPublicItemDto } from '../../types/api';

export const BrandLogo: React.FC<{ inverse?: boolean }> = ({ inverse = false }) => (
  <span className="inline-flex items-center gap-3 select-none group shrink-0">
    <span
      className={`w-10 h-11 rounded-lg border flex flex-col items-center justify-center shrink-0 transition-colors ${inverse
        ? 'border-[#C89B54]/50 bg-white/5 text-[#C89B54]'
        : 'border-[#B84A27]/35 bg-[#F7EAE4]/70 text-[#B84A27] group-hover:bg-[#B84A27] group-hover:text-white'
        }`}
    >
      <Mountain className="w-5 h-5 stroke-[1.7]" />
    </span>
    <span className="flex flex-col leading-none whitespace-nowrap">
      <span
        className={`text-[18px] font-bold tracking-tight ${inverse ? 'text-[#FAF7F2]' : 'text-[#12232E]'
          }`}
      >
        DMGO<span className={inverse ? 'text-[#C89B54]' : 'text-[#B84A27]'}>TRAVEL</span>
      </span>
      <span
        className={`text-[9px] font-semibold uppercase tracking-[0.2em] mt-1.5 whitespace-nowrap ${inverse ? 'text-[#FAF7F2]/65' : 'text-[#5C6B73]'
          }`}
      >
        Viajes Perú Premium
      </span>
    </span>
  </span>
);

export const GoogleMark: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={`${className} shrink-0`}>
    <path
      fill="#B84A27"
      d="M21.35 11.1H12v2.92h5.36c-.25 1.38-1.02 2.55-2.18 3.33v2.76h3.53c2.07-1.9 3.26-4.7 3.26-8.06 0-.65-.06-1.3-.18-1.95Z"
    />
    <path
      fill="#1B5E4A"
      d="M12 22c2.97 0 5.46-.98 7.28-2.66l-3.53-2.76c-.98.66-2.24 1.06-3.75 1.06-2.88 0-5.32-1.94-6.19-4.55H2.16v2.85A10.99 10.99 0 0 0 12 22Z"
    />
    <path
      fill="#C89B54"
      d="M5.81 13.09A6.6 6.6 0 0 1 5.47 11c0-.73.13-1.43.34-2.09V6.06H2.16A10.99 10.99 0 0 0 1 11c0 1.77.42 3.45 1.16 4.94l3.65-2.85Z"
    />
    <path
      fill="#12232E"
      d="M12 4.36c1.62 0 3.07.56 4.21 1.65l3.15-3.15C17.45 1.09 14.97 0 12 0A10.99 10.99 0 0 0 2.16 6.06l3.65 2.85C6.68 6.3 9.12 4.36 12 4.36Z"
    />
  </svg>
);

export const PeruPhoto: React.FC<{
  src?: string | null;
  alt: string;
  category?: 'tour' | 'package' | 'hotel' | 'room' | 'mobility';
  seedIndex?: number;
  hintText?: string;
  loading?: 'lazy' | 'eager';
  className?: string;
}> = ({
  src,
  alt,
  category = 'tour',
  seedIndex = 0,
  hintText = '',
  loading = 'lazy',
  className = '',
}) => {
    const effectiveHint = hintText || alt;
    const primarySrc = resolveMediaUrl(src, category, seedIndex, effectiveHint);
    const fallbackPhotoSrc = resolveMediaUrl(null, category, seedIndex, effectiveHint);
    const secondarySrc = primarySrc !== fallbackPhotoSrc ? fallbackPhotoSrc : PERU_ASSETS.peruHero;
    const [stage, setStage] = useState<0 | 1 | 2>(0);

    useEffect(() => {
      setStage(0);
    }, [src, category, seedIndex, effectiveHint]);

    const activeSrc =
      stage === 0 ? primarySrc : stage === 1 ? secondarySrc : EDITORIAL_SVG_PLACEHOLDER;

    const advanceFallback = () => {
      setStage((prev) => (prev < 2 ? ((prev + 1) as 1 | 2) : 2));
    };

    return (
      <img
        src={activeSrc}
        alt={alt}
        loading={loading}
        decoding="async"
        onError={advanceFallback}
        className={className}
      />
    );
  };

const STATUS_MAP: Record<string, { label: string; style: string }> = {
  pending: {
    label: 'Pendiente de Pago',
    style: 'bg-[#FBF4E4] text-[#855814] border-[#E8D2A0]',
  },
  confirmed: {
    label: 'Confirmada',
    style: 'bg-[#E7F3EE] text-[#15523F] border-[#B6DEC9]',
  },
  completed: {
    label: 'Completada',
    style: 'bg-[#EBF1F6] text-[#1D4663] border-[#C3D6E6]',
  },
  cancelled: {
    label: 'Cancelada',
    style: 'bg-[#FBECE9] text-[#8E2B17] border-[#EABCB3]',
  },
  approved: {
    label: 'Pago Aprobado',
    style: 'bg-[#E7F3EE] text-[#15523F] border-[#B6DEC9]',
  },
  succeeded: {
    label: 'Pagado',
    style: 'bg-[#E7F3EE] text-[#15523F] border-[#B6DEC9]',
  },
  unknown: {
    label: 'En Verificación Culqi',
    style: 'bg-[#FBF4E4] text-[#855814] border-[#E8D2A0]',
  },
  rejected: {
    label: 'Rechazado',
    style: 'bg-[#FBECE9] text-[#8E2B17] border-[#EABCB3]',
  },
  failed: {
    label: 'Fallido',
    style: 'bg-[#FBECE9] text-[#8E2B17] border-[#EABCB3]',
  },
  active: {
    label: 'Activo',
    style: 'bg-[#E7F3EE] text-[#15523F] border-[#B6DEC9]',
  },
  inactive: {
    label: 'Inactivo',
    style: 'bg-[#F3EDE2] text-[#5C6B73] border-[#D2C6B4]',
  },
  closed: {
    label: 'Baja Lógica',
    style: 'bg-[#FBECE9] text-[#8E2B17] border-[#EABCB3]',
  },
  ready: {
    label: 'Listo',
    style: 'bg-[#E7F3EE] text-[#15523F] border-[#B6DEC9]',
  },
  not_requested: {
    label: 'PDF no solicitado',
    style: 'bg-[#F3EDE2] text-[#5C6B73] border-[#D2C6B4]',
  },
  accepted: {
    label: 'En preparación (202)',
    style: 'bg-[#FBF4E4] text-[#855814] border-[#E8D2A0]',
  },
  processing: {
    label: 'Procesando',
    style: 'bg-[#FBF4E4] text-[#855814] border-[#E8D2A0]',
  },
  open: {
    label: 'Abierto',
    style: 'bg-[#FBF4E4] text-[#855814] border-[#E8D2A0]',
  },
  authorized: {
    label: 'Autorizado (sin abono)',
    style: 'bg-[#EBF1F6] text-[#1D4663] border-[#C3D6E6]',
  },
  executed: {
    label: 'Devolución Ejecutada',
    style: 'bg-[#E7F3EE] text-[#15523F] border-[#B6DEC9]',
  },
  resolved: {
    label: 'Resuelto',
    style: 'bg-[#E7F3EE] text-[#15523F] border-[#B6DEC9]',
  },
};

export const StatusPill: React.FC<{ status: string; size?: 'sm' | 'md' }> = ({
  status,
  size = 'md',
}) => {
  const key = (status || '').toLowerCase();
  const entry = STATUS_MAP[key] ?? {
    label: status,
    style: 'bg-[#F3EDE2] text-[#12232E] border-[#D2C6B4]',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold tracking-wide uppercase whitespace-nowrap ${size === 'sm' ? 'px-2.5 py-0.5 text-[10px]' : 'px-3 py-1 text-[10px]'
        } ${entry.style}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {entry.label}
    </span>
  );
};

export const CountdownPill: React.FC<{ deadlineIso: string }> = ({ deadlineIso }) => {
  const [remainingSec, setRemainingSec] = useState<number>(() => {
    const diff = Math.floor((new Date(deadlineIso).getTime() - Date.now()) / 1000);
    return Math.max(0, diff);
  });

  useEffect(() => {
    const update = () => {
      const diff = Math.floor((new Date(deadlineIso).getTime() - Date.now()) / 1000);
      setRemainingSec(Math.max(0, diff));
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [deadlineIso]);

  const mins = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const secs = String(remainingSec % 60).padStart(2, '0');
  const expired = remainingSec <= 0;
  const urgent = !expired && remainingSec <= 180;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-mono text-xs font-semibold tabular-nums ${
        expired
          ? 'bg-[#FBECE9] border-[#EABCB3] text-[#8E2B17]'
          : urgent
            ? 'bg-[#FBECE9] border-[#E8B4A6] text-[#8E2B17]'
            : 'bg-[#FBF4E4] border-[#E8D2A0] text-[#7A4E0D]'
      }`}
    >
      <Timer className={`w-3.5 h-3.5 ${urgent ? 'animate-pulse' : ''}`} />
      {expired ? 'Plazo vencido' : `${mins}:${secs} restantes`}
    </span>
  );
};

export const BookingStepIndicator: React.FC<{ currentStep: 1 | 2 | 3 }> = ({ currentStep }) => {
  const steps: Array<{ step: 1 | 2 | 3; label: string; shortLabel: string; subtitle: string }> = [
    {
      step: 1,
      label: 'Configura tu viaje',
      shortLabel: 'Configura',
      subtitle: 'Fecha, viajeros y hotel opcional',
    },
    {
      step: 2,
      label: 'Pago seguro en Soles',
      shortLabel: 'Pago PEN',
      subtitle: 'Tarjeta o Yape vía Culqi',
    },
    {
      step: 3,
      label: 'Confirmación inmediata',
      shortLabel: 'Confirmación',
      subtitle: 'Comprobante oficial en tu correo',
    },
  ];

  return (
    <nav
      aria-label="Progreso de reserva"
      className="rounded-2xl border border-[#E2D8C8] bg-[#FFFCF8] px-3.5 py-2.5 sm:px-6 sm:py-3.5"
    >
      <ol className="grid grid-cols-3 gap-2 sm:gap-4">
        {steps.map((item) => {
          const isCompleted = item.step < currentStep;
          const isCurrent = item.step === currentStep;
          return (
            <li
              key={item.step}
              aria-current={isCurrent ? 'step' : undefined}
              className="flex items-center gap-2 sm:gap-3 min-w-0"
            >
              <span
                className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 transition-colors ${
                  isCompleted
                    ? 'bg-[#1B5E4A] text-white'
                    : isCurrent
                      ? 'bg-[#B84A27] text-white ring-3 ring-[#F7EAE4]'
                      : 'bg-[#F3EDE2] text-[#5C6B73]'
                }`}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5" /> : item.step}
              </span>
              <div className="min-w-0">
                <p
                  className={`text-[11px] sm:text-xs font-bold truncate ${
                    isCurrent
                      ? 'text-[#12232E]'
                      : isCompleted
                        ? 'text-[#15523F]'
                        : 'text-[#5C6B73]'
                  }`}
                >
                  <span className="sm:hidden">{item.shortLabel}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                </p>
                <p className="text-[11px] text-[#5C6B73] truncate hidden md:block">
                  {item.subtitle}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export const CatalogCardSkeleton: React.FC = () => (
  <div
    aria-hidden="true"
    className="hairline-card rounded-2xl overflow-hidden flex flex-col h-full animate-pulse"
  >
    <div className="h-60 bg-[#EFE8DC]" />
    <div className="p-6 space-y-3.5 flex-1 flex flex-col">
      <div className="flex items-center justify-between">
        <div className="h-3 w-24 rounded-full bg-[#E5DDD0]" />
        <div className="h-3 w-20 rounded-full bg-[#E5DDD0]" />
      </div>
      <div className="h-6 w-4/5 rounded-lg bg-[#E5DDD0]" />
      <div className="h-3.5 w-full rounded bg-[#EFE8DC]" />
      <div className="h-3.5 w-2/3 rounded bg-[#EFE8DC] flex-1" />
      <div className="pt-4 border-t border-[#E5DDD0] flex items-end justify-between">
        <div className="space-y-1.5">
          <div className="h-2.5 w-28 rounded bg-[#EFE8DC]" />
          <div className="h-7 w-24 rounded-lg bg-[#E5DDD0]" />
        </div>
        <div className="w-10 h-10 rounded-full bg-[#EFE8DC]" />
      </div>
    </div>
  </div>
);

export const PaginationControls: React.FC<{
  page: number;
  pageSize: number;
  total: number;
  hasNext: boolean;
  onPageChange: (nextPage: number) => void;
}> = ({ page, pageSize, total, hasNext, onPageChange }) => {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= pageSize && page === 1 && !hasNext) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[#E5DDD0]">
      <span className="text-xs text-[#5C6B73]">
        Página <strong className="text-[#12232E]">{page}</strong> de{' '}
        <strong className="text-[#12232E]">{totalPages}</strong> · {total} registros
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FFFCF8] text-xs font-semibold text-[#12232E] hover:border-[#B84A27] disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Anterior
        </button>
        <button
          type="button"
          disabled={!hasNext && page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FFFCF8] text-xs font-semibold text-[#12232E] hover:border-[#B84A27] disabled:opacity-40 cursor-pointer"
        >
          Siguiente
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export const SectionEyebrow: React.FC<{ children: React.ReactNode; light?: boolean }> = ({
  children,
  light = false,
}) => (
  <span
    className={`inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] ${light ? 'text-[#C89B54]' : 'text-[#B84A27]'
      }`}
  >
    <Compass className="w-3.5 h-3.5" />
    {children}
  </span>
);

export const ExperienceCard: React.FC<{
  offer: CatalogOfferDto;
  seedIndex?: number;
  preferredStartDate?: string;
}> = ({ offer, seedIndex = 0, preferredStartDate }) => {
  const { isSaved, toggleSaved } = useFavorites();
  const baseHref = offer.type === 'package' ? `/paquetes/${offer.id}` : `/tours/${offer.id}`;
  const detailHref =
    preferredStartDate && /^\d{4}-\d{2}-\d{2}$/.test(preferredStartDate)
      ? `${baseHref}?startDate=${encodeURIComponent(preferredStartDate)}`
      : baseHref;
  const destination = offer.destinationHint || inferDestination(`${offer.name} ${offer.description}`);
  const primaryImg = offer.images.find((i) => i.isPrimary)?.url ?? offer.images[0]?.url;
  const originalNumeric = offer.originalPriceHint ? parseDecimal(offer.originalPriceHint) : 0;
  const currentNumeric = parseDecimal(offer.price);
  const hasDiscount = Boolean(offer.originalPriceHint && originalNumeric > currentNumeric);
  const discountPct =
    hasDiscount && originalNumeric > 0
      ? Math.round(((originalNumeric - currentNumeric) / originalNumeric) * 100)
      : 0;
  const saved = isSaved(offer.id);
  const savedPayload: SavedTravelItem = {
    id: offer.id,
    kind: offer.type === 'package' ? 'package' : 'tour',
    title: offer.name,
    subtitle: `${destination} · ${offer.durationDays === 1 ? 'Full Day' : `${offer.durationDays} días`}`,
    priceLabel: formatPen(offer.price),
    href: baseHref,
    imageUrl: primaryImg,
  };

  return (
    <article className="hairline-card hairline-card-hover rounded-2xl overflow-hidden flex flex-col h-full group">
      <div className="relative h-60 overflow-hidden bg-[#F3EDE2]">
        <Link to={detailHref} className="block w-full h-full">
          <PeruPhoto
            src={primaryImg}
            alt={offer.name}
            category={offer.type === 'package' ? 'package' : 'tour'}
            seedIndex={seedIndex}
            hintText={`${offer.destinationHint ?? ''} ${offer.name} ${offer.description}`}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1720]/60 via-transparent to-transparent" />

          <div className="absolute top-3.5 left-3.5 right-14 flex flex-wrap gap-1.5">
            <span className="px-2.5 py-1 rounded-full bg-[#FFFCF8]/95 text-[#12232E] text-[10px] font-bold uppercase tracking-wider shadow-sm">
              {offer.type === 'package' ? 'Paquete Turístico' : 'Tour Turístico'}
            </span>
            {offer.badgeHint && (
              <span className="px-2.5 py-1 rounded-full bg-[#B84A27] text-white text-[10px] font-bold uppercase tracking-wider shadow-sm inline-flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" />
                {offer.badgeHint}
              </span>
            )}
            {discountPct >= 5 && (
              <span className="px-2.5 py-1 rounded-full bg-[#15523F] text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
                -{discountPct}% hoy
              </span>
            )}
          </div>

          <span className="absolute bottom-3 left-3.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#FAF7F2] drop-shadow">
            <MapPin className="w-3.5 h-3.5 text-[#C89B54]" />
            {destination.toLowerCase().includes('perú')
              ? `${destination} · Ruta verificada`
              : `${destination}, Perú`}
          </span>
        </Link>

        <button
          type="button"
          onClick={() => toggleSaved(savedPayload)}
          aria-label={saved ? `Quitar ${offer.name} de guardados` : `Guardar ${offer.name}`}
          aria-pressed={saved}
          className={`absolute top-3 right-3 z-10 w-10 h-10 sm:w-9 sm:h-9 rounded-full border flex items-center justify-center shadow-sm transition-all cursor-pointer ${
            saved
              ? 'bg-[#B84A27] border-[#B84A27] text-white'
              : 'bg-[#FFFCF8]/95 border-[#E5DDD0] text-[#12232E] hover:border-[#B84A27] hover:text-[#B84A27]'
          }`}
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#5C6B73] mb-2.5">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Clock className="w-3.5 h-3.5 text-[#B84A27]" />
            {offer.durationDays === 1 ? 'Full Day · 1 día' : `${offer.durationDays} días`}
          </span>
          {offer.nextDepartureHint && (
            <span className="text-[#1B5E4A] font-semibold">{offer.nextDepartureHint}</span>
          )}
        </div>

        <Link
          to={detailHref}
          className="font-editorial text-[22px] leading-[1.18] font-medium text-[#12232E] group-hover:text-[#B84A27] transition-colors line-clamp-2"
        >
          {offer.name}
        </Link>

        <p className="text-xs text-[#5C6B73] leading-relaxed mt-2.5 line-clamp-2 flex-1">
          {offer.description}
        </p>

        <div className="mt-5 pt-4 border-t border-[#E5DDD0] flex items-end justify-between gap-3">
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-[#5C6B73]">
              Tarifa oficial por viajero
            </span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <strong className="font-editorial text-2xl font-semibold text-[#12232E] tabular-nums">
                {formatPen(offer.price)}
              </strong>
              {hasDiscount && (
                <span className="text-xs text-[#5C6B73] line-through tabular-nums">
                  {formatPen(offer.originalPriceHint)}
                </span>
              )}
            </div>
          </div>

          <Link
            to={detailHref}
            aria-label={`Explorar ${offer.name}`}
            className="w-10 h-10 rounded-full border border-[#E5DDD0] bg-[#FAF7F2] text-[#B84A27] group-hover:bg-[#B84A27] group-hover:border-[#B84A27] group-hover:text-white flex items-center justify-center transition-colors shrink-0"
          >
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </article>
  );
};

export const HotelEditorialCard: React.FC<{
  hotel: HotelPublicItemDto;
  seedIndex?: number;
}> = ({ hotel, seedIndex = 0 }) => {
  const { isSaved, toggleSaved } = useFavorites();
  const meta = extractHotelEditorialMeta(hotel);
  const primaryImg = hotel.images.find((i) => i.isPrimary)?.url ?? hotel.images[0]?.url;
  const visibleServices = hotel.services.slice(0, 4);
  const remainingServices = Math.max(0, hotel.services.length - visibleServices.length);
  const saved = isSaved(hotel.id);

  return (
    <article className="hairline-card hairline-card-hover rounded-2xl overflow-hidden flex flex-col h-full group">
      <div className="relative h-56 overflow-hidden bg-[#F3EDE2]">
        <Link to={`/hoteles/${hotel.id}`} className="block w-full h-full">
          <PeruPhoto
            src={primaryImg}
            alt={hotel.name}
            category="hotel"
            seedIndex={seedIndex}
            hintText={`${meta.destination} ${hotel.name}`}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1720]/75 via-[#0B1720]/15 to-transparent" />

          <div className="absolute top-3.5 left-3.5 right-14 flex flex-wrap items-center gap-1.5">
            {hotel.hasAvailability ? (
              <span className="px-2.5 py-1 rounded-full bg-[#E7F3EE]/95 text-[#15523F] text-[10px] font-bold uppercase tracking-wider shadow-xs">
                Disponible
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full bg-[#FBECE9]/95 text-[#8E2B17] text-[10px] font-bold uppercase tracking-wider shadow-xs">
                Sin disponibilidad
              </span>
            )}

            <span className="px-2.5 py-1 rounded-full bg-[#12232E]/88 backdrop-blur-xs text-[#F2CB88] text-[10px] font-semibold tracking-wide inline-flex items-center gap-1">
              {meta.stars ? (
                <>
                  <span
                    role="img"
                    className="inline-flex items-center gap-0.5"
                    aria-label={`${meta.stars} estrellas`}
                  >
                    {Array.from({ length: meta.stars }).map((_, sIdx) => (
                      <Star key={sIdx} className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
                    ))}
                  </span>
                  <span aria-hidden="true">·</span>
                </>
              ) : null}
              <span>{meta.categoryBadge}</span>
            </span>
          </div>

          <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2 text-[11px] font-medium text-[#FAF7F2]">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="w-3.5 h-3.5 text-[#C89B54] shrink-0" />
              <span className="truncate">{meta.proximity}</span>
            </span>
            <span className="text-[10px] text-[#FAF7F2]/80 shrink-0">{meta.destination}</span>
          </div>
        </Link>

        <button
          type="button"
          onClick={() =>
            toggleSaved({
              id: hotel.id,
              kind: 'hotel',
              title: hotel.name,
              subtitle: `${meta.destination} · ${meta.proximity}`,
              priceLabel: hotel.lowestBasePrice ? `Desde ${formatPen(hotel.lowestBasePrice)}` : 'Consultar',
              href: `/hoteles/${hotel.id}`,
              imageUrl: primaryImg,
            })
          }
          aria-label={saved ? `Quitar ${hotel.name} de guardados` : `Guardar ${hotel.name}`}
          aria-pressed={saved}
          className={`absolute top-3 right-3 z-10 w-10 h-10 sm:w-9 sm:h-9 rounded-full border flex items-center justify-center shadow-sm transition-all cursor-pointer ${
            saved
              ? 'bg-[#B84A27] border-[#B84A27] text-white'
              : 'bg-[#FFFCF8]/95 border-[#E5DDD0] text-[#12232E] hover:border-[#B84A27] hover:text-[#B84A27]'
          }`}
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-6 flex flex-col flex-1">
        <Link
          to={`/hoteles/${hotel.id}`}
          className="font-editorial text-[22px] leading-tight font-medium text-[#12232E] group-hover:text-[#B84A27] transition-colors"
        >
          {hotel.name}
        </Link>

        <p className="text-[11px] text-[#5C6B73] mt-1.5 font-medium line-clamp-1">
          {meta.location}
        </p>

        <p className="text-xs text-[#5C6B73] leading-relaxed mt-2 line-clamp-2 flex-1">
          {meta.summaryText}
        </p>

        <div className="mt-3 pt-2.5 border-t border-[#E5DDD0]/70 flex items-center justify-between gap-2 text-[11px] text-[#5C6B73]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#12232E]">
            <Clock className="w-3.5 h-3.5 text-[#1B5E4A]" />
            Check-in {meta.checkIn} · Out {meta.checkOut}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-3">
          {visibleServices.map((srv) => (
            <span
              key={srv}
              className="px-2.5 py-1 rounded-md bg-[#F3EDE2] text-[#263D4D] text-[10px] font-medium line-clamp-1"
            >
              {srv}
            </span>
          ))}
          {remainingServices > 0 && (
            <span className="px-2 py-1 rounded-md bg-[#FAF7F2] border border-[#E5DDD0] text-[#5C6B73] text-[10px] font-semibold">
              +{remainingServices} más
            </span>
          )}
        </div>

        <div className="mt-5 pt-4 border-t border-[#E5DDD0] flex items-end justify-between gap-3">
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-[#5C6B73]">
              Tarifa base más baja (24h)
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-[11px] text-[#5C6B73] font-medium">Desde</span>
              <strong className="font-editorial text-2xl font-semibold text-[#12232E] tabular-nums">
                {hotel.lowestBasePrice ? formatPen(hotel.lowestBasePrice) : 'Consultar'}
              </strong>
            </div>
          </div>

          <Link
            to={`/hoteles/${hotel.id}`}
            aria-label={`Ver detalles de ${hotel.name}`}
            className="w-10 h-10 rounded-full border border-[#E5DDD0] bg-[#FAF7F2] text-[#1B5E4A] group-hover:bg-[#1B5E4A] group-hover:border-[#1B5E4A] group-hover:text-white flex items-center justify-center transition-colors shrink-0"
          >
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </article>
  );
};

export const PhotoLightboxModal: React.FC<{
  open: boolean;
  title: string;
  images: Array<{ id?: string; url?: string | null }>;
  activeIndex: number;
  category?: 'tour' | 'package' | 'hotel' | 'room';
  hintText?: string;
  onSelectIndex: (index: number) => void;
  onClose: () => void;
}> = ({
  open,
  title,
  images,
  activeIndex,
  category = 'tour',
  hintText = '',
  onSelectIndex,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && images.length > 1) {
        onSelectIndex((activeIndex + 1) % images.length);
      }
      if (e.key === 'ArrowLeft' && images.length > 1) {
        onSelectIndex((activeIndex - 1 + images.length) % images.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, images.length, activeIndex, onSelectIndex, onClose]);

  if (!open || images.length === 0) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Galería fotográfica de ${title}`}
      className="fixed inset-0 z-50 bg-[#0B1720]/94 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="max-w-6xl w-full mx-auto flex items-center justify-between gap-4 text-[#FAF7F2]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C89B54]">
            Galería Oficial · Vista {activeIndex + 1} de {images.length}
          </p>
          <h2 className="font-editorial text-lg sm:text-2xl truncate">{title}</h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar galería"
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div
        className="relative max-w-5xl w-full mx-auto my-4 flex-1 min-h-0 flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        {images.length > 1 && (
          <button
            type="button"
            onClick={() => onSelectIndex((activeIndex - 1 + images.length) % images.length)}
            aria-label="Fotografía anterior"
            className="absolute left-2 sm:left-4 z-10 w-11 h-11 rounded-full bg-[#12232E]/85 hover:bg-[#B84A27] text-white border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <PeruPhoto
          src={images[activeIndex]?.url}
          alt={`${title} — fotografía ${activeIndex + 1}`}
          category={category}
          seedIndex={activeIndex}
          hintText={hintText || title}
          loading="eager"
          className="max-h-[72vh] max-w-full w-auto h-auto object-contain rounded-2xl shadow-2xl border border-white/10"
        />

        {images.length > 1 && (
          <button
            type="button"
            onClick={() => onSelectIndex((activeIndex + 1) % images.length)}
            aria-label="Fotografía siguiente"
            className="absolute right-2 sm:right-4 z-10 w-11 h-11 rounded-full bg-[#12232E]/85 hover:bg-[#B84A27] text-white border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {images.length > 1 && (
        <div
          className="max-w-3xl w-full mx-auto flex items-center justify-center gap-2 overflow-x-auto py-1"
          onClick={(e) => e.stopPropagation()}
        >
          {images.map((img, idx) => (
            <button
              key={img.id ?? idx}
              type="button"
              onClick={() => onSelectIndex(idx)}
              aria-label={`Ir a fotografía ${idx + 1}`}
              className={`w-16 h-12 rounded-lg overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                idx === activeIndex
                  ? 'border-[#C89B54] scale-105'
                  : 'border-white/20 opacity-60 hover:opacity-100'
              }`}
            >
              <PeruPhoto
                src={img.url}
                alt={`${title} miniatura ${idx + 1}`}
                category={category}
                seedIndex={idx}
                hintText={hintText || title}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const LightboxExpandBadge: React.FC<{ onClick: () => void; total: number }> = ({
  onClick,
  total,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#12232E]/82 hover:bg-[#12232E] backdrop-blur-md text-[11px] font-semibold text-[#FAF7F2] border border-white/15 shadow-sm transition-colors cursor-pointer"
  >
    <Maximize2 className="w-3.5 h-3.5 text-[#C89B54]" />
    Ver galería ({total})
  </button>
);
