import { mediaQueries as mq } from "@/design-system/mobile/hooks/breakpoints"

export { breakpoints, mediaQueries } from "@/design-system/mobile/hooks/breakpoints"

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
