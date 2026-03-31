/**
 * Gmail DOM selectors (XPath).
 * Centralized to reduce fragility when Gmail updates its DOM.
 */

export const GMAIL_SELECTORS = {
    /** Toolbar area where the AI Summary button is injected */
    BUTTON_CONTAINER:
        '//*[@id=":1"]/div/div[position()=1 or position()=2]/div/div[2]/div[1]/div/div[1]/div/span[1]',

    /** Email content source element */
    EMAIL_CONTENT:
        "//*[contains(@id, ':') and string-length(@id) >= 3]/div[1]/div[2]/div[3]",

    /** Destination area where the AI summary result is displayed */
    SUMMARY_CONTAINER:
        "//*[@id=':1']/div[position()=1 or position()=2]/div/div[2]/div[1] | //*[@id=':1']/div/div/div/div[2]/div[1]",

    /** Send button in reply compose card (e.g., //*[@id=":mx"]/div[2]) */
    SEND_BUTTON: '//*[starts-with(@id, ":") and string-length(@id) >= 3]/div[2]',

    /** Formatting options button in reply compose card (e.g., //*[@id=":pb"]/div) */
    FORMATTING_OPTIONS: '//*[starts-with(@id, ":") and string-length(@id) >= 3]/div',

    /** Compose/reply message body area */
    COMPOSE_BODY: '//div[@aria-label="Message Body"] | //div[@aria-label="邮件正文"]',

    /** Formatting options by aria-label (most stable selector) */
    FORMATTING_ARIA: '//div[@aria-label="Formatting options"]',

    /** Send button by tooltip */
    SEND_TOOLTIP: '//div[@data-tooltip="Send"] | //div[@data-tooltip="发送"]',
} as const;
