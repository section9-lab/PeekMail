import { language } from "../storage";
import type { EmailSummaryRequest } from "../types/email";
import { fetchWithRetry } from "./utils";
import { GMAIL_SELECTORS } from "./selectors";

const SUMMARY_ELEMENT_ID = "response-display-div";
const LOADING_ELEMENT_ID = "loading-div";
const API_URL = "https://peek-mail.section9lab.cn/";

export async function createAImail(): Promise<void> {
    const sourMailXPath = GMAIL_SELECTORS.EMAIL_CONTENT;
    const targetElement = document.evaluate(
        sourMailXPath,
        document,
        null,
        XPathResult.FIRST_ORDERED_NODE_TYPE,
        null
    ).singleNodeValue as HTMLElement | null;

    if (!targetElement || !targetElement.textContent) {
        console.error("Email content element not found");
        return;
    }

    const mailContent = targetElement.textContent;
    try {
        const aiText = await postMail2Server(mailContent);
        displaySummary(aiText);
    } catch (error) {
        console.error("Failed to generate summary:", error);
        displayError("摘要生成失败，请重试");
    }
}

/**
 * Optimize the reply in the compose card.
 * Gets the current reply content, sends it to AI for optimization,
 * and replaces the content with the optimized version.
 */
export async function optimizeReply(): Promise<void> {
    const composeBody = document.evaluate(
        GMAIL_SELECTORS.COMPOSE_BODY,
        document,
        null,
        XPathResult.FIRST_ORDERED_NODE_TYPE,
        null
    ).singleNodeValue as HTMLElement | null;

    if (!composeBody || !composeBody.textContent?.trim()) {
        console.error("Compose body not found or empty");
        showOptimizeFeedback("请先输入回复内容", "error");
        return;
    }

    const replyContent = composeBody.innerHTML;
    const plainText = composeBody.textContent.trim();

    try {
        showOptimizeFeedback("正在优化...", "loading");
        const optimizedText = await postOptimizeRequest(plainText);
        
        // Replace content with optimized version
        composeBody.innerHTML = formatResponseWithLineBreaks(optimizedText);
        showOptimizeFeedback("优化完成！", "success");
        
        // Clear success message after 2 seconds
        setTimeout(() => {
            const feedback = document.getElementById("peek-mail-optimize-feedback");
            if (feedback) feedback.remove();
        }, 2000);
    } catch (error) {
        console.error("Failed to optimize reply:", error);
        showOptimizeFeedback("优化失败，请重试", "error");
    }
}

/**
 * Show feedback message near the compose area.
 */
function showOptimizeFeedback(message: string, type: "loading" | "success" | "error"): void {
    // Remove existing feedback
    const existing = document.getElementById("peek-mail-optimize-feedback");
    existing?.remove();

    const feedback = document.createElement("div");
    feedback.id = "peek-mail-optimize-feedback";
    feedback.textContent = message;
    Object.assign(feedback.style, {
        position: "fixed",
        bottom: "100px",
        left: "50%",
        transform: "translateX(-50%)",
        padding: "8px 16px",
        borderRadius: "8px",
        fontSize: "13px",
        zIndex: "10000",
        backgroundColor: type === "error" ? "#ffebee" : type === "success" ? "#e8f5e9" : "#fff3e0",
        color: type === "error" ? "#d32f2f" : type === "success" ? "#2e7d32" : "#e65100",
        border: `1px solid ${type === "error" ? "#ffcdd2" : type === "success" ? "#c8e6c9" : "#ffe0b2"}`,
        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
    });

    document.body.appendChild(feedback);
}

/**
 * Send optimize request to the server.
 */
async function postOptimizeRequest(content: string): Promise<string> {
    let lang = "中文";
    language.subscribe((value) => {
        lang = value;
    });

    const requestData = {
        emailContent: content,
        language: lang,
        mode: "optimize",
    };

    const response = await fetchWithRetry(
        API_URL,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestData),
        },
        { retries: 3, retryDelay: 5000 }
    );

    return response as string;
}

function displaySummary(text: string): void {
    removeElement(SUMMARY_ELEMENT_ID);
    removeLoading();

    const container = getSummaryContainer();
    if (!container) {
        console.error("Summary container not found");
        return;
    }

    const responseElement = document.createElement("div");
    responseElement.id = SUMMARY_ELEMENT_ID;
    responseElement.innerHTML = formatResponseWithLineBreaks(text);
    Object.assign(responseElement.style, {
        backgroundImage: "linear-gradient(to top right, rgba(43, 76, 246, 0.4), rgba(236, 82, 203, 0.4))",
        padding: "10px",
        margin: "20px 10px 0px 80px",
        borderRadius: "5px",
        color: "#424242",
        border: "1px solid #e0e0e0",
        fontSize: "13px",
    });

    container.parentNode?.insertBefore(responseElement, container.nextSibling);
}

function displayError(message: string): void {
    removeLoading();
    removeElement(SUMMARY_ELEMENT_ID);

    const container = getSummaryContainer();
    if (!container) return;

    const errorElement = document.createElement("div");
    errorElement.id = SUMMARY_ELEMENT_ID;
    errorElement.textContent = message;
    Object.assign(errorElement.style, {
        color: "#d32f2f",
        padding: "10px",
        margin: "20px 10px 0px 80px",
        backgroundColor: "#ffebee",
        borderRadius: "5px",
        border: "1px solid #ffcdd2",
        fontSize: "13px",
    });

    container.parentNode?.insertBefore(errorElement, container.nextSibling);
}

function getSummaryContainer(): HTMLElement | null {
    return document.evaluate(
        GMAIL_SELECTORS.SUMMARY_CONTAINER,
        document,
        null,
        XPathResult.FIRST_ORDERED_NODE_TYPE,
        null
    ).singleNodeValue as HTMLElement | null;
}

export function formatResponseWithLineBreaks(response: string): string {
    let text = response.trim();
    text = text.replace(/<think>[\s\S]*?<\/think>/g, "");
    text = text.replace(/^\n+/, "");
    text = text.replace(/\n/g, "<br>");
    text = text.replace(/  /g, "&nbsp;&nbsp;");
    return text;
}

function createLoading(): void {
    if (document.getElementById(LOADING_ELEMENT_ID)) return;

    const target = getSummaryContainer();
    if (!target) return;

    const loadingElement = document.createElement("div");
    loadingElement.id = LOADING_ELEMENT_ID;
    loadingElement.innerHTML = `
        <div class="loading-wave"></div>
        <style>
            #${LOADING_ELEMENT_ID} .loading-wave {
                width: 350px;
                height: 12px;
                background: linear-gradient(90deg, rgb(143, 40, 221), rgb(45, 65, 238), rgb(228, 39, 39), rgb(143, 40, 221));
                background-size: 300% 100%;
                border-radius: 100px;
                animation: wave 3.5s linear infinite;
            }
            @keyframes wave {
                0% { background-position: 200% 0; }
                100% { background-position: -200% 0; }
            }
        </style>
    `;
    Object.assign(loadingElement.style, {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100%",
        width: "100%",
        paddingTop: "40px",
        paddingBottom: "20px",
        backgroundColor: "rgba(255, 255, 255, 0.8)",
        zIndex: "9999",
    });

    target.parentNode?.insertBefore(loadingElement, target.nextSibling);
}

function removeLoading(): void {
    removeElement(LOADING_ELEMENT_ID);
}

function removeElement(id: string): void {
    const element = document.getElementById(id);
    element?.remove();
}

async function postMail2Server(sourceEmailText: string): Promise<string> {
    let lang = "中文";
    language.subscribe((value) => {
        lang = value;
    });

    createLoading();

    const requestData: EmailSummaryRequest = {
        emailContent: sourceEmailText,
        language: lang,
    };

    const response = await fetchWithRetry(
        API_URL,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestData),
        },
        { retries: 3, retryDelay: 5000 }
    );

    removeLoading();
    return response as string;
}
