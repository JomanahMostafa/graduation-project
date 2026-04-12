/** Small inline SVG icons — no extra icon dependency */

export function IconCloud(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" {...props}>
      <path d="M7 18a4 4 0 0 1-4-4 4 4 0 0 1 4-4h1a5 5 0 0 1 9.9 1" />
      <path d="M12 10a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z" />
    </svg>
  );
}

export function IconSupport(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" {...props}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
      <path d="M9 12h.01M15 12h.01" />
    </svg>
  );
}

export function IconLayers(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 4.08a1 1 0 0 0 0 1.83l8.58 3.08a2 2 0 0 0 1.66 0l8.58-3.08a1 1 0 0 0 0-1.83z" />
      <path d="m2.6 9.15 8.58 3.09a2 2 0 0 0 1.65 0l8.58-3.08" />
      <path d="m2.6 14.15 8.58 3.09a2 2 0 0 0 1.65 0l8.58-3.08" />
    </svg>
  );
}

export function IconChart(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" {...props}>
      <path d="M3 3v18h18" />
      <path d="M7 14v4M12 10v8M17 6v12" />
    </svg>
  );
}

export function IconPlug(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" {...props}>
      <path d="M12 22v-5" />
      <path d="M9 8V2h6v6" />
      <path d="M9 8a5 5 0 0 0 6 0" />
      <path d="M8 8h8v5a4 4 0 0 1-8 0V8Z" />
    </svg>
  );
}

export function IconMobile(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" {...props}>
      <rect x="7" y="2" width="10" height="20" rx="2" />
      <path d="M12 18h.01" />
    </svg>
  );
}

export function IconZap(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" {...props}>
      <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z" />
    </svg>
  );
}

export function IconTrending(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" {...props}>
      <path d="M22 7 13.5 15.5 8.5 10.5 2 17" />
      <path d="M16 7h6v6" />
    </svg>
  );
}

export function IconHeadset(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" {...props}>
      <path d="M3 11a9 9 0 0 1 18 0v2a3 3 0 0 1-3 3h-1a3 3 0 0 1-3-3v-2a3 3 0 0 1 3-3h1" />
      <path d="M21 12v3a4 4 0 0 1-4 4h-1" />
    </svg>
  );
}

const MAP = {
  cloud: IconCloud,
  support: IconSupport,
  layers: IconLayers,
  chart: IconChart,
  plug: IconPlug,
  mobile: IconMobile,
  zap: IconZap,
  trending: IconTrending,
  headset: IconHeadset,
};

export function FeatureIcon({ name, className }) {
  const Cmp = MAP[name] || IconLayers;
  return <Cmp className={className} aria-hidden />;
}
