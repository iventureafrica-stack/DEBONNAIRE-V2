interface FragranceMonogramPlateProps {
  brand: string;
  name: string;
  subtitle?: string;
  compact?: boolean;
}

export function FragranceMonogramPlate({
  brand,
  name,
  subtitle,
  compact = false,
}: FragranceMonogramPlateProps) {
  const words = brand.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ0-9\s&]/g, '').trim().split(/\s+/);
  const monogram =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : brand.slice(0, 2).toUpperCase();

  if (compact) {
    return (
      <div className="w-full h-full bg-[#efe8db] border border-[#ddd1be] flex items-center justify-center text-[#4d1128]">
        <span className="font-serif text-[17px] font-medium tracking-[0.06em]">
          {monogram}
        </span>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-gradient-to-b from-[#f6f1e8] via-[#f1eadf] to-[#e8dfd0] flex flex-col items-center justify-between p-5 sm:p-6 text-center select-none">
      {/* Delicate apothecary double hairline border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 border border-[#4d1128]/16"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[17px] border border-[#c8ae7d]/35"
      />

      {/* Top house caption */}
      <p className="relative z-10 pt-3 text-[9px] sm:text-[9.5px] font-medium tracking-[0.22em] uppercase text-[#756764] line-clamp-1 max-w-[82%]">
        {brand}
      </p>

      {/* Stylized minimalist bottle cap & crest silhouette */}
      <div className="relative z-10 flex flex-col items-center my-auto px-3">
        <span
          aria-hidden="true"
          className="block w-6 h-2 bg-[#4d1128]/80 rounded-t-[2px] mb-[2px]"
        />
        <span
          aria-hidden="true"
          className="block w-3 h-1.5 bg-[#c8ae7d]/80 mb-2"
        />
        <div className="w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-full border border-[#4d1128]/25 bg-[#fbf9f5]/85 flex items-center justify-center shadow-[0_6px_20px_rgba(77,17,40,0.06)]">
          <span className="font-serif text-[25px] sm:text-[28px] font-medium tracking-[0.04em] text-[#4d1128]">
            {monogram}
          </span>
        </div>
        <p className="mt-3.5 font-serif text-[14px] sm:text-[15.5px] font-medium leading-snug text-[#231117] line-clamp-2 max-w-[18ch]">
          {name}
        </p>
      </div>

      {/* Bottom subtitle */}
      <p className="relative z-10 pb-3 text-[9.5px] font-light tracking-[0.08em] text-[#6d5f5b] line-clamp-1 max-w-[82%]">
        {subtitle || 'Fine Fragrance'}
      </p>
    </div>
  );
}
