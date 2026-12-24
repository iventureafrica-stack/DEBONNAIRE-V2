import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

interface AssetImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  fit?: 'cover' | 'contain';
}

export function AssetImage({
  src,
  alt,
  className = '',
  objectPosition = 'center center',
  loading = 'eager',
  decoding = 'async',
  fetchPriority = 'auto',
  fit = 'cover',
}: AssetImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#13261d] via-[#0d1c15] to-[#0a140f] text-[#c8ae7d] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Sparkles className="w-6 h-6 mb-3 opacity-60" strokeWidth={1.25} />
        <span className="text-xs tracking-[0.2em] font-light text-[#e2dacb] uppercase">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`${fit === 'contain' ? 'object-contain' : 'object-cover'} ${className}`}
      style={{ objectPosition }}
    />
  );
}
