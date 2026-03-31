import { describe, it, expect } from "vitest";
import { formatResponseWithLineBreaks } from "./core.js";

describe("formatResponseWithLineBreaks", () => {
    it("should convert newlines to <br> tags", () => {
        const input = "line1\nline2\nline3";
        const result = formatResponseWithLineBreaks(input);
        expect(result).toBe("line1<br>line2<br>line3");
    });

    it("should remove think tags", () => {
        const input = "<think>thinking</think>actual response";
        const result = formatResponseWithLineBreaks(input);
        expect(result).toBe("actual response");
    });

    it("should trim whitespace", () => {
        const input = "  hello  ";
        const result = formatResponseWithLineBreaks(input);
        expect(result).toBe("hello");
    });

    it("should convert double spaces to &nbsp;", () => {
        const input = "hello  world";
        const result = formatResponseWithLineBreaks(input);
        expect(result).toBe("hello&nbsp;&nbsp;world");
    });
});
