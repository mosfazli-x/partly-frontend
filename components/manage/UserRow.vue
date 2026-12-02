<script setup lang="ts">
/** One account inside the users list. */
const props = defineProps<{ user: any; saving?: boolean }>()
const emit = defineEmits<{ status: [user: any, status: string]; edit: [user: any] }>()

const roleTone = computed<ConsoleTone>(() => consoleStatusTone(props.user?.role))
const roleClasses = computed(() => CONSOLE_TONE_CLASS[roleTone.value])
const initials = computed(() => initialsOf(props.user?.shopName || props.user?.name))
const isVendor = computed(() => props.user?.role === 'VENDOR')
const isAdmin = computed(() => props.user?.role === 'ADMIN')
const isPending = computed(() => props.user?.status === 'PENDING')
</script>

<template>
  <article class="mg-user" :class="{ 'is-pending': isPending }">
    <div class="mg-user-main">
      <span class="mg-avatar" :class="roleClasses.soft">
        <span :class="roleClasses.ink">{{ initials }}</span>
        <span v-if="isPending" class="mg-avatar-dot" aria-hidden="true" />
      </span>
      <span class="min-w-0">
        <span class="mg-user-name">{{ user.name }}</span>
        <span class="mg-user-meta">
          <span dir="ltr">{{ user.phone || 'بدون شماره' }}</span>
          <template v-if="user.shopName">
            <span class="mg-dot" aria-hidden="true" />
            <span class="truncate">{{ user.shopName }}</span>
          </template>
        </span>
      </span>
    </div>

    <div class="mg-user-role">
      <ManageStatusPill :status="user.role" size="sm" />
    </div>

    <div class="mg-user-status">
      <ManageStatusPill :status="user.status" :label="isPending ? 'در انتظار تأیید' : ''" size="sm" />
    </div>

    <div class="mg-user-actions">
      <template v-if="!isAdmin">
        <button type="button" class="mg-icon-btn is-sm" :disabled="saving" title="ویرایش اطلاعات" aria-label="ویرایش اطلاعات حساب" @click="emit('edit', user)">
          <UiIcon name="pencil" :size="13" />
        </button>
        <button
          v-if="isVendor && user.status !== 'ACTIVE'"
          type="button"
          class="mg-btn is-approve is-sm"
          :disabled="saving"
          @click="emit('status', user, 'ACTIVE')"
        >
          <UiIcon name="check" :size="13" :stroke="2.6" />
          تأیید فروشنده
        </button>
        <button
          v-else-if="user.status === 'ACTIVE'"
          type="button"
          class="mg-btn is-reject is-sm"
          :disabled="saving"
          @click="emit('status', user, 'SUSPENDED')"
        >
          <UiIcon name="close" :size="13" :stroke="2.6" />
          تعلیق
        </button>
        <button
          v-else
          type="button"
          class="mg-btn is-approve is-sm"
          :disabled="saving"
          @click="emit('status', user, 'ACTIVE')"
        >
          <UiIcon name="check" :size="13" :stroke="2.6" />
          فعال‌سازی
        </button>
      </template>
      <span v-else class="mg-user-lock">
        <UiIcon name="shield" :size="12" />
        محافظت‌شده
      </span>
    </div>
  </article>
</template>

<style scoped>
.mg-user {
  display: grid;
  align-items: center;
  gap: 10px 12px;
  grid-template-columns: minmax(0, 1fr) 100px 130px auto;
  grid-template-areas: 'main role status actions';
  padding: 11px 16px;
  border-bottom: 1px solid rgb(var(--c-hair));
  transition: background .15s;
}
.mg-user:last-child { border-bottom: 0; border-end-start-radius: 20px; border-end-end-radius: 20px; }
.mg-user:hover { background: rgb(var(--c-bg) / .65); }
.mg-user.is-pending { background: rgb(var(--c-orange-wash) / .4); }

.mg-user-main { grid-area: main; display: flex; align-items: center; gap: 11px; min-width: 0; }
.mg-avatar {
  position: relative;
  display: grid;
  place-items: center;
  flex: none;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  font-size: 11.5px;
  font-weight: 900;
}
.mg-avatar-dot { position: absolute; inset-inline-end: -1px; top: -1px; width: 8px; height: 8px; border-radius: 50%; background: rgb(var(--c-orange)); border: 2px solid #fff; }
.mg-user-name { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 800; color: rgb(var(--c-ink)); }
.mg-user-meta { display: flex; align-items: center; gap: 5px; margin-top: 2px; font-size: 10px; font-weight: 600; color: rgb(var(--c-muted)); min-width: 0; }
.mg-dot { width: 3px; height: 3px; border-radius: 50%; background: rgb(var(--c-line)); flex: none; }

.mg-user-role { grid-area: role; }
.mg-user-status { grid-area: status; }
.mg-user-actions { grid-area: actions; display: flex; justify-content: flex-end; }
.mg-user-lock { display: inline-flex; align-items: center; gap: 4px; font-size: 10px; font-weight: 700; color: rgb(var(--c-subtle)); }

@media (max-width: 860px) {
  .mg-user {
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      'main role'
      'status actions';
    row-gap: 8px;
  }
  .mg-user-role { justify-self: end; }
  .mg-user-actions { justify-content: flex-end; }
}
</style>
