/**
 * The "my car" selection: a make/model pair that personalises the
 * catalog. It is stored locally and shared through Nuxt state so the
 * header, landing page and listing stay in sync without a round-trip.
 */
export type SavedVehicle = { makeId: string; makeName: string; modelId?: string; modelName?: string }

export const useVehicle = () => {
  const vehicle = useState<SavedVehicle | null>('partly-vehicle', () => null)
  const ready = useState<boolean>('partly-vehicle-ready', () => false)

  function load() {
    if (!import.meta.client || ready.value) return
    ready.value = true
    try {
      const saved = JSON.parse(localStorage.getItem('partly-vehicle') || 'null')
      if (saved?.makeId && saved?.makeName) vehicle.value = saved
    } catch { vehicle.value = null }
  }
  function save(next: SavedVehicle | null) {
    vehicle.value = next
    if (!import.meta.client) return
    if (next) localStorage.setItem('partly-vehicle', JSON.stringify(next))
    else localStorage.removeItem('partly-vehicle')
  }
  const label = computed(() => vehicle.value
    ? [vehicle.value.makeName, vehicle.value.modelName].filter(Boolean).join(' · ')
    : 'خودروی من')

  return { vehicle, load, save, label }
}
