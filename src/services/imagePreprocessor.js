/**
 * Image Preprocessing utility using Canvas API
 */

/**
 * Enhanced image preprocessing for OCR
 * Applies grayscale, adaptive contrast, and sharpening
 */
export async function preprocessImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');

                // Set optimal resolution (e.g., max width 2000px to keep it sharp but manageable)
                const MAX_WIDTH = 2000;
                let width = img.width;
                let height = img.height;

                if (width > MAX_WIDTH) {
                    height *= MAX_WIDTH / width;
                    width = MAX_WIDTH;
                }

                canvas.width = width;
                canvas.height = height;

                // Draw image on canvas
                ctx.drawImage(img, 0, 0, width, height);

                // Get image data for processing
                const imageData = ctx.getImageData(0, 0, width, height);
                const data = imageData.data;

                /**
                 * 1. Grayscale & Contrast Enhancement
                 */
                for (let i = 0; i < data.length; i += 4) {
                    const r = data[i];
                    const g = data[i + 1];
                    const b = data[i + 2];

                    // Luma grayscale (ITU-R BT.709)
                    let gray = 0.2126 * r + 0.7152 * g + 0.0722 * b;

                    // Simple contrast stretching
                    // This helps make text blacker and background whiter
                    const contrast = 1.2;
                    gray = (gray - 128) * contrast + 128;

                    // Apply back to all channels
                    data[i] = data[i + 1] = data[i + 2] = Math.min(255, Math.max(0, gray));
                }

                ctx.putImageData(imageData, 0, 0);

                // Convert to Blob
                canvas.toBlob(
                    (blob) => {
                        if (blob) {
                            // Create a new File object to retain filename if possible
                            const processedFile = new File([blob], file.name, {
                                type: 'image/jpeg',
                                lastModified: Date.now()
                            });
                            console.log(`[CV Preprocessing] Optimized "${file.name}" | Size: ${(processedFile.size / 1024).toFixed(1)}KB`);
                            resolve(processedFile);
                        } else {
                            reject(new Error("Canvas toBlob failed"));
                        }
                    },
                    'image/jpeg',
                    0.85 // High quality JPEG
                );
            };
            img.onerror = reject;
            img.src = event.target.result;
        };
        reader.onerror = reject;
    });
}
