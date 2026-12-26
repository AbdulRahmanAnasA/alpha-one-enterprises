import React, { useState } from 'react';
import { Package, Coffee, ShoppingBag, Layers, Box } from 'lucide-react';

const CATEGORY_STYLE = {
  'Bottles & Jars': { bg: 'from-sky-50 to-cyan-100', icon: Box, color: 'text-sky-600' },
  'Food Containers': { bg: 'from-emerald-50 to-teal-100', icon: Package, color: 'text-emerald-600' },
  'Carry Bags': { bg: 'from-amber-50 to-orange-100', icon: ShoppingBag, color: 'text-amber-600' },
  'Wraps & Foils': { bg: 'from-slate-100 to-zinc-200', icon: Layers, color: 'text-slate-600' },
  Disposables: { bg: 'from-violet-50 to-purple-100', icon: Coffee, color: 'text-violet-600' },
};

export default function ProductImage({ src, alt, category, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const style = CATEGORY_STYLE[category] || {
      bg: 'from-slate-100 to-slate-200',
      icon: Package,
      color: 'text-slate-500',
    };
    const Icon = style.icon;
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br ${style.bg} ${className}`}
      >
        <Icon className={`h-12 w-12 ${style.color} opacity-80`} strokeWidth={1.5} />
        <span className="mt-2 px-2 text-center text-[11px] font-medium text-slate-600">
          {category || 'Packing Material'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
