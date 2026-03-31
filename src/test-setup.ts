import "@testing-library/jest-dom/vitest";

// Mock Chrome extension APIs for testing
(globalThis as unknown as { chrome: typeof chrome }).chrome = {
    storage: {
        sync: {
            get: async () => ({}),
            set: async () => {},
            onChanged: { addListener: () => {}, removeListener: () => {} },
        },
        local: {
            get: async () => ({}),
            set: async () => {},
            onChanged: { addListener: () => {}, removeListener: () => {} },
        },
    },
    runtime: {
        getURL: (path: string) => `chrome-extension://mock/${path}`,
        onMessage: { addListener: () => {}, removeListener: () => {} },
        sendMessage: async () => {},
        lastError: null,
    },
    tabs: {
        query: async () => [],
        sendMessage: async () => {},
    },
} as unknown as typeof chrome;
