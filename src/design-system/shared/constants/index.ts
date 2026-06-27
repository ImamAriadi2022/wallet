export const SIDEBAR_WIDTH = 256
export const SIDEBAR_COLLAPSED_WIDTH = 64
export const NAVBAR_HEIGHT = 64
export const MOBILE_NAV_HEIGHT = 64
export const CONTENT_MAX_WIDTH = 1280
export const DEBOUNCE_DELAY = 300
export const TOAST_DURATION = 4000

export const inputMasks = {
  currency: { decimal: ",", thousands: ".", prefix: "Rp " },
  date: "YYYY-MM-DD",
  phone: "+62 ",
} as const

export const limits = {
  maxFileSize: 5 * 1024 * 1024,
  maxTitleLength: 100,
  maxDescriptionLength: 500,
  itemsPerPage: 10,
  maxGoals: 20,
  maxTrips: 50,
} as const
