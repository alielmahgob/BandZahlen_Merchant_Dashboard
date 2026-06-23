export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-xl font-black text-white ring-1 ring-white/20">
        B
      </div>
      {!compact && (
        <div className="leading-tight">
          <p className="text-base font-black tracking-tight text-white">BandZahlen</p>
          <p className="text-xs font-semibold text-white/60">Merchant Console</p>
        </div>
      )}
    </div>
  );
}
