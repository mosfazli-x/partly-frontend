<script setup lang="ts">
const { user } = useMarketplace()
const accountPath = computed(() => user.value ? '/account' : '/login')
const sections = [
  { id: 'before', title: 'پیش از سفارش', text: 'نام دقیق، کد فنی و سازگاری قطعه با خودروی خود را بررسی کنید. نبود اطلاعات سازگاری به معنی تضمین تطبیق نیست. برای اطمینان، از فیلتر «خودروی من» یا صفحه سازگاری کالا استفاده کنید.' },
  { id: 'delivery', title: 'تحویل کالا', text: 'بسته‌بندی و مشخصات کالا را هنگام دریافت بررسی کنید. در صورت آسیب ظاهری یا مغایرت، پیش از نصب یا استفاده، تصویر بسته‌بندی، کالا و برچسب آن را نگه دارید.' },
  { id: 'return', title: 'درخواست مرجوعی', text: 'شماره سفارش، کد کالا و شرح مغایرت برای بررسی لازم است. کالای نصب‌شده یا استفاده‌شده قابل بازگشت نیست. مهلت بررسی درخواست تا ۷ روز پس از تحویل است.' },
  { id: 'cancel', title: 'لغو و پرداخت', text: 'پرداخت این نسخه در محل است. لغو سفارش پیش از ارسال توسط مدیر یا فروشنده انجام می‌شود و موجودی اقلام لغوشده به انبار بازمی‌گردد. هیچ مبلغی از طریق درگاه اینترنتی دریافت نمی‌شود.' },
]
useHead({ title: 'شرایط خرید و مرجوعی | پلاک ۲' })
</script>

<template>
  <div>
    <section class="bg-ui-teal-deep py-8 text-white lg:py-10">
      <div class="mx-auto max-w-shell px-4 sm:px-6">
        <nav class="mb-2 flex items-center gap-1 text-[11.5px] font-semibold text-white/60" aria-label="مسیر صفحه">
          <NuxtLink to="/" class="hover:text-white">خانه</NuxtLink>
          <span>/</span>
          <span class="text-white">قوانین و شرایط</span>
        </nav>
        <h1 class="text-[22px] font-black sm:text-[28px]">شرایط خرید و مرجوعی</h1>
        <p class="mt-2 max-w-[560px] text-[12.5px] leading-7 text-white/75">قواعد ثبت سفارش، ارسال، بازگشت کالا و حریم خصوصی در پلاک ۲.</p>
      </div>
    </section>

    <div class="mx-auto grid max-w-shell gap-3 px-4 py-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_260px]">
      <article class="panel p-4 lg:p-6">
        <section v-for="section in sections" :id="section.id" :key="section.id" class="border-b border-ui-hair py-3 first:pt-0 last:border-0 last:pb-0">
          <h2 class="text-[14px] font-black text-ui-ink">{{ section.title }}</h2>
          <p class="mt-1 text-[12px] leading-7 text-ui-muted">{{ section.text }}</p>
        </section>

        <section id="terms" class="mt-4 border-t border-ui-hair pt-4">
          <h2 class="text-[14px] font-black text-ui-ink">قوانین و مقررات</h2>
          <ul class="mt-1 grid gap-1.5 text-[12px] leading-7 text-ui-muted">
            <li class="flex gap-2"><span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ui-teal" /> ثبت سفارش به معنی پذیرش قیمت و مشخصات نمایش‌داده‌شده در همان لحظه است.</li>
            <li class="flex gap-2"><span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ui-teal" /> در صورت تغییر قیمت یا اتمام موجودی، سفارش پیش از ارسال لغو و به شما اطلاع داده می‌شود.</li>
            <li class="flex gap-2"><span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ui-teal" /> تصاویر کالاها ممکن است با بسته‌بندی سازنده تفاوت جزئی داشته باشد.</li>
          </ul>
        </section>

        <section id="privacy" class="mt-4 border-t border-ui-hair pt-4">
          <h2 class="text-[14px] font-black text-ui-ink">حریم خصوصی</h2>
          <p class="mt-1 text-[12px] leading-7 text-ui-muted">
            اطلاعات شما (نام، تلفن، نشانی و کد پستی) فقط برای پردازش سفارش و ارسال کالا استفاده می‌شود و در اختیار فروشنده همان سفارش قرار می‌گیرد. ورود به حساب با کد نشست امن انجام می‌شود و رمز عبور به‌صورت هش‌شده نگهداری می‌شود.
          </p>
        </section>
      </article>

      <aside class="panel h-fit p-4 lg:sticky lg:top-[176px]">
        <h2 class="text-[12.5px] font-black text-ui-ink">دسترسی سریع</h2>
        <ul class="mt-2 grid gap-1">
          <li v-for="section in sections" :key="'nav-' + section.id">
            <a :href="`#${section.id}`" class="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-[11.5px] font-bold text-ui-ink hover:bg-ui-bg hover:text-ui-teal-deep">
              {{ section.title }}
              <UiIcon name="chevron-start" :size="13" class="text-ui-subtle" />
            </a>
          </li>
          <li>
            <a href="#terms" class="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-[11.5px] font-bold text-ui-ink hover:bg-ui-bg hover:text-ui-teal-deep">قوانین و مقررات <UiIcon name="chevron-start" :size="13" class="text-ui-subtle" /></a>
          </li>
        </ul>
        <NuxtLink :to="accountPath" class="btn-soft btn-md mt-3 w-full">مشاهده سفارش‌های من</NuxtLink>
      </aside>
    </div>
  </div>
</template>
