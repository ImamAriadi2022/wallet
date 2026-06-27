import { mediaQueries as mq } from "@/design-system/mobile/hooks/breakpoints"

export { breakpoints, mediaQueries } from "@/design-system/mobile/hooks/breakpoints"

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
