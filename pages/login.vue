<script setup lang="ts">
const { user, restore, login, message } = useMarketplace()
useHead({ title: 'ورود و ثبت‌نام | پلاک ۲' })
const register = ref(false)
const busy = ref(false)
const error = ref('')
const showPassword = ref(false)
const form = reactive({ name: '', phone: '', password: '' })
const destination = () => user.value?.role === 'ADMIN' ? '/admin' : user.value?.role === 'VENDOR' ? '/vendor' : '/account'
onMounted(async () => { await restore(); if (user.value) await navigateTo(destination()) })
async function submit() {
  busy.value = true
  error.value = ''
  try {
    await login(`/api/auth/${register.value ? 'register' : 'login'}`, register.value ? { name: form.name, phone: form.phone, password: form.password } : { phone: form.phone, password: form.password })
    await navigateTo(destination())
  } catch (e) { error.value = message(e) } finally { busy.value = false }
}
</script>

<template>
  <div class="mx-auto max-w-shell px-4 py-6 sm:px-6">
    <div class="mx-auto grid max-w-[980px] overflow-hidden rounded-[24px] border border-ui-line bg-white shadow-card lg:grid-cols-2">
      <!-- brand side -->
      <aside class="relative hidden overflow-hidden bg-ui-teal-deep p-8 text-white lg:block">
        <div class="absolute -left-24 -top-24 h-64 w-64 rounded-full border-[3px] border-dashed border-white/20 animate-ui-spin-slow" aria-hidden="true" />
        <div class="relative flex h-full flex-col">
          <SiteLogo tone="light" size="md" />
          <h2 class="mt-8 text-[24px] font-black leading-10">قطعه درست<br>برای خودروی شما</h2>
          <p class="mt-3 max-w-[320px] text-[12.5px] leading-7 text-white/75">با حساب کاربری پلاک ۲، سفارش‌ها را پیگیری کنید، سبد خرید خود را حفظ کنید و از پیشنهادهای ویژه زودتر باخبر شوید.</p>

          <ul class="mt-6 grid gap-2.5 text-[12px] font-semibold text-white/85">
            <li class="flex items-center gap-2"><span class="grid h-6 w-6 place-items-center rounded-full bg-white/15"><UiIcon name="check" :size="13" :stroke="3" /></span> پیگیری لحظه‌ای وضعیت سفارش</li>
            <li class="flex items-center gap-2"><span class="grid h-6 w-6 place-items-center rounded-full bg-white/15"><UiIcon name="check" :size="13" :stroke="3" /></span> ذخیره نشانی‌ها و اطلاعات خرید</li>
            <li class="flex items-center gap-2"><span class="grid h-6 w-6 place-items-center rounded-full bg-white/15"><UiIcon name="check" :size="13" :stroke="3" /></span> دسترسی به سوابق مرجوعی</li>
          </ul>

          <div class="mt-auto flex items-center justify-center pt-6">
            <div class="grid h-[168px] w-[168px] place-items-center rounded-full bg-white/10">
              <CarArt class="h-[140px] w-[140px]" body="#F26A1B" glass="#12312F" accent="#F5B332" road="#ffffff" />
            </div>
          </div>
        </div>
      </aside>

      <!-- form side -->
      <div class="p-5 sm:p-8">
        <div class="mb-4 flex items-center gap-2 lg:hidden">
          <SiteLogo size="sm" />
        </div>
        <h1 class="text-[19px] font-black text-ui-ink sm:text-[22px]">{{ register ? 'ایجاد حساب کاربری' : 'ورود به حساب پلاک ۲' }}</h1>
        <p class="mt-1 text-[12px] font-semibold text-ui-muted">{{ register ? 'برای ثبت سفارش و پیگیری خرید، ثبت‌نام کنید.' : 'برای مدیریت خریدها و سفارش‌ها وارد شوید.' }}</p>

        <div class="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-ui-bg p-1">
          <button type="button" class="h-9 rounded-lg text-[12.5px] font-extrabold transition-colors" :class="!register ? 'bg-white text-ui-teal-deep shadow-sm' : 'text-ui-muted'" @click="register = false; error = ''">ورود</button>
          <button type="button" class="h-9 rounded-lg text-[12.5px] font-extrabold transition-colors" :class="register ? 'bg-white text-ui-teal-deep shadow-sm' : 'text-ui-muted'" @click="register = true; error = ''">ثبت‌نام</button>
        </div>

        <form class="mt-4 grid gap-3" @submit.prevent="submit">
          <p v-if="error" class="alert-error py-2.5" role="alert">{{ error }}</p>

          <label v-if="register" class="grid gap-1.5">
            <span class="label mb-0">نام و نام خانوادگی</span>
            <input v-model="form.name" required maxlength="100" autocomplete="name" class="field" placeholder="مثلاً سارا محمدی">
          </label>

          <label class="grid gap-1.5">
            <span class="label mb-0">شماره تلفن</span>
            <input v-model="form.phone" type="tel" required autocomplete="tel" class="field text-start" dir="ltr" placeholder="09123456789">
          </label>

          <label class="grid gap-1.5">
            <span class="label mb-0">رمز عبور</span>
            <span class="relative block">
              <input v-model="form.password" :type="showPassword ? 'text' : 'password'" minlength="8" maxlength="128" required :autocomplete="register ? 'new-password' : 'current-password'" class="field pe-11 text-start" dir="ltr" placeholder="••••••••">
              <button type="button" class="absolute inset-y-0 end-2 grid w-9 place-items-center text-ui-muted hover:text-ui-ink" :aria-label="showPassword ? 'پنهان کردن رمز' : 'نمایش رمز'" @click="showPassword = !showPassword">
                <UiIcon :name="showPassword ? 'eye-off' : 'eye'" :size="16" />
              </button>
            </span>
            <span class="text-[10.5px] font-medium text-ui-subtle">حداقل ۸ نویسه</span>
          </label>

          <button type="submit" class="btn-teal btn-lg mt-1 w-full" :disabled="busy">
            {{ busy ? 'در حال بررسی…' : register ? 'ثبت‌نام و ادامه' : 'ورود' }}
            <UiIcon v-if="!busy" name="chevron-start" :size="16" />
          </button>
        </form>

        <p class="mt-3 text-center text-[11px] font-medium leading-6 text-ui-muted">
          با ورود یا ثبت‌نام، <NuxtLink to="/returns" class="font-bold text-ui-teal-deep underline">قوانین و شرایط</NuxtLink> پلاک ۲ را می‌پذیرم.
        </p>
        <p class="mt-1 text-center text-[11px] font-medium text-ui-muted">
          <NuxtLink to="/support" class="font-bold text-ui-teal-deep hover:underline">نیاز به راهنمایی دارید؟</NuxtLink>
        </p>
      </div>
    </div>
  </div>
</template>
