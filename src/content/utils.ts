export interface RequestConfig {
    retries?: number;
    retryDelay?: number;
}

export async function fetchWithRetry(
    url: string,
    options: RequestInit = {},
    config: RequestConfig = {}
): Promise<unknown> {
    const { retries = 3, retryDelay = 1000 } = config;

    for (let i = 0; i < retries; i++) {
        try {
            const resp = await fetch(url, options);
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
            return await resp.json();
        } catch (error) {
            if (i === retries - 1) throw error;
            await new Promise((resolve) => setTimeout(resolve, retryDelay * 2 ** i));
        }
    }
    throw new Error("All retries failed");
}

export function waitForPageLoad(): Promise<void> | void {
    if (document.readyState === "complete") {
        return;
    }

    return new Promise<void>((resolve) => {
        window.addEventListener("load", () => {
            resolve();
        });
    });
}
