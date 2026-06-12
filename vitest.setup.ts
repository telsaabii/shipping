import '@testing-library/jest-dom/vitest'

// jsdom lacks these; stub so components using them don't crash in tests.
window.matchMedia ||= ((q: string) => ({
  matches: false, media: q, onchange: null,
  addEventListener() {}, removeEventListener() {},
  addListener() {}, removeListener() {}, dispatchEvent() { return false },
})) as unknown as typeof window.matchMedia
globalThis.IntersectionObserver ||= class {
  observe() {} unobserve() {} disconnect() {} takeRecords() { return [] }
} as unknown as typeof IntersectionObserver
