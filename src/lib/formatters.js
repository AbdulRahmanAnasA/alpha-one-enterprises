export function formatINR(amount, { decimals = 2 } = {}) {
  const num = Number(amount || 0);
  const hasDecimals = decimals > 0 && Math.abs(num - Math.round(num)) > 0.001;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : decimals === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatINRCompact(amount) {
  const num = Number(amount || 0);
  const isWhole = Math.abs(num - Math.round(num)) < 0.001;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatDateTime(isoString) {
  if (!isoString) return '-';
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export function unitShort(unit) {
  const map = {
    piece: 'pc',
    pieces: 'pcs',
    pack: 'pk',
    roll: 'roll',
    box: 'box',
    kg: 'kg',
  };
  return map[(unit || '').toLowerCase()] || unit || 'pc';
}

export function unitPlural(unit) {
  const map = {
    piece: 'pcs',
    pack: 'packs',
    roll: 'rolls',
    box: 'boxes',
    kg: 'kg',
  };
  return map[(unit || '').toLowerCase()] || `${unit}s`;
}

/**
 * Resolves the effective unit price for a line item.
 * pricingMode: 'auto' | 'retail' | 'wholesale'
 */
export function resolveLinePricing(product, qty, pricingMode = 'auto') {
  const retail = Number(product.retail_price || 0);
  const wholesale = Number(product.wholesale_price || 0);
  const moq = Number(product.min_wholesale_qty || 1);
  const quantity = Math.max(0, Number(qty || 0));

  let isWholesale = false;
  if (pricingMode === 'wholesale') {
    isWholesale = true;
  } else if (pricingMode === 'retail') {
    isWholesale = false;
  } else {
    isWholesale = quantity >= moq;
  }

  const unitPrice = isWholesale ? wholesale : retail;
  const lineTotal = round2(unitPrice * quantity);
  const gstRate = Number(product.gst_rate ?? 18);
  const lineGst = round2((lineTotal * gstRate) / 100);
  const savings = isWholesale ? round2((retail - wholesale) * quantity) : 0;
  const qtyToWholesale = pricingMode === 'auto' && quantity < moq ? moq - quantity : 0;

  return {
    unitPrice,
    lineTotal,
    gstRate,
    lineGst,
    isWholesale,
    savings,
    qtyToWholesale,
  };
}

export function calculateOrderTotals(items, pricingMode = 'auto') {
  let subtotal = 0;
  let gstAmount = 0;
  let totalSavings = 0;

  const computedItems = items.map((entry) => {
    const product = entry.product || entry;
    const qty = Number(entry.qty || 0);
    const pricing = resolveLinePricing(product, qty, pricingMode);
    subtotal += pricing.lineTotal;
    gstAmount += pricing.lineGst;
    totalSavings += pricing.savings;

    return {
      product,
      product_id: product.id,
      product_name: product.name,
      unit: product.unit,
      qty,
      ...pricing,
    };
  });

  subtotal = round2(subtotal);
  gstAmount = round2(gstAmount);
  const cgstAmount = round2(gstAmount / 2);
  const sgstAmount = round2(gstAmount - cgstAmount);
  const totalAmount = round2(subtotal + gstAmount);

  return {
    items: computedItems,
    subtotal,
    gstAmount,
    cgstAmount,
    sgstAmount,
    totalAmount,
    totalSavings: round2(totalSavings),
  };
}

export function generateInvoiceNo(source = 'online') {
  const prefix = source === 'online' ? 'AOE-ON' : 'AOE-POS';
  const rand = Math.floor(1000 + Math.random() * 9000);
  const timeSuffix = String(Date.now()).slice(-3);
  return `${prefix}-${rand}${timeSuffix}`;
}

export function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

export function getStockStatus(stockQty) {
  const qty = Number(stockQty || 0);
  if (qty <= 0) {
    return {
      label: 'Out of Stock',
      tone: 'out',
      classes: 'bg-rose-50 text-rose-700 border-rose-200',
    };
  }
  if (qty <= 75) {
    return {
      label: `Low Stock: ${qty}`,
      tone: 'low',
      classes: 'bg-amber-50 text-amber-700 border-amber-200',
    };
  }
  return {
    label: `In Stock: ${qty.toLocaleString('en-IN')}`,
    tone: 'in',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
}
