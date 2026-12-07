import { describe, expect, it } from "vitest";
import { errorMessage } from "@core";

describe("errorMessage", () => {
  it("reads the message of an error", () => {
    expect(errorMessage(new Error("Network error"))).toBe("Network error");
  });

  it("reads the message of an error from another window", () => {
    const frame = document.createElement("iframe");
    document.body.append(frame);
    const foreign = new (frame.contentWindow as unknown as { Error: ErrorConstructor }).Error("From the parent");
    expect(foreign).not.toBeInstanceOf(Error);
    expect(errorMessage(foreign)).toBe("From the parent");
  });

  it("returns a string as it is and describes anything else", () => {
    expect(errorMessage("plain")).toBe("plain");
    expect(errorMessage({ code: 7 })).toBe('{"code":7}');
    expect(errorMessage(undefined)).toBe("undefined");
  });

  it("falls back to the error name when the message is empty", () => {
    expect(errorMessage(new TypeError(""))).toBe("TypeError");
  });
});
