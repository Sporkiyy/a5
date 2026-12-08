import { formatAmount } from './format';

export interface UnitOption {
  id: string;
  label: string;
  symbol: string;
  /** Optional <optgroup> heading, e.g. "Metric". */
  group?: string;
}

export type MeasureKind = 'length' | 'mass' | 'temperature' | 'volume' | 'speed';

export interface MeasureUnit extends UnitOption {
  /** How many base units one of this unit is (base = m, kg, L, m/s). */
  factor: number;
}

export interface MeasureCategory {
  id: MeasureKind;
  label: string;
  /** Tiny tag shown on the category chip. */
  tag: string;
  units: MeasureUnit[];
  defaultFrom: string;
  defaultTo: string;
}

export const CATEGORIES: readonly MeasureCategory[] = [
  {
    id: 'length',
    label: 'Length',
    tag: 'm',
    defaultFrom: 'in',
    defaultTo: 'cm',
    units: [
      { id: 'mm', label: 'Millimeters', symbol: 'mm', factor: 0.001, group: 'Metric' },
      { id: 'cm', label: 'Centimeters', symbol: 'cm', factor: 0.01, group: 'Metric' },
      { id: 'm', label: 'Meters', symbol: 'm', factor: 1, group: 'Metric' },
      { id: 'km', label: 'Kilometers', symbol: 'km', factor: 1000, group: 'Metric' },
      { id: 'in', label: 'Inches', symbol: 'in', factor: 0.0254, group: 'US / Imperial' },
      { id: 'ft', label: 'Feet', symbol: 'ft', factor: 0.3048, group: 'US / Imperial' },
      { id: 'yd', label: 'Yards', symbol: 'yd', factor: 0.9144, group: 'US / Imperial' },
      { id: 'mi', label: 'Miles', symbol: 'mi', factor: 1609.344, group: 'US / Imperial' },
      { id: 'nmi', label: 'Nautical miles', symbol: 'nmi', factor: 1852, group: 'Nautical' },
    ],
  },
  {
    id: 'mass',
    label: 'Mass',
    tag: 'kg',
    defaultFrom: 'lb',
    defaultTo: 'kg',
    units: [
      { id: 'mg', label: 'Milligrams', symbol: 'mg', factor: 0.000001, group: 'Metric' },
      { id: 'g', label: 'Grams', symbol: 'g', factor: 0.001, group: 'Metric' },
      { id: 'kg', label: 'Kilograms', symbol: 'kg', factor: 1, group: 'Metric' },
      { id: 't', label: 'Metric tons', symbol: 't', factor: 1000, group: 'Metric' },
      { id: 'oz', label: 'Ounces', symbol: 'oz', factor: 0.028349523125, group: 'US / Imperial' },
      { id: 'lb', label: 'Pounds', symbol: 'lb', factor: 0.45359237, group: 'US / Imperial' },
      { id: 'st', label: 'Stone', symbol: 'st', factor: 6.35029318, group: 'US / Imperial' },
      { id: 'ton', label: 'US tons', symbol: 'ton', factor: 907.18474, group: 'US / Imperial' },
    ],
  },
  {
    id: 'temperature',
    label: 'Temperature',
    tag: '°',
    defaultFrom: 'f',
    defaultTo: 'c',
    // Temperature isn't a simple multiply, so `factor` is unused (see convertMeasure).
    units: [
      { id: 'c', label: 'Celsius', symbol: '°C', factor: 1 },
      { id: 'f', label: 'Fahrenheit', symbol: '°F', factor: 1 },
      { id: 'k', label: 'Kelvin', symbol: 'K', factor: 1 },
    ],
  },
  {
    id: 'volume',
    label: 'Volume',
    tag: 'L',
    defaultFrom: 'cup',
    defaultTo: 'ml',
    units: [
      { id: 'ml', label: 'Milliliters', symbol: 'mL', factor: 0.001, group: 'Metric' },
      { id: 'l', label: 'Liters', symbol: 'L', factor: 1, group: 'Metric' },
      { id: 'm3', label: 'Cubic meters', symbol: 'm³', factor: 1000, group: 'Metric' },
      { id: 'tsp', label: 'Teaspoons', symbol: 'tsp', factor: 0.00492892159375, group: 'US customary' },
      { id: 'tbsp', label: 'Tablespoons', symbol: 'tbsp', factor: 0.01478676478125, group: 'US customary' },
      { id: 'floz', label: 'Fluid ounces', symbol: 'fl oz', factor: 0.0295735295625, group: 'US customary' },
      { id: 'cup', label: 'Cups', symbol: 'cup', factor: 0.2365882365, group: 'US customary' },
      { id: 'pt', label: 'Pints', symbol: 'pt', factor: 0.473176473, group: 'US customary' },
      { id: 'qt', label: 'Quarts', symbol: 'qt', factor: 0.946352946, group: 'US customary' },
      { id: 'gal', label: 'Gallons', symbol: 'gal', factor: 3.785411784, group: 'US customary' },
    ],
  },
  {
    id: 'speed',
    label: 'Speed',
    tag: 'km/h',
    defaultFrom: 'mph',
    defaultTo: 'kmh',
    units: [
      { id: 'ms', label: 'Meters per second', symbol: 'm/s', factor: 1, group: 'Metric' },
      { id: 'kmh', label: 'Kilometers per hour', symbol: 'km/h', factor: 1 / 3.6, group: 'Metric' },
      { id: 'mph', label: 'Miles per hour', symbol: 'mph', factor: 0.44704, group: 'US / Imperial' },
      { id: 'fts', label: 'Feet per second', symbol: 'ft/s', factor: 0.3048, group: 'US / Imperial' },
      { id: 'kn', label: 'Knots', symbol: 'kn', factor: 1852 / 3600, group: 'Nautical' },
    ],
  },
];

export const MEASURE_LABELS: readonly string[] = CATEGORIES.map((c) => c.label);

export function categoryById(id: string): MeasureCategory {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

function toKelvin(value: number, unit: string): number {
  if (unit === 'c') return value + 273.15;
  if (unit === 'f') return ((value - 32) * 5) / 9 + 273.15;
  return value;
}

function fromKelvin(kelvin: number, unit: string): number {
  if (unit === 'c') return kelvin - 273.15;
  if (unit === 'f') return ((kelvin - 273.15) * 9) / 5 + 32;
  return kelvin;
}

export function convertMeasure(
  category: MeasureCategory,
  value: number,
  from: string,
  to: string,
): number | null {
  if (from === to) return value;
  if (category.id === 'temperature') return fromKelvin(toKelvin(value, from), to);

  const a = category.units.find((u) => u.id === from);
  const b = category.units.find((u) => u.id === to);
  if (!a || !b) return null;
  return (value * a.factor) / b.factor;
}

const TEMPERATURE_FORMULAS: Record<string, string> = {
  'c>f': '°F = °C × 1.8 + 32',
  'f>c': '°C = (°F − 32) ÷ 1.8',
  'c>k': 'K = °C + 273.15',
  'k>c': '°C = K − 273.15',
  'f>k': 'K = (°F − 32) ÷ 1.8 + 273.15',
  'k>f': '°F = (K − 273.15) × 1.8 + 32',
};

/** One-line explanation of the current conversion ("1 in = 2.54 cm"). */
export function describeMeasure(category: MeasureCategory, from: string, to: string): string {
  if (from === to) return 'Same unit on both sides. Pick a different “To” unit.';
  if (category.id === 'temperature') return TEMPERATURE_FORMULAS[`${from}>${to}`] ?? '';

  const a = category.units.find((u) => u.id === from);
  const b = category.units.find((u) => u.id === to);
  if (!a || !b) return '';
  return `1 ${a.symbol} = ${formatAmount(a.factor / b.factor, 6)} ${b.symbol}`;
}

export function isBelowAbsoluteZero(value: number, unit: string): boolean {
  return toKelvin(value, unit) < 0;
}
