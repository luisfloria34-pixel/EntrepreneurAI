// A video lesson is a list of steps. Scenes are drawn natively, so they stay sharp,
// work offline and can stop for questions.
export type Step =
  | ['say', string]
  | ['tag', string, string]                 // price tag: label, price
  | ['card', string, string]                // title, text
  | ['row', string, string, 0 | 1]          // listing: title, price, sold
  | ['line', string, string]                // receipt line (lines collect on one receipt)
  | ['total', string, string]               // receipt total
  | ['msg', string, 0 | 1]                  // chat bubble, 1 = own
  | ['ask', string, string, string, string, string, string] // question, right, wrong, wrong, why, tip
  | ['price', string, number, number, number, number, number, string] // question, min, max, start, okFrom, okTo, why
  | ['clear']
  | ['next'];
export type Video = Step[];
