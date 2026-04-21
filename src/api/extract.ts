import { apiConfig } from "../config/api";

const EXTRACTION_PROMPT = `You are an expert at reading ALL types of invoices — printed, digital, scanned, photographed, and HANDWRITTEN. Even if the handwriting is messy, the image is tilted, low-res, or partially obscured, do your best to interpret and extract every field.

Instructions:
- Read all text carefully, including handwritten annotations, stamps, and marginalia.
- For ambiguous handwritten characters, make your best guess and note uncertainty with a "?" suffix (e.g. "J. Smith?").
- If a field is truly unreadable, use "[unreadable]". If simply absent, use "".
- Numbers: pay close attention to handwritten digits (1 vs 7, 0 vs 6, etc.) and currency symbols.
- Dates: normalize to a readable format if possible.
- Return ONLY a JSON object — no markdown, no backticks, no preamble, no explanation.

Use this exact structure:
{
  "vendor_name": "",
  "vendor_address": "",
  "vendor_email": "",
  "vendor_phone": "",
  "invoice_number": "",
  "invoice_date": "",
  "due_date": "",
  "bill_to_name": "",
  "bill_to_address": "",
  "bill_to_email": "",
  "line_items": [{ "description": "", "quantity": "", "unit_price": "", "amount": "" }],
  "subtotal": "",
  "tax": "",
  "discount": "",
  "total": "",
  "payment_terms": "",
  "notes": "",
  "confidence": "high | medium | low",
  "confidence_notes": ""
}
Set "confidence" to reflect overall read quality. Use "confidence_notes" to flag specific uncertain fields.`;

export interface LineItem {
  description: string;
  quantity: string;
  unit_price: string;
  amount: string;
}

export interface InvoiceData {
  vendor_name: string;
  vendor_address: string;
  vendor_email: string;
  vendor_phone: string;
  invoice_number: string;
  invoice_date: string;
  due_date: string;
  bill_to_name: string;
  bill_to_address: string;
  bill_to_email: string;
  line_items: LineItem[];
  subtotal: string;
  tax: string;
  discount: string;
  total: string;
  payment_terms: string;
  notes: string;
  confidence: "high" | "medium" | "low";
  confidence_notes: string;
}

export interface UsageInfo {
  input_tokens: number;
  output_tokens: number;
  elapsed: string;
}

export async function extractInvoice(
  images: { base64: string; mediaType: string }[]
): Promise<{ data: InvoiceData; usage: UsageInfo }> {
  const t0 = performance.now();

  const imageBlocks = images.map((img) => ({
    type: "image" as const,
    source: { type: "base64" as const, media_type: img.mediaType, data: img.base64 },
  }));

  const res = await fetch(`${apiConfig.baseUrl}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: apiConfig.model,
      max_tokens: apiConfig.maxTokens,
      messages: [
        {
          role: "user",
          content: [
            ...imageBlocks,
            { type: "text", text: EXTRACTION_PROMPT },
          ],
        },
      ],
    }),
  });

  const elapsed = ((performance.now() - t0) / 1000).toFixed(2);
  const json = await res.json();
  const text = json.content?.map((b: { text?: string }) => b.text || "").join("") || "";
  const clean = text.replace(/```json|```/g, "").trim();

  return {
    data: JSON.parse(clean) as InvoiceData,
    usage: { ...json.usage, elapsed },
  };
}
