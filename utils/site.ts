/**
 * Single source of truth for brand / contact details.
 * Fill the optional contact fields once verified — every surface that
 * renders them hides itself while they stay empty.
 */
export const SITE = {
  name: 'پلاک ۲',
  latin: 'PLUCK 2',
  tagline: 'قطعه‌ای که دقیقاً می‌خورد',
  description: 'پلاک ۲، فروشگاه آنلاین لوازم یدکی خودرو؛ قطعه درست برای خودروی شما، با ضمانت اصالت و ارسال به سراسر کشور.',
  phone: '09100282422' as string | null,
  mobile: null as string | null,
  email: null as string | null,
  address: 'تهران، میدان انقلاب، خیابان وصال شیرازی، قبل از خیابان طالقانی، کوچه شفیعی (نبش)، پلاک ۲۶، واحد ۸' as string | null,
  workingHours: null as string | null,
  instagram: null as string | null,
  coordinates: { lat: 35.704548, lng: 51.399133 },
}

export const ANNOUNCEMENTS = [
  'ارسال به سراسر کشور',
  'ضمانت اصالت کالا',
  'پرداخت در محل یا آنلاین',
]

/** Secondary navigation shown next to the category strip. */
export const HEADER_LINKS = [
  { label: 'پیشنهادهای شگفت‌انگیز', to: '/deals', accent: true },
  { label: 'پرفروش‌ترین‌ها', to: '/brands?sort=best-selling' },
  { label: 'راهنمای خرید', to: '/support' },
]

export const FOOTER_GUIDE = [
  { label: 'راهنمای خرید', to: '/support' },
  { label: 'شیوه‌های ارسال و بازگشت', to: '/returns' },
  { label: 'قوانین و مقررات', to: '/returns#terms' },
  { label: 'حریم خصوصی', to: '/returns#privacy' },
]

export const FOOTER_SUPPORT = [
  { label: 'پیگیری سفارش', to: '/account' },
  { label: 'تماس با ما', to: '/contact' },
  { label: 'درباره پلاک ۲', to: '/support#about' },
  { label: 'پیشنهادهای شگفت‌انگیز', to: '/deals' },
]

/** Trust strip used on the landing page and in the footer. */
export const TRUST_POINTS = [
  { icon: 'shield', title: 'ضمانت اصالت کالا', text: 'تأمین از واردکنندگان و برندهای معتبر بازار' },
  { icon: 'truck', title: 'ارسال به سراسر کشور', text: 'ارسال سریع تهران و پست پیشتاز برای شهرها' },
  { icon: 'refresh', title: 'امکان مرجوعی', text: 'بررسی و بازگشت کالا تا ۷ روز پس از تحویل' },
  { icon: 'headset', title: 'پشتیبانی تخصصی', text: 'راهنمایی برای انتخاب قطعه سازگار با خودرو' },
]
