import { GoogleGenerativeAI } from "@google/generative-ai";
import { pdfToImages } from "./pdfService";

const prompt = `Analyze this document with extreme precision. Extract data into a structured JSON object.

EXTRACTION LOGIC:
- Vendor & Customer: Name, Address, Tax ID.
- Transaction: Invoice/Receipt number, Order IDs, Dates.
- Financials: Subtotal, Tax Amount, Tax %, Total Amount, Currency.
- Line Items: quantity, description, unit_price, amount.
- ADDITIONAL DETAILS: Capture any other relevant information found on the document that doesn't fit the categories above (e.g., Meter Serial Numbers, Service Periods, Payment Terms, Bank Details, etc.).

NORMALIZATION:
- Dates: YYYY-MM-DD (Normalize B.E. to A.D. by subtracting 543).
- Numbers: Pure Numbers (no commas/symbols).

VISUAL DETECTION (GROUPED & PRECISE):
For every major entity extracted, find its precise encompassing bounding box.
"GROUPING" RULE: Related information (e.g., all lines of a vendor address, or an entire line item row) should be contained in a SINGLE encompassing box rather than multiple small boxes.
The coordinates MUST be in the format [ymin, xmin, ymax, xmax] normalized to 0-1000.
(ymin=top, xmin=left, ymax=bottom, xmax=right)

ALIGNMENT RULE: Ensure boxes are tightly aligned with the extreme outer edges of the text content.

SCHEMA EXPECTATION:
{
  "document_type": "string",
  "country_of_origin": "string",
  "vendor": {
    "name": "string",
    "address": "string",
    "tax_id": "string",
    "bbox": [ymin, xmin, ymax, xmax]
  },
  "customer": {
    "name": "string",
    "address": "string",
    "ca_ref_no": "string",
    "bbox": [ymin, xmin, ymax, xmax]
  },
  "transaction": {
    "invoice_number": "string",
    "invoice_number_bbox": [ymin, xmin, ymax, xmax],
    "due_date": "YYYY-MM-DD",
    "due_date_bbox": [ymin, xmin, ymax, xmax]
  },
  "line_items": [
    { 
      "description": "string", 
      "quantity": number, 
      "unit_price": number, 
      "amount": number,
      "bbox": [ymin, xmin, ymax, xmax]
    }
  ],
  "additional_details": [
    {
      "key": "string", // Descriptive label (e.g., "Meter Number")
      "value": "string",
      "bbox": [ymin, xmin, ymax, xmax]
    }
  ],
  "financials": {
    "subtotal": number,
    "tax_amount": number,
    "total_amount": number,
    "total_amount_bbox": [ymin, xmin, ymax, xmax]
  }
}
`;

export async function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = (error) => reject(error);
    });
}

/**
 * Legacy Tesseract support (currently bypassed)
 */
export async function getBoundingBoxes(imageUrl) {
    return [];
}

export function matchDataWithBoxes(extractedData) {
    const boxes = [];
    const addBox = (field, label, bbox) => {
        if (!bbox || !Array.isArray(bbox) || bbox.length !== 4) return;
        const [ymin, xmin, ymax, xmax] = bbox;
        boxes.push({
            field,
            label,
            bbox: {
                x: xmin,
                y: ymin,
                width: xmax - xmin,
                height: ymax - ymin
            }
        });
    };

    if (extractedData.vendor?.bbox) addBox('vendor.name', 'Vendor Header', extractedData.vendor.bbox);
    if (extractedData.customer?.bbox) addBox('customer.name', 'Customer Header', extractedData.customer.bbox);
    if (extractedData.financials?.total_amount_bbox) addBox('financials.total_amount', 'Total', extractedData.financials.total_amount_bbox);
    if (extractedData.transaction?.invoice_number_bbox) addBox('transaction.invoice_number', 'Invoice #', extractedData.transaction.invoice_number_bbox);
    if (extractedData.transaction?.due_date_bbox) addBox('transaction.due_date', 'Due Date', extractedData.transaction.due_date_bbox);

    // Dynamic line item boxes
    if (extractedData.line_items && Array.isArray(extractedData.line_items)) {
        extractedData.line_items.forEach((item, index) => {
            if (item.bbox) {
                addBox(`line_items.${index}.description`, item.description || `Item ${index + 1}`, item.bbox);
            }
        });
    }

    // Dynamic additional details boxes
    if (extractedData.additional_details && Array.isArray(extractedData.additional_details)) {
        extractedData.additional_details.forEach((item, index) => {
            if (item.bbox) {
                addBox(`additional_details.${index}.value`, item.key || `Detail ${index + 1}`, item.bbox);
            }
        });
    }
    return { boxes, extractedData };
}

export async function processBillImage(files, onProgress) {
    const fileList = Array.isArray(files) ? files : [files];
    try {
        onProgress?.(5, "Initializing AI Vision...");
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
        if (!apiKey) throw new Error("API Key Missing");

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const modelParts = [prompt];
        const expandedFileList = [];
        for (const file of fileList) {
            if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
                const pdfImages = await pdfToImages(file);
                expandedFileList.push(...pdfImages);
            } else {
                expandedFileList.push(file);
            }
        }

        onProgress?.(20, "Preparing document pages...");
        for (let i = 0; i < expandedFileList.length; i++) {
            const file = expandedFileList[i];
            const pageProgress = 20 + ((i + 1) / expandedFileList.length) * 20;
            onProgress?.(pageProgress, `Preparing document pages...`);
            const base64Data = await fileToBase64(file);
            modelParts.push({
                inlineData: { data: base64Data, mimeType: file.type || "image/jpeg" }
            });
        }

        onProgress?.(50, "AI is scanning for fields & coordinates...");
        const result = await model.generateContent(modelParts);

        onProgress?.(80, "Extracting & Structuring Data...");
        const text = result.response.text();

        onProgress?.(95, "Finalizing results...");
        let cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const extractedData = JSON.parse(cleanText);

        onProgress?.(100, "Success");
        return { pass1: extractedData, final: extractedData };
    } catch (error) {
        console.error('AI Processing Error:', error);
        throw error;
    }
}
