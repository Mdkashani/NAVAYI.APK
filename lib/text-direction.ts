/** Detect the writing direction of a string: Persian/Arabic/Hebrew letters make it RTL.
 * Used so mixed Persian + Latin text and numbers align correctly in the UI. */
const RTL_RANGE = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
const LATIN_RANGE = /[A-Za-z]/;

export type TextDirection = "rtl" | "ltr";

export function detectDirection(text: string, fallback: TextDirection = "ltr"): TextDirection {
  for (const ch of text) {
    if (RTL_RANGE.test(ch)) return "rtl";
    if (LATIN_RANGE.test(ch)) return "ltr";
  }
  return fallback;
}
