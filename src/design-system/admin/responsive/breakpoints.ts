export const breakpoints = {
  mobile: 0,
  tablet: 768,
  desktop: 1024,
  wide: 1280,
} as const

export const mediaQueries = {
  mobile: `(min-width: ${breakpoints.mobile}px)`,
  tablet: `(min-width: ${breakpoints.tablet}px)`,
  desktop: `(min-width: ${breakpoints.desktop}px)`,
  wide: `(min-width: ${breakpoints.wide}px)`,
  mobileOnly: `(max-width: ${breakpoints.tablet - 1}px)`,
  tabletOnly: `(min-width: ${breakpoints.tablet}px) and (max-width: ${breakpoints.desktop - 1}px)`,
  desktopOnly: `(min-width: ${breakpoints.desktop}px) and (max-width: ${breakpoints.wide - 1}px)`,
} as const

export const responsive = {
  hideMobile: "hidden md:flex",
  hideDesktop: "flex md:hidden",
  showMobile: "block md:hidden",
  showDesktop: "hidden md:block",
  stack: "flex flex-col md:flex-row",
  grid: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  sidebarLayout: "flex flex-col md:flex-row",
  contentPadding: "p-4 md:p-6 lg:p-8",
  container: "w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
}
