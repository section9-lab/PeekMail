import { mount } from "svelte";
import Overlay from "../components/Overlay.svelte";
import Options from "../components/Options.svelte";
import { language } from "../storage";
import { createAImail, optimizeReply } from "./core";
import { GMAIL_SELECTORS } from "./selectors";

// Content scripts
// https://developer.chrome.com/docs/extensions/mv3/content_scripts/

// Some global styles on the page
// import "./styles.css";

// Some JS on the page
// count.subscribe(console.log);

// // Some svelte component on the page
// mount(Overlay, { target: document.body });

// 存储当前页面的URL，用于检测URL变化
const lastUrl = window.location.href;
let lastMailId = lastUrl.split("/mail/u/0/#inbox/")[1];
// 监听 URL 变化
function setupUrlChangeListener() {
  console.log("Setting up URL change listener");
  // 定期检查 URL 变化
  setInterval(() => {
    // 存储当前页面的URL，用于检测URL变化
    const currentMailID = window.location.href.split("/mail/u/0/#inbox/")[1];
    // 如果 gmailID 为空打印信息
    if (currentMailID === undefined) {
      console.log("gmailID is empty");
      removeExistingButtons();
      return;
    } else if (currentMailID !== lastMailId) {
      console.log("URL changed \ncid:" + currentMailID + " lid:" + lastMailId);
      // 移除现有按钮
      // 创建按钮
      createButtons();
      lastMailId = currentMailID; // 更新 lastUrl
    } else {
      // 检查按钮是否存在
      if (!document.querySelector(".Peek-mail-btn")) {
        console.log("Button not found");
        createButtons();
      }
    }
  }, 1000);
}

/**
 * Find the Send button in the reply compose card.
 * Uses multiple strategies for robustness.
 */
function findSendButton(): HTMLElement | null {
    // Strategy 1: data-tooltip attribute
    const sendTooltip = document.evaluate(
        GMAIL_SELECTORS.SEND_TOOLTIP,
        document,
        null,
        XPathResult.FIRST_ORDERED_NODE_TYPE,
        null
    ).singleNodeValue as HTMLElement | null;
    if (sendTooltip) return sendTooltip;

    // Strategy 2: Dynamic ID pattern (e.g., //*[@id=":mx"]/div[2])
    const sendDynamic = document.evaluate(
        GMAIL_SELECTORS.SEND_BUTTON,
        document,
        null,
        XPathResult.FIRST_ORDERED_NODE_TYPE,
        null
    ).singleNodeValue as HTMLElement | null;
    if (sendDynamic) return sendDynamic;

    return null;
}

/**
 * Find the Formatting options button in the reply compose card.
 * Uses multiple strategies for robustness.
 */
function findFormattingButton(): HTMLElement | null {
    // Strategy 1: aria-label attribute (most stable)
    const formattingAria = document.evaluate(
        GMAIL_SELECTORS.FORMATTING_ARIA,
        document,
        null,
        XPathResult.FIRST_ORDERED_NODE_TYPE,
        null
    ).singleNodeValue as HTMLElement | null;
    if (formattingAria) return formattingAria;

    // Strategy 2: Dynamic ID pattern (e.g., //*[@id=":pb"]/div)
    const formattingDynamic = document.evaluate(
        GMAIL_SELECTORS.FORMATTING_OPTIONS,
        document,
        null,
        XPathResult.FIRST_ORDERED_NODE_TYPE,
        null
    ).singleNodeValue as HTMLElement | null;
    if (formattingDynamic) return formattingDynamic;

    return null;
}

/**
 * Create the AI optimize button for the reply compose card.
 * Injects it between the Send button and Formatting options button.
 */
function createReplyOptimizeButton(): void {
    if (document.querySelector(".Peek-mail-optimize-btn")) return;

    const sendBtn = findSendButton();
    const formattingBtn = findFormattingButton();

    if (!sendBtn || !formattingBtn) {
        console.log("Send or Formatting button not found in reply card");
        return;
    }

    // Create SVG icon
    const icon = document.createElement("img");
    icon.src = chrome.runtime.getURL("src/assets/sparkles.svg");
    icon.style.width = "18px";
    icon.style.height = "18px";
    icon.style.verticalAlign = "middle";

    // Create button
    const button = document.createElement("button");
    button.className = "Peek-mail-optimize-btn";
    button.appendChild(icon);
    button.title = "AI 优化回复";
    button.onclick = optimizeReply;
    Object.assign(button.style, {
        background: "none",
        border: "none",
        cursor: "pointer",
        padding: "6px 8px",
        borderRadius: "4px",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 2px",
    });
    button.onmouseenter = () => {
        button.style.backgroundColor = "rgba(0,0,0,0.06)";
    };
    button.onmouseleave = () => {
        button.style.backgroundColor = "transparent";
    };

    // Find common parent container (usually a <td> or <div>)
    let sendParent = sendBtn.parentElement;
    let formatParent = formattingBtn.parentElement;

    // Walk up to find common parent
    while (sendParent && sendParent !== formatParent) {
        sendParent = sendParent.parentElement;
    }

    if (sendParent) {
        // Find the position of sendBtn's parent and insert after it
        const allChildren = Array.from(sendParent.children);
        const sendIndex = allChildren.indexOf(sendBtn.parentElement || sendBtn);
        const formatIndex = allChildren.indexOf(formattingBtn.parentElement || formattingBtn);

        if (sendIndex >= 0 && formatIndex >= 0 && sendIndex < formatIndex) {
            // Insert between send and formatting
            sendParent.insertBefore(button, allChildren[formatIndex]);
            console.log("AI optimize button inserted between Send and Formatting");
        } else {
            // Fallback: insert before formatting button
            const insertTarget = formattingBtn.parentElement || formattingBtn;
            insertTarget.parentElement?.insertBefore(button, insertTarget);
            console.log("AI optimize button inserted before Formatting");
        }
    } else {
        // Fallback: insert before formatting button
        const insertTarget = formattingBtn.parentElement || formattingBtn;
        insertTarget.parentElement?.insertBefore(button, insertTarget);
        console.log("AI optimize button inserted (fallback)");
    }
}

// 创建并添加按钮
function createButton() {
  try {
    const existingButton = document.querySelector(".Peek-mail-btn");
    if (existingButton) {
      return;
    }
    console.log("Creating button");

    // 创建 SVG 图标
    const icon = document.createElement("img");
    icon.src = chrome.runtime.getURL("src/assets/sparkles.svg");
    icon.style.width = "20px";
    icon.style.height = "20px";
    icon.style.marginRight = "10px";
    icon.style.verticalAlign = "middle";

    // 创建按钮
    const button = document.createElement("button");
    const text = document.createTextNode("AI总结");

    button.appendChild(icon);
    button.appendChild(text);
    button.onclick = createAImail;
    button.className = "Peek-mail-btn";

    Object.assign(button.style, {
        backgroundImage: "linear-gradient(to top right, rgb(239, 68, 68), rgb(128, 32, 219))",
        color: "white",
        border: "none",
        borderRadius: "6px",
        cursor: "pointer",
        fontSize: "0.875rem",
        boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
        marginRight: "8px",
        padding: "8px 14px",
    });

    const buttonXpath = GMAIL_SELECTORS.BUTTON_CONTAINER;

    // 查找目标元素并插入按钮
    try {
      const targetElement = document.evaluate(
        buttonXpath,
        document,
        null,
        XPathResult.FIRST_ORDERED_NODE_TYPE,
        null
      ).singleNodeValue;

      if (targetElement && targetElement.parentNode) {
        console.log("Target element found");
        console.log(targetElement);
        console.log(targetElement.parentNode);
        // 将按钮插入到目标元素之前
        targetElement.parentNode.insertBefore(button, targetElement);
        // 验证按钮是否真的被插入到 DOM 中
        console.log("Button in DOM:", document.querySelector(".Peek-mail-btn"));
      } else {
        console.log("Target element not found");
        console.log(targetElement);
        document.body.appendChild(button); //将按钮添加到页面的 body 中
        // 验证按钮是否真的被插入到 DOM 中
        console.log("Button in DOM:", document.querySelector(".Peek-mail-btn"));
      }
    } catch (error) {
      console.error("Error inserting button:", error);
      // 作为备选方案，直接添加到 body
      document.body.appendChild(button);
    }
  } catch (error) {
    console.error("Error in createButton:", error);
    if ((error as Error).message.includes("Extension context invalidated")) {
      console.log("Extension context invalidated, reloading page...");
      window.location.reload();
    }
  }
}

/**
 * Create all buttons (summary + optimize)
 */
function createButtons(): void {
    createButton();
    createReplyOptimizeButton();
}

// 移除现有按钮
function removeExistingButtons() {
  const summaryBtn = document.querySelector(".Peek-mail-btn");
  if (summaryBtn) {
    summaryBtn.remove();
  }
  const optimizeBtn = document.querySelector(".Peek-mail-optimize-btn");
  if (optimizeBtn) {
    optimizeBtn.remove();
  }
}

// 初始化扩展
function initialize() {
  console.log("Initializing extension");
  // 等待 Gmail 界面加载完成
  setTimeout(() => {
    setupUrlChangeListener();
  }, 3000); //等待 3 秒浏览器加载完成
}

// 确保页面完全加载后执行
window.addEventListener("load", () => {
  console.log("Window loaded");
  initialize();
});
