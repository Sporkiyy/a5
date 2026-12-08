const SUPERSCRIPT: Record<string, string> = {
  '-': '⁻',
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

/** Writes 6.2e-7 as "6.2 × 10⁻⁷" so very large/small numbers stay readable. */
function scientific(n: number): string {
  const [mantissa, exponent] = n.toExponential(3).split('e');
  const exp = String(Number(exponent))
    .split('')
    .map((ch) => SUPERSCRIPT[ch] ?? ch)
    .join('');
  return `${Number(mantissa)} × 10${exp}`;
}

/**
 * Numbers >= 1 keep up to `fractionDigits` decimals; numbers below 1 keep
 * 4 significant digits so tiny values (0.000621 mi) don't round to 0.
 */
export function formatAmount(n: number, fractionDigits = 4): string {
  if (!Number.isFinite(n)) return '—';
  const abs = Math.abs(n);
  if (abs === 0) return '0';
  if (abs >= 1e15 || abs < 1e-6) return scientific(n);
  if (abs >= 1) {
    return n.toLocaleString('en-US', { maximumFractionDigits: fractionDigits });
  }
  return n.toLocaleString('en-US', { maximumSignificantDigits: 4 });
}
