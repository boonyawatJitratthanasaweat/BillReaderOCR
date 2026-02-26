import * as pdfjsLib from 'pdfjs-dist';

// Set up the worker
// Using a CDN worker for simplicity in a Vite environment to avoid complex build setup
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

/**
 * Converts a PDF file into an array of high-resolution images
 * @param {File} file - The PDF file object
 * @returns {Promise<File[]>} - Array of image files (one per page)
 */
export async function pdfToImages(file) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const images = [];

    console.log(`[PDF Service] Processing ${pdf.numPages} pages...`);

    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);

        // High scale for OCR precision (2.0 or 3.0 is usually good)
        const viewport = page.getViewport({ scale: 2.0 });

        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        const renderContext = {
            canvasContext: context,
            viewport: viewport
        };

        await page.render(renderContext).promise;

        // Convert canvas to blob
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.95));

        // Create a new File object
        const imageFile = new File([blob], `${file.name.replace(/\.pdf$/i, '')}_page_${i}.jpg`, {
            type: 'image/jpeg'
        });

        images.push(imageFile);
    }

    return images;
}
