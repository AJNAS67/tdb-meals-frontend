interface ImportMetaEnv {
  readonly VITE_MOCK_FAILURE_RATE?: string
}

interface Window {
  /** Dev only: change the mock API from the browser console. */
  configureMockApi?: typeof import('./api').configureMockApi
}
