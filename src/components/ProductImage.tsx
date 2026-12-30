import { useState } from 'react';
import { Shield } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  title: string;
  className?: string;
}

export function ProductImage({ src, alt, title, className = '' }: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex aspect-[4/3] w-full flex-col items-center justify-center bg-[#EFECE5] p-6 text-center text-[#525752] ${className}`}
      >
        <Shield className="mb-2 h-7 w-7 text-[#1F3028]/50" aria-hidden="true" />
        <p className="font-display text-sm font-semibold text-[#181B18]">{title}</p>
        <p className="mt-1 text-xs">Studio image unavailable</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`aspect-[4/3] w-full object-cover ${className}`}
    />
  );
}
