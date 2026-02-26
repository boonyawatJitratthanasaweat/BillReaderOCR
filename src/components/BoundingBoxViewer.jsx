import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function BoundingBoxViewer({
    imageUrl,
    boundingBoxes = [],
    highlightedField = null,
    showBoxes = true,
    zoom = 1,
    rotation = 0
}) {
    const canvasRef = useRef(null);
    const [hoveredBox, setHoveredBox] = useState(null);

    // Function to redraw everything
    const redraw = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const imgElement = canvas.parentElement?.querySelector('img');
        if (!imgElement) return;

        const displayWidth = imgElement.offsetWidth;
        const displayHeight = imgElement.offsetHeight;

        if (displayWidth === 0 || displayHeight === 0) return;

        canvas.width = displayWidth;
        canvas.height = displayHeight;

        const scaleX = displayWidth / 1000;
        const scaleY = displayHeight / 1000;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawBoundingBoxes(ctx, boundingBoxes, highlightedField, hoveredBox, scaleX, scaleY);
    };

    useEffect(() => {
        if (!imageUrl || !showBoxes || boundingBoxes.length === 0) return;

        const imgElement = canvasRef.current?.parentElement?.querySelector('img');
        if (!imgElement) return;

        // Use ResizeObserver to catch any size changes (zoom, window resize, layout shifts)
        const resizeObserver = new ResizeObserver(() => {
            redraw();
        });

        resizeObserver.observe(imgElement);

        // Initial draw
        redraw();

        // Mouse move handler for zoom-aware hover detection
        const handleMouseMove = (e) => {
            const canvas = canvasRef.current;
            if (!canvas) return;

            const rect = canvas.getBoundingClientRect();
            // Important: Adjust mouse coordinates for the current CSS zoom/scale
            const x = (e.clientX - rect.left) / zoom;
            const y = (e.clientY - rect.top) / zoom;

            const scaleX = canvas.width / 1000;
            const scaleY = canvas.height / 1000;

            let found = null;
            for (let i = boundingBoxes.length - 1; i >= 0; i--) {
                const box = boundingBoxes[i];
                const bx = Math.round(box.bbox.x * scaleX);
                const by = Math.round(box.bbox.y * scaleY);
                const bw = Math.round(box.bbox.width * scaleX);
                const bh = Math.round(box.bbox.height * scaleY);

                if (x >= bx && x <= bx + bw && y >= by && y <= by + bh) {
                    found = box;
                    break;
                }
            }
            if (found?.field !== hoveredBox?.field) {
                setHoveredBox(found);
            }
        };

        const parent = imgElement.parentElement;
        if (parent) {
            parent.addEventListener('mousemove', handleMouseMove);
            parent.addEventListener('mouseleave', () => setHoveredBox(null));
        }

        return () => {
            resizeObserver.disconnect();
            if (parent) {
                parent.removeEventListener('mousemove', handleMouseMove);
            }
        };
    }, [imageUrl, boundingBoxes, highlightedField, showBoxes, hoveredBox, zoom, rotation]);

    const getCategoryColor = (field, isActive) => {
        const category = field.split('.')[0];
        const colors = {
            vendor: '#f59e0b', // amber-500
            customer: '#3b82f6', // blue-500
            transaction: '#8b5cf6', // violet-500
            financials: '#10b981', // emerald-500
            line_items: '#ec4899', // pink-500
            default: '#64748b' // slate-500
        };
        const color = colors[category] || colors.default;
        return isActive ? color : `${color}80`; // Add alpha for non-active
    };

    const drawBoundingBoxes = (ctx, boxes, highlighted, hovered, scaleX, scaleY) => {
        boxes.forEach((box) => {
            const isHighlighted = box.field === highlighted;
            const isHovered = box.field === hovered?.field;
            const isActive = isHighlighted || isHovered;

            const x = Math.round(box.bbox.x * scaleX);
            const y = Math.round(box.bbox.y * scaleY);
            const w = Math.round(box.bbox.width * scaleX);
            const h = Math.round(box.bbox.height * scaleY);

            const baseColor = getCategoryColor(box.field, isActive);

            // Box styling
            ctx.strokeStyle = baseColor;
            ctx.lineWidth = isActive ? 3 : 2;
            ctx.setLineDash([]); // Always solid

            ctx.strokeRect(x, y, w, h);

            if (isActive) {
                ctx.fillStyle = `${baseColor}20`; // Very light fill
                ctx.fillRect(x, y, w, h);

                // Label
                ctx.fillStyle = baseColor;
                ctx.font = 'bold 12px Inter, system-ui, sans-serif';
                const labelText = box.label || box.field;
                const metrics = ctx.measureText(labelText);
                const padding = 6;
                const labelWidth = metrics.width + padding * 2;
                const labelHeight = 20;

                // Position label (above or below)
                let labelY = y - labelHeight - 4;
                if (labelY < 0) labelY = y + h + 4; // Show below if too high

                ctx.fillRect(x, labelY, labelWidth, labelHeight);
                ctx.fillStyle = '#ffffff';
                ctx.fillText(labelText, x + padding, labelY + 14);
            }
        });
    };

    if (!showBoxes || boundingBoxes.length === 0) return null;

    return (
        <canvas
            ref={canvasRef}
            className="absolute top-0 left-0 pointer-events-none z-20"
            style={{ width: '100%', height: '100%' }}
        />
    );
}
