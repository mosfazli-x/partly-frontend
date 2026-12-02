<script setup lang="ts">
/**
 * Chrome for the management console (/admin, /vendor, /account).
 * The storefront header, footer and tab bar are dropped on purpose: this is a
 * dedicated workspace with its own identity, quick actions and account menu.
 */
const route = useRoute()
const { user, logout } = useMarketplace()
const menu = ref(false)
const menuRoot = ref<HTMLElement | null>(null)

const ROLE_LABEL: Record<string, string> = { ADMIN: 'مدیر سایت', VENDOR: 'فروشنده', CUSTOMER: 'خریدار' }
const ROLE_TONE: Record<string, string> = { ADMIN: 'is-admin', VENDOR: 'is-vendor', CUSTOMER: 'is-customer' }

const workspaceKey = computed(() => String(route.params.workspace || ''))
const workspaceLabel = computed(() => {
  if (workspaceKey.value === 'admin') return 'کنسول مدیریت'
  if (workspaceKey.value === 'vendor') return 'کنسول فروشنده'
  return 'حساب کاربری'
})
const workspaceHint = computed(() => {
  if (workspaceKey.value === 'admin') return 'کنترل کامل بازار'
  if (workspaceKey.value === 'vendor') return 'فروش و کالاها'
  return 'سفارش‌ها و اطلاعات'
})
const roleLabel = computed(() => ROLE_LABEL[user.value?.role] || 'کاربر')
const roleTone = computed(() => ROLE_TONE[user.value?.role] || 'is-customer')
const displayName = computed(() => user.value?.shopName || user.value?.name || 'کاربر')
const initials = computed(() => initialsOf(displayName.value))

function onOutside(event: Event) {
  if (!menu.value) return
  if (menuRoot.value && !menuRoot.value.contains(event.target as Node)) menu.value = false
}
function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') menu.value = false
}
onMounted(() => {
  document.addEventListener('pointerdown', onOutside)
  document.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onOutside)
  document.removeEventListener('keydown', onKeydown)
})
watch(() => route.fullPath, () => { menu.value = false })
</script>

<template>
  <div class="min-h-screen bg-ui-bg" data-console>
    <span class="mg-topline-gradient" aria-hidden="true" />

    <header class="mg-topbar">
      <div class="mx-auto flex h-16 w-full max-w-[1500px] items-center gap-3 px-3 sm:px-5">
        <SiteLogo size="sm" />

        <span class="mg-topbar-divider hidden sm:block" aria-hidden="true" />

        <div class="mg-workspace">
          <span class="mg-workspace-icon">
            <UiIcon name="layers" :size="15" :stroke="1.9" />
          </span>
          <span class="hidden min-w-0 sm:block">
            <span class="mg-workspace-title">{{ workspaceLabel }}</span>
            <span class="mg-workspace-hint">{{ workspaceHint }}</span>
          </span>
        </div>

        <div class="ms-auto flex items-center gap-1.5">
          <NuxtLink to="/catalog" class="mg-btn is-sm hidden sm:inline-flex">
            <UiIcon name="store" :size="14" />
            فروشگاه
          </NuxtLink>

          <span class="mg-topbar-divider hidden sm:block" aria-hidden="true" />

          <div ref="menuRoot" class="relative">
            <button
              type="button"
              class="mg-user"
              :aria-expanded="menu"
              aria-haspopup="menu"
              aria-label="منوی حساب کاربری"
              @click="menu = !menu"
            >
              <span class="mg-user-avatar">{{ initials }}</span>
              <span class="hidden text-start md:block">
                <span class="mg-user-name">{{ displayName }}</span>
                <span class="mg-user-role">{{ roleLabel }}</span>
              </span>
              <UiIcon name="chevron-down" :size="13" class="mg-user-caret" :class="{ 'is-open': menu }" />
            </button>

            <transition name="mg-menu">
              <div v-if="menu" class="mg-menu" role="menu">
                <div class="mg-menu-head">
                  <span class="mg-user-avatar is-lg">{{ initials }}</span>
                  <span class="min-w-0">
                    <span class="mg-menu-name">{{ user?.name || 'کاربر' }}</span>
                    <span class="mg-menu-phone" dir="ltr">{{ user?.phone }}</span>
                  </span>
                  <span class="mg-menu-role" :class="roleTone">{{ roleLabel }}</span>
                </div>

                <div class="mg-menu-body">
                  <NuxtLink to="/account" class="mg-menu-item" role="menuitem">
                    <UiIcon name="grid" :size="16" />
                    پیشخوان من
                  </NuxtLink>
                  <NuxtLink to="/account?tab=profile" class="mg-menu-item" role="menuitem">
                    <UiIcon name="settings" :size="16" />
                    اطلاعات حساب
                  </NuxtLink>
                  <NuxtLink to="/support" class="mg-menu-item" role="menuitem">
                    <UiIcon name="headset" :size="16" />
                    پشتیبانی
                  </NuxtLink>
                </div>

                <div class="mg-menu-foot">
                  <button type="button" class="mg-menu-item is-danger" role="menuitem" @click="logout">
                    <UiIcon name="logout" :size="16" />
                    خروج از حساب
                  </button>
                </div>
              </div>
            </transition>
          </div>
        </div>
      </div>
    </header>

    <div class="mx-auto w-full max-w-[1500px] px-3 pb-16 pt-4 sm:px-5 sm:pt-5">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.mg-topline-gradient {
  position: fixed;
  inset-inline: 0;
  top: 0;
  z-index: 50;
  height: 3px;
  background: linear-gradient(90deg, rgb(var(--c-teal-deep)), rgb(var(--c-teal)) 45%, rgb(var(--c-orange)));
}

.mg-topbar {
  position: sticky;
  top: 0;
  z-index: 40;
  border-bottom: 1px solid rgb(var(--c-line));
  background: rgba(255, 255, 255, .86);
  backdrop-filter: blur(18px) saturate(140%);
}
.mg-topbar-divider { width: 1px; height: 26px; background: rgb(var(--c-line)); }

.mg-workspace {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
  padding-inline: 4px;
}
.mg-workspace-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 34px;
  height: 34px;
  border-radius: 11px;
  background: rgb(var(--c-teal-wash));
  color: rgb(var(--c-teal-deep));
  border: 1px solid rgb(var(--c-teal-soft));
}
.mg-workspace-title { display: block; font-size: 12.5px; font-weight: 900; line-height: 1.4; color: rgb(var(--c-ink)); }
.mg-workspace-hint { display: block; font-size: 10px; font-weight: 600; line-height: 1.5; color: rgb(var(--c-muted)); }

.mg-user {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 4px 8px 4px 4px;
  border: 1px solid rgb(var(--c-line));
  border-radius: 999px;
  background: #fff;
  transition: border-color .16s, background .16s;
}
.mg-user:hover { border-color: rgb(var(--c-teal-soft)); background: rgb(var(--c-teal-wash)); }
.mg-user-avatar {
  display: grid;
  place-items: center;
  flex: none;
  width: 34px;
  height: 34px;
  border-radius: 999px;
  background: linear-gradient(140deg, rgb(var(--c-teal)), rgb(var(--c-teal-deep)));
  color: #fff;
  font-size: 11.5px;
  font-weight: 900;
  letter-spacing: .02em;
}
.mg-user-avatar.is-lg { width: 40px; height: 40px; border-radius: 13px; font-size: 13px; }
.mg-user-name { display: block; max-width: 148px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 800; line-height: 1.4; color: rgb(var(--c-ink)); }
.mg-user-role { display: block; font-size: 10px; font-weight: 600; line-height: 1.4; color: rgb(var(--c-muted)); }
.mg-user-caret { color: rgb(var(--c-subtle)); transition: transform .18s; }
.mg-user-caret.is-open { transform: rotate(180deg); }

.mg-menu {
  position: absolute;
  inset-inline-end: 0;
  top: calc(100% + 8px);
  z-index: 60;
  width: 262px;
  overflow: hidden;
  border: 1px solid rgb(var(--c-line));
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 26px 60px -28px rgba(14, 38, 36, .5);
}
.mg-menu-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 13px 11px;
  border-bottom: 1px solid rgb(var(--c-hair));
  background: linear-gradient(160deg, rgb(var(--c-teal-wash)), #fff 70%);
}
.mg-menu-name { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; font-weight: 900; color: rgb(var(--c-ink)); }
.mg-menu-phone { display: block; margin-top: 1px; font-size: 10.5px; font-weight: 600; color: rgb(var(--c-muted)); }
.mg-menu-role {
  margin-inline-start: auto;
  flex: none;
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding-inline: 7px;
  border-radius: 999px;
  font-size: 9.5px;
  font-weight: 800;
}
.mg-menu-role.is-admin { background: rgb(var(--c-teal-soft)); color: rgb(var(--c-teal-deep)); }
.mg-menu-role.is-vendor { background: rgb(var(--c-violet-soft)); color: rgb(var(--c-violet)); }
.mg-menu-role.is-customer { background: rgb(var(--c-blue-soft)); color: rgb(var(--c-blue)); }

.mg-menu-body { padding: 6px; }
.mg-menu-foot { padding: 6px; border-top: 1px solid rgb(var(--c-hair)); }
.mg-menu-item {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 8px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  padding: 8px 9px;
  color: rgb(var(--c-ink));
  font-size: 12px;
  font-weight: 700;
  text-align: start;
  transition: background .15s, color .15s;
}
.mg-menu-item:hover { background: rgb(var(--c-bg)); color: rgb(var(--c-teal-deep)); }
.mg-menu-item.is-danger { color: rgb(var(--c-coral)); }
.mg-menu-item.is-danger:hover { background: rgb(var(--c-coral-soft)); color: rgb(var(--c-coral)); }

.mg-menu-enter-active, .mg-menu-leave-active { transition: opacity .16s ease, transform .16s ease; }
.mg-menu-enter-from, .mg-menu-leave-to { opacity: 0; transform: translateY(-6px) scale(.98); }
</style>
