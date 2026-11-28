/** UI state shared between distant components (header dialogs and pages). */
export const useUi = () => {
  const vehicleOpen = useState<boolean>('ui-vehicle-open', () => false)
  const megaOpen = useState<boolean>('ui-mega-open', () => false)
  const mobileMenuOpen = useState<boolean>('ui-mobile-menu-open', () => false)
  return { vehicleOpen, megaOpen, mobileMenuOpen }
}
