<script setup lang="ts">
/**
 * Persistent navigation rail for the management console.
 * It doubles as the workspace identity card so the operator always knows which
 * scope (admin / vendor / customer) they are acting inside.
 */
const props = defineProps<{
  groups: { label: string; items: { key: string; label: string; icon: string; badge?: number }[] }[]
  active: string
  user: any
  workspace: string
}>()
const emit = defineEmits<{ select: [key: string]; logout: [] }>()

const workspaceTitle = computed(() => {
  if (props.workspace === 'admin') return 'مدیریت پلاک ۲'
  if (props.workspace === 'vendor') return 'فروشگاه من'
  return 'حساب کاربری من'
})
const workspaceHint = computed(() => {
  if (props.workspace === 'admin') return 'دسترسی کامل به بازار'
  if (props.workspace === 'vendor') return 'فروش، کالا و سفارش'
  return 'سفارش‌ها و اطلاعات'
})
const roleLabel = computed(() => props.workspace === 'admin' ? 'مدیر' : props.workspace === 'vendor' ? 'فروشنده' : 'خریدار')
const initials = computed(() => initialsOf(props.user?.shopName || props.user?.name))
const totalBadge = computed(() => props.groups
  .flatMap(group => group.items)
  .reduce((sum, item) => sum + Number(item.badge || 0), 0))
</script>

<template>
  <aside class="mg-sidebar" aria-label="منوی کنسول">
    <div class="mg-sidebar-head">
      <div class="mg-sidebar-identity">
        <span class="mg-sidebar-avatar">{{ initials }}</span>
        <span class="min-w-0 flex-1">
          <span class="mg-sidebar-name">{{ user?.shopName || user?.name || 'کاربر' }}</span>
          <span class="mg-sidebar-scope">{{ workspaceHint }}</span>
        </span>
        <span class="mg-sidebar-role">{{ roleLabel }}</span>
      </div>
      <p class="mg-sidebar-workspace">
        <UiIcon name="layers" :size="12" />
        {{ workspaceTitle }}
      </p>
    </div>

    <nav class="mg-sidebar-nav">
      <div v-for="group in groups" :key="group.label" class="mg-sidebar-group">
        <p class="mg-sidebar-group-label">
          <span>{{ group.label }}</span>
          <span v-if="group.items.some(item => item.badge)" class="mg-sidebar-group-dot" aria-hidden="true" />
        </p>
        <button
          v-for="item in group.items"
          :key="item.key"
          type="button"
          class="mg-sidebar-link"
          :class="{ 'is-active': active === item.key }"
          :aria-current="active === item.key ? 'page' : undefined"
          @click="emit('select', item.key)"
        >
          <span class="mg-sidebar-icon"><UiIcon :name="item.icon" :size="17" :stroke="1.9" /></span>
          <span class="flex-1 text-start">{{ item.label }}</span>
          <span v-if="item.badge" class="mg-sidebar-badge">{{ item.badge.toLocaleString('fa-IR') }}</span>
        </button>
      </div>
    </nav>

    <div class="mg-sidebar-foot">
      <div v-if="totalBadge" class="mg-sidebar-alert">
        <span class="mg-sidebar-alert-dot" aria-hidden="true" />
        <span class="min-w-0">
          <span class="mg-sidebar-alert-title">{{ consoleNumber(totalBadge) }} مورد در انتظار</span>
          <span class="mg-sidebar-alert-text">برای رسیدن به صفر، صف‌ها را بررسی کنید.</span>
        </span>
      </div>

      <NuxtLink to="/catalog" class="mg-sidebar-link is-quiet">
        <span class="mg-sidebar-icon"><UiIcon name="store" :size="17" :stroke="1.9" /></span>
        <span class="flex-1 text-start">بازگشت به فروشگاه</span>
        <UiIcon name="external" :size="13" />
      </NuxtLink>
      <NuxtLink to="/support" class="mg-sidebar-link is-quiet">
        <span class="mg-sidebar-icon"><UiIcon name="headset" :size="17" :stroke="1.9" /></span>
        <span class="flex-1 text-start">پشتیبانی</span>
      </NuxtLink>
      <button type="button" class="mg-sidebar-link is-danger" @click="emit('logout')">
        <span class="mg-sidebar-icon"><UiIcon name="logout" :size="17" :stroke="1.9" /></span>
        <span class="flex-1 text-start">خروج از حساب</span>
      </button>
    </div>
  </aside>
</template>

<style scoped>
.mg-sidebar {
  position: sticky;
  top: 84px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 14px 12px 12px;
  border-radius: 24px;
  background:
    radial-gradient(120% 70% at 100% 0%, rgba(11, 122, 117, .45), transparent 62%),
    radial-gradient(90% 60% at 0% 100%, rgba(242, 106, 27, .16), transparent 70%),
    linear-gradient(180deg, rgb(var(--c-night)) 0%, rgb(var(--c-night-2)) 100%);
  box-shadow: 0 28px 60px -34px rgba(14, 38, 36, .85);
  color: #fff;
  max-height: calc(100vh - 104px);
  overflow-y: auto;
  scrollbar-width: thin;
}
.mg-sidebar::-webkit-scrollbar { width: 5px; }
.mg-sidebar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, .16); border: 0; }

.mg-sidebar-head { display: grid; gap: 9px; }
.mg-sidebar-identity {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px;
  border-radius: 15px;
  background: rgba(255, 255, 255, .07);
  border: 1px solid rgba(255, 255, 255, .09);
}
.mg-sidebar-avatar {
  display: grid;
  place-items: center;
  flex: none;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: linear-gradient(140deg, rgb(var(--c-teal)), rgb(var(--c-teal-deep)));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .22);
  font-size: 13px;
  font-weight: 900;
  color: #fff;
}
.mg-sidebar-name { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; font-weight: 900; color: #fff; }
.mg-sidebar-scope { display: block; margin-top: 1px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 9.5px; font-weight: 600; color: rgba(255, 255, 255, .5); }
.mg-sidebar-role {
  flex: none;
  display: inline-flex;
  align-items: center;
  height: 19px;
  padding-inline: 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, .12);
  color: rgba(255, 255, 255, .82);
  font-size: 9px;
  font-weight: 800;
}
.mg-sidebar-workspace {
  display: flex;
  align-items: center;
  gap: 5px;
  padding-inline: 3px;
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: .05em;
  color: rgba(255, 255, 255, .4);
}

.mg-sidebar-nav { display: flex; flex-direction: column; gap: 15px; }
.mg-sidebar-group { display: flex; flex-direction: column; gap: 2px; }
.mg-sidebar-group-label {
  display: flex;
  align-items: center;
  gap: 5px;
  margin: 0 0 4px;
  padding-inline: 9px;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: .09em;
  color: rgba(255, 255, 255, .34);
}
.mg-sidebar-group-dot { width: 5px; height: 5px; border-radius: 50%; background: rgb(var(--c-orange)); }

.mg-sidebar-link {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 9px;
  border: 0;
  border-radius: 11px;
  background: transparent;
  color: rgba(255, 255, 255, .7);
  font-size: 12px;
  font-weight: 700;
  text-align: start;
  transition: background .16s, color .16s;
}
.mg-sidebar-link:hover { background: rgba(255, 255, 255, .07); color: #fff; }
.mg-sidebar-link.is-active {
  background: rgba(255, 255, 255, .13);
  color: #fff;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .1);
}
.mg-sidebar-link.is-active::before {
  content: '';
  position: absolute;
  inset-inline-start: -12px;
  inset-block: 8px;
  width: 3px;
  border-radius: 999px;
  background: rgb(var(--c-orange));
}
.mg-sidebar-link.is-active .mg-sidebar-icon { background: rgba(255, 255, 255, .14); color: rgb(var(--c-teal-soft)); }
.mg-sidebar-link.is-quiet { color: rgba(255, 255, 255, .55); }
.mg-sidebar-link.is-danger { color: rgba(255, 158, 152, .88); }
.mg-sidebar-link.is-danger:hover { background: rgba(216, 67, 74, .18); color: #fff; }

.mg-sidebar-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: rgba(255, 255, 255, .06);
  transition: background .16s, color .16s;
}

.mg-sidebar-badge {
  display: inline-grid;
  place-items: center;
  min-width: 19px;
  height: 19px;
  padding-inline: 5px;
  border-radius: 999px;
  background: rgb(var(--c-orange));
  color: #fff;
  font-size: 9.5px;
  font-weight: 900;
}

.mg-sidebar-foot {
  margin-top: auto;
  display: grid;
  gap: 2px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, .09);
}
.mg-sidebar-alert {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 8px;
  padding: 9px 10px;
  border-radius: 12px;
  background: rgba(242, 106, 27, .13);
  border: 1px solid rgba(242, 106, 27, .22);
}
.mg-sidebar-alert-dot { flex: none; margin-top: 4px; width: 6px; height: 6px; border-radius: 50%; background: rgb(var(--c-orange)); box-shadow: 0 0 0 3px rgba(242, 106, 27, .22); }
.mg-sidebar-alert-title { display: block; font-size: 10.5px; font-weight: 800; color: #fff; }
.mg-sidebar-alert-text { display: block; margin-top: 1px; font-size: 9.5px; font-weight: 600; line-height: 1.7; color: rgba(255, 255, 255, .5); }
</style>
