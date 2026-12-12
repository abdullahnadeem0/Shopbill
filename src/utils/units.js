export const UNITS = [
  { value: 'pcs',    en: 'pcs',    ur: 'عدد' },
  { value: 'dozen',  en: 'dozen',  ur: 'درجن' },
  { value: 'packet', en: 'packet', ur: 'پیکٹ' },
  { value: 'kg',     en: 'kg',     ur: 'کلو' },
  { value: 'g',      en: 'g',      ur: 'گرام' },
  { value: 'liter',  en: 'liter',  ur: 'لیٹر' },
  { value: 'ml',     en: 'ml',     ur: 'ملی لیٹر' },
  { value: 'box',    en: 'box',    ur: 'ڈبہ' },
  { value: 'bag',    en: 'bag',    ur: 'بوری' },
  { value: 'bori',   en: 'bori',   ur: 'بوری' },
  { value: 'tola',   en: 'tola',   ur: 'تولہ' },
  { value: 'meter',  en: 'meter',  ur: 'میٹر' },
];

/** Get display label for a unit code */
export function unitLabel(value, language = 'en') {
  const u = UNITS.find((x) => x.value === value);
  if (!u) return value;
  return language === 'ur' ? u.ur : u.en;
}