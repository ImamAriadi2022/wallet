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
  hideMobile: "hidden sm:flex",
  hideDesktop: "flex sm:hidden",
  showMobile: "block sm:hidden",
  showDesktop: "hidden sm:block",
  stack: "flex flex-col sm:flex-row",
  grid: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  contentPadding: "p-4 sm:p-6 lg:p-8",
  container: "w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8",
  sidebarLayout: "flex flex-col lg:flex-row",
  sidebarContent: "flex-1 lg:ml-64",
}
