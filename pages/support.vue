<script setup lang="ts">
const steps = [
  { title: 'انتخاب خودرو و قطعه', text: 'در فروشگاه، برند و مدل خودرو را انتخاب کنید تا فقط قطعات سازگار نمایش داده شود. مشخصات و فهرست خودروهای سازگار در صفحه کالا آمده است.' },
  { title: 'بررسی سبد خرید', text: 'تعداد موردنیاز را مشخص کنید. موجودی و قیمت نهایی هنگام ثبت سفارش توسط سرور بررسی و محاسبه می‌شود.' },
  { title: 'اطلاعات گیرنده', text: 'وارد حساب شوید، نشانی کامل، شماره تماس و کد پستی ۱۰ رقمی را وارد کنید. در این نسخه پرداخت در محل انجام می‌شود.' },
  { title: 'پیگیری سفارش', text: 'پس از ثبت، شماره سفارش و وضعیت هر کالا در حساب کاربری قابل مشاهده است. سفارش‌های چندفروشنده ممکن است جداگانه آماده شوند.' },
]
const faqs = [
  { q: 'چرا کالای فروشگاه من در کاتالوگ نیست؟', a: 'فروشنده باید تأیید شده باشد و کالا نیز پس از بررسی مدیر فعال شود. وضعیت بررسی در پنل فروشنده نمایش داده می‌شود.' },
  { q: 'پرداخت اینترنتی فعال است؟', a: 'در این نسخه فقط سفارش با پرداخت در محل ثبت می‌شود و درگاه بانکی متصل نیست.' },
  { q: 'چطور سفارش‌هایم را ببینم؟', a: 'از حساب کاربری، بخش سفارش‌ها، وضعیت و اقلام هر سفارش را مشاهده می‌کنید.' },
  { q: 'اگر قطعه با خودروی من سازگار نباشد چه کنم؟', a: 'پیش از نصب با پشتیبانی تماس بگیرید و از امکان بازگشت کالا استفاده کنید. کالای نصب‌شده قابل بازگشت نیست.' },
]
useHead({ title: 'راهنمای خرید | پلاک ۲' })
</script>

<template>
  <div>
    <section class="bg-ui-teal-deep py-8 text-white lg:py-10">
      <div class="mx-auto flex max-w-shell flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
        <div>
          <nav class="mb-2 flex items-center gap-1 text-[11.5px] font-semibold text-white/60" aria-label="مسیر صفحه">
            <NuxtLink to="/" class="hover:text-white">خانه</NuxtLink>
            <span>/</span>
            <span class="text-white">راهنمای خرید</span>
          </nav>
          <h1 class="text-[22px] font-black sm:text-[28px]">چطور از پلاک ۲ خرید کنم؟</h1>
          <p class="mt-2 max-w-[540px] text-[12.5px] leading-7 text-white/75">چهار قدم ساده تا سفارش قطعه سازگار با خودروی شما.</p>
        </div>
        <NuxtLink to="/brands" class="btn-white btn-md">شروع خرید</NuxtLink>
      </div>
    </section>

    <div class="mx-auto max-w-shell px-4 py-5 sm:px-6">
      <section class="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4" aria-label="مراحل خرید">
        <article v-for="(step, index) in steps" :key="step.title" class="panel p-3.5">
          <span class="grid h-9 w-9 place-items-center rounded-xl bg-ui-teal-soft text-[13px] font-black text-ui-teal-deep">{{ (index + 1).toLocaleString('fa-IR') }}</span>
          <h2 class="mt-2 text-[13px] font-extrabold text-ui-ink">{{ step.title }}</h2>
          <p class="mt-1 text-[11.5px] leading-6 text-ui-muted">{{ step.text }}</p>
        </article>
      </section>

      <section id="about" class="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div class="panel p-4 lg:p-5">
          <h2 class="text-[15px] font-black text-ui-ink">پرسش‌های رایج</h2>
          <details v-for="faq in faqs" :key="faq.q" class="group border-b border-ui-hair py-2.5 last:border-0">
            <summary class="flex cursor-pointer list-none items-center justify-between gap-2 text-[12.5px] font-extrabold text-ui-ink">
              {{ faq.q }}
              <UiIcon name="chevron-down" :size="15" class="shrink-0 text-ui-subtle transition-transform group-open:rotate-180" />
            </summary>
            <p class="mt-1.5 text-[11.5px] leading-6 text-ui-muted">{{ faq.a }}</p>
          </details>
        </div>

        <aside class="panel p-4">
          <h2 class="text-[13px] font-black text-ui-ink">درباره پلاک ۲</h2>
          <p class="mt-1.5 text-[11.5px] leading-6 text-ui-muted">{{ SITE.description }}</p>
          <ul class="mt-3 grid gap-1.5">
            <li v-for="point in TRUST_POINTS" :key="point.title" class="flex items-center gap-2 text-[11.5px] font-bold text-ui-ink">
              <span class="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-ui-teal-soft text-ui-teal-deep"><UiIcon :name="point.icon" :size="15" /></span>
              {{ point.title }}
            </li>
          </ul>
          <NuxtLink to="/contact" class="btn-outline btn-md mt-3 w-full">تماس با پشتیبانی</NuxtLink>
        </aside>
      </section>
    </div>
  </div>
</template>
