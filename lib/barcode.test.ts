import { describe, expect, it } from "vitest";
import { code128Values, code128Widths, patternFor } from "./barcode";

describe("Code 128B", () => {
  it("every symbol is 11 modules, stop is 13", () => {
    for (let v = 0; v < 106; v++) expect([...patternFor(v)].reduce((a, b) => a + Number(b), 0)).toBe(11);
    expect([...patternFor(106)].reduce((a, b) => a + Number(b), 0)).toBe(13);
  });
  it("computes the checksum", () => {
    // 104 + 48·1 + 42·2 + 42·3 + 17·4 + 18·5 + 19·6 + 35·7 = 879, and 879 mod 103 = 55.
    const v = code128Values("PJJ123C");
    expect(v[0]).toBe(104);
    expect(v[v.length - 2]).toBe(55);
    expect(v[v.length - 1]).toBe(106);
  });
  it("produces start + data + checksum + stop widths", () => {
    expect(code128Widths("AB").length).toBe(6 * 4 + 7);
  });
  it("rejects characters outside set B", () => {
    expect(() => code128Values("é")).toThrow();
  });
});
