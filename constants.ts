export const IRANIAN_MANUFACTURERS = ['ایران خودرو', 'سایپا'];
export const IMPORTED_MANUFACTURERS = ['تویوتا', 'هیوندای', 'کیا'];
export const VEHICLE_MANUFACTURERS = [...IRANIAN_MANUFACTURERS, ...IMPORTED_MANUFACTURERS];

export const VEHICLE_MODELS: { [key: string]: string[] } = {
  'ایران خودرو': ['پژو ۲۰۶', 'پژو ۴۰۵', 'پژو پارس', 'سمند', 'دنا', 'رانا'],
  'سایپا': ['تیبا', 'پراید', 'کوییک', 'ساینا'],
  'تویوتا': ['کرولا', 'کمری', 'RAV4', 'لندکروز'],
  'هیوندای': ['سوناتا', 'النترا', 'سانتافه', 'توسان'],
  'کیا': ['اپتیما', 'سراتو', 'اسپورتیج', 'سورنتو'],
};

const shamsiYears = [];
for (let year = 1404; year >= 1380; year--) {
  shamsiYears.push(year.toString());
}
export const VEHICLE_YEARS = shamsiYears;

const currentGregorianYear = new Date().getFullYear();
export const GREGORIAN_VEHICLE_YEARS = Array.from({ length: 25 }, (_, i) => (currentGregorianYear - i).toString());

export const VEHICLE_COLORS = [
  'سفید',
  'مشکی',
  'نقره‌ای',
  'خاکستری',
  'نوک مدادی',
  'قرمز',
  'آبی',
  'سبز',
  'زرد',
  'بژ',
];

export const CITIES = ['تهران', 'مشهد', 'اصفهان'];

// New constants for Date of Birth
export const DOB_DAYS = Array.from({ length: 31 }, (_, i) => (i + 1).toString());
export const DOB_MONTHS = Array.from({ length: 12 }, (_, i) => (i + 1).toString());

// Calculate Shamsi years for a reasonable driver age range (18-70)
const SHAMSI_OFFSET = 621; // Approximate conversion from Gregorian to Shamsi
const maxBirthYearGregorian = currentGregorianYear - 18;
const minBirthYearGregorian = currentGregorianYear - 70;
const maxBirthYearShamsi = maxBirthYearGregorian - SHAMSI_OFFSET;
const minBirthYearShamsi = minBirthYearGregorian - SHAMSI_OFFSET;

export const DOB_YEARS = Array.from({ length: maxBirthYearShamsi - minBirthYearShamsi + 1 }, (_, i) => (maxBirthYearShamsi - i).toString());

export const isPersianLeapYear = (year: number): boolean => {
  // A common algorithm for determining Persian leap years.
  // The cycle of 33 years includes years where the remainder of division by 33 is one of these numbers.
  const remainders = [1, 5, 9, 13, 17, 22, 26, 30];
  return remainders.includes(year % 33);
};


export const PLATE_LETTERS = [
    "الف", "ب", "پ", "ت", "ث", "ج", "چ", "ح", "خ", "د", "ذ", "ر", "ز", "ژ", "س", "ش", "ص", "ض", "ط", "ظ", "ع", "غ", "ف", "ق", "ک", "گ", "ل", "م", "ن", "و", "ه", "ی"
];