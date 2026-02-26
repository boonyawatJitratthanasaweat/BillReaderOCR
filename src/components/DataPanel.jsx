import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FileJson,
    Table,
    Sparkles,
    Check,
    Copy,
    ArrowRightLeft,
    Edit3,
    Building2,
    User,
    Receipt,
    Cpu,
    ListFilter,
    Clock,
    GripVertical
} from 'lucide-react';
import { cn } from '../lib/utils';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragOverlay,
    useDraggable,
    useDroppable
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { restrictToWindowEdges } from '@dnd-kit/modifiers';

/**
 * Main DataPanel Component
 */
export function DataPanel({ data: rawData, onFieldHover }) {
    const [activeTab, setActiveTab] = useState('template');
    const [localData, setLocalData] = useState(null);

    // Update local data when props change
    useEffect(() => {
        if (rawData?.final) {
            setLocalData(rawData.final);
        }
    }, [rawData]);

    /**
     * Helper to recalculate financials based on line items and tax
     */
    const recalculateTotals = useCallback((data) => {
        const newData = { ...data };
        if (!newData.financials) newData.financials = {};

        // 1. Calculate Subtotal from line items
        const subtotal = (newData.line_items || []).reduce((sum, item) => {
            return sum + (Number(item.amount) || 0);
        }, 0);

        newData.financials.subtotal = subtotal;

        // 2. Calculate Tax Amount if rate exists
        const taxRate = Number(newData.financials.tax_rate) || 0;
        if (taxRate > 0) {
            newData.financials.tax_amount = parseFloat((subtotal * (taxRate / 100)).toFixed(2));
        } else {
            newData.financials.tax_amount = 0;
        }

        // 3. Calculate Final Total
        newData.financials.total_amount = parseFloat((subtotal + (Number(newData.financials.tax_amount) || 0)).toFixed(2));

        return newData;
    }, []);

    const handleFieldUpdate = useCallback((path, value) => {
        setLocalData(prev => {
            const newData = JSON.parse(JSON.stringify(prev)); // Deep clone
            const keys = path.split('.');
            let current = newData;
            for (let i = 0; i < keys.length - 1; i++) {
                current = current[keys[i]];
            }

            // Try to parse number if it looks like one, but keep string for addresses etc.
            const refinedValue = (!isNaN(value) && value !== '' && !path.includes('name') && !path.includes('address') && !path.includes('type'))
                ? Number(value)
                : value;

            current[keys[keys.length - 1]] = refinedValue;

            // Recalculate totals if any line_items or financials changed
            if (path.startsWith('line_items') || path.startsWith('financials')) {
                return recalculateTotals(newData);
            }

            return newData;
        });
    }, [recalculateTotals]);

    const handleSwapFields = useCallback((pathA, pathB) => {
        setLocalData(prev => {
            const newData = JSON.parse(JSON.stringify(prev)); // Deep clone

            const getValue = (p) => {
                const keys = p.split('.');
                let current = newData;
                for (let i = 0; i < keys.length - 1; i++) current = current[keys[i]];
                return current[keys[keys.length - 1]];
            };

            const setValue = (p, val) => {
                const keys = p.split('.');
                let current = newData;
                for (let i = 0; i < keys.length - 1; i++) current = current[keys[i]];
                current[keys[keys.length - 1]] = val;
            };

            const valA = getValue(pathA);
            const valB = getValue(pathB);

            setValue(pathA, valB);
            setValue(pathB, valA);

            // Recalculate just in case it was a financial field
            if (pathA.startsWith('line_items') || pathA.startsWith('financials') ||
                pathB.startsWith('line_items') || pathB.startsWith('financials')) {
                return recalculateTotals(newData);
            }

            return newData;
        });
    }, [recalculateTotals]);

    const tabs = [
        { id: 'template', label: 'Structured View', icon: Sparkles },
        { id: 'json', label: 'Raw JSON', icon: FileJson },
        { id: 'csv', label: 'CSV Export', icon: Table },
    ];

    if (!localData) return (
        <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-4 bg-white rounded-[2rem] border border-slate-200 shadow-2xl">
            <Sparkles className="w-12 h-12 opacity-20 animate-pulse" />
            <p className="text-xs font-black uppercase tracking-[0.2em]">Awaiting Analysis Output</p>
        </div>
    );

    return (
        <div className="h-full flex flex-col bg-white rounded-[2rem] shadow-2xl border border-slate-200/60 overflow-hidden relative">
            {/* Tab Navigation */}
            <div className="border-b border-slate-100 p-3 bg-slate-50/50 backdrop-blur-md sticky top-0 z-10">
                <div className="flex bg-slate-200/50 p-1 rounded-2xl w-full">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                                "flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all duration-300",
                                activeTab === tab.id
                                    ? "bg-white text-violet-600 shadow-lg shadow-slate-200"
                                    : "text-slate-500 hover:text-slate-700 hover:bg-white/50"
                            )}
                        >
                            <tab.icon className={cn("w-3.5 h-3.5", activeTab === tab.id ? "text-violet-500" : "text-slate-400")} />
                            <span className="hidden lg:inline">{tab.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-auto bg-white">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, scale: 0.98, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 1.02, y: -10 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="h-full"
                    >
                        {activeTab === 'template' && (
                            <div className="p-8 pb-20">
                                <TemplateView data={localData} onUpdate={handleFieldUpdate} onSwap={handleSwapFields} onFieldHover={onFieldHover} />
                            </div>
                        )}

                        {activeTab === 'json' && (
                            <div className="p-8 h-full">
                                <JsonView data={localData} title="Structured AI Result" subtitle="Validated Gemini 2.5 Output" />
                            </div>
                        )}

                        {activeTab === 'csv' && (
                            <div className="p-8 h-full">
                                <CsvView data={localData} />
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}

/**
 * Template View with Drag & Drop context
 */
function TemplateView({ data, onUpdate, onSwap, onFieldHover }) {
    const [activeDragId, setActiveDragId] = useState(null);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const handleDragStart = (event) => setActiveDragId(event.active.id);
    const handleDragEnd = (event) => {
        const { active, over } = event;
        setActiveDragId(null);
        if (over && active.id !== over.id) {
            onSwap(active.id, over.id);
        }
    };

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            modifiers={[restrictToWindowEdges]}
        >
            <div className="space-y-12">
                {/* Header / Meta */}
                <div className="grid grid-cols-2 gap-6">
                    <SectionHeader icon={Clock} title="Document Meta" className="col-span-2" />
                    <EditableField path="document_type" label="Doc Type" value={data.document_type} onUpdate={onUpdate} dragging={activeDragId} />
                    <EditableField path="country_of_origin" label="Country" value={data.country_of_origin} onUpdate={onUpdate} dragging={activeDragId} />
                </div>

                {/* Vendor & Customer */}
                <div className="grid grid-cols-2 gap-10">
                    <div className="space-y-6">
                        <SectionHeader icon={Building2} title="Vendor details" />
                        <div className="space-y-4">
                            <EditableField path="vendor.name" label="Name" value={data?.vendor?.name} onUpdate={onUpdate} dragging={activeDragId} />
                            <EditableField path="vendor.address" label="Address" value={data?.vendor?.address} onUpdate={onUpdate} textarea dragging={activeDragId} />
                            <EditableField path="vendor.tax_id" label="Tax ID" value={data?.vendor?.tax_id} onUpdate={onUpdate} dragging={activeDragId} />
                        </div>
                    </div>
                    <div className="space-y-6">
                        <SectionHeader icon={User} title="Customer details" />
                        <div className="space-y-4">
                            <EditableField path="customer.name" label="Name" value={data?.customer?.name} onUpdate={onUpdate} dragging={activeDragId} />
                            <EditableField path="customer.address" label="Address" value={data?.customer?.address} onUpdate={onUpdate} textarea dragging={activeDragId} />
                            <EditableField path="customer.ca_ref_no" label="CA/Ref No" value={data?.customer?.ca_ref_no} onUpdate={onUpdate} dragging={activeDragId} />
                        </div>
                    </div>
                </div>

                {/* Transactional Metadata */}
                <div className="space-y-6">
                    <SectionHeader icon={Receipt} title="Transaction Metadata" />
                    <div className="grid grid-cols-2 gap-6 bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100">
                        <EditableField path="transaction.invoice_number" label="Invoice#" value={data.transaction?.invoice_number} onUpdate={onUpdate} dragging={activeDragId} />
                        <EditableField path="transaction.due_date" label="Due Date" value={data.transaction?.due_date} onUpdate={onUpdate} dragging={activeDragId} />
                        <EditableField path="transaction.order_id" label="Order ID" value={data.transaction?.order_id} onUpdate={onUpdate} dragging={activeDragId} />
                        <EditableField path="transaction.meter_reading_date" label="Meter Date" value={data.transaction?.meter_reading_date} onUpdate={onUpdate} dragging={activeDragId} />
                    </div>
                </div>

                {/* Additional Dynamic Details */}
                {data.additional_details && data.additional_details.length > 0 && (
                    <div className="space-y-6">
                        <SectionHeader icon={Sparkles} title="Additional Document Details" />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-violet-50/20 p-6 rounded-[2rem] border border-violet-100/50">
                            {data.additional_details.map((detail, idx) => (
                                <EditableField
                                    key={idx}
                                    path={`additional_details.${idx}.value`}
                                    label={detail.key || `Detail ${idx + 1}`}
                                    value={detail.value}
                                    onUpdate={onUpdate}
                                    dragging={activeDragId}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Line Items */}
                <div className="space-y-6">
                    <SectionHeader icon={ListFilter} title="Line Items Extraction" />
                    <div className="overflow-hidden border border-slate-100 rounded-[2rem]">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50">
                                <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                    <th className="px-5 py-4">Description</th>
                                    <th className="px-5 py-4 text-center">Qty</th>
                                    <th className="px-5 py-4 text-center">Unit Price</th>
                                    <th className="px-5 py-4 text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {(data.line_items || []).map((item, idx) => (
                                    <tr key={idx} className="group hover:bg-slate-50/50 transition-colors">
                                        <td className="px-5 py-2">
                                            <EditableField
                                                path={`line_items.${idx}.description`}
                                                value={item.description}
                                                onUpdate={onUpdate}
                                                hideLabel
                                            />
                                        </td>
                                        <td className="px-5 py-2 text-center w-24">
                                            <EditableField
                                                path={`line_items.${idx}.quantity`}
                                                value={item.quantity}
                                                onUpdate={onUpdate}
                                                hideLabel
                                            />
                                        </td>
                                        <td className="px-5 py-2 text-center w-32">
                                            <EditableField
                                                path={`line_items.${idx}.unit_price`}
                                                value={item.unit_price}
                                                onUpdate={onUpdate}
                                                hideLabel
                                            />
                                        </td>
                                        <td className="px-5 py-2 text-right w-32">
                                            <EditableField
                                                path={`line_items.${idx}.amount`}
                                                value={item.amount}
                                                onUpdate={onUpdate}
                                                hideLabel
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Financial Totals */}
                <div className="pt-10 border-t border-slate-100">
                    <div className="flex flex-col items-center gap-8">
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
                            <EditableField path="financials.subtotal" label="Subtotal" value={data.financials?.subtotal} onUpdate={onUpdate} dragging={activeDragId} readOnly />
                            <EditableField path="financials.tax_rate" label="VAT Rate (%)" value={data.financials?.tax_rate} onUpdate={onUpdate} dragging={activeDragId} />
                            <EditableField path="financials.tax_amount" label="VAT Amount" value={data.financials?.tax_amount} onUpdate={onUpdate} dragging={activeDragId} />
                            <EditableField path="financials.currency" label="Currency" value={data.financials?.currency} onUpdate={onUpdate} dragging={activeDragId} />
                        </div>

                        <div className="flex flex-col items-center gap-2">
                            <div className="text-[11px] font-black text-slate-400 uppercase tracking-[0.4em]">Grand Final Total</div>
                            <div className="flex items-baseline gap-3">
                                <span className="text-3xl font-black text-violet-500">{data.financials?.currency || 'THB'}</span>
                                <span className="text-7xl font-black text-slate-900 tracking-tighter tabular-nums">
                                    {(Number(data.financials?.total_amount) || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <DragOverlay dropAnimation={null}>
                {activeDragId ? (
                    <div className="bg-white border-2 border-violet-500 rounded-2xl px-5 py-4 shadow-2xl scale-105 opacity-90 pointer-events-none w-64">
                        <div className="text-xs font-black text-violet-600 uppercase tracking-widest mb-1">Moving Value...</div>
                        <div className="text-sm font-bold text-slate-700 leading-tight whitespace-normal break-words">
                            Release over target field to swap
                        </div>
                    </div>
                ) : null}
            </DragOverlay>
        </DndContext>
    );
}

function SectionHeader({ icon: Icon, title, className }) {
    return (
        <div className={cn("flex items-center gap-3", className)}>
            <div className="p-2 bg-violet-600 rounded-lg text-white shadow-lg shadow-violet-200">
                <Icon className="w-3.5 h-3.5" />
            </div>
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">{title}</h3>
        </div>
    );
}

/**
 * Editable Field with Drag & Drop Swap capabilities
 */
function EditableField({ path, label, value, onUpdate, dragging, textarea, hideLabel, readOnly, onFieldHover }) {
    const [isEditing, setIsEditing] = useState(false);
    const [tempValue, setTempValue] = useState(value || '');

    useEffect(() => setTempValue(value || ''), [value]);

    const { attributes, listeners, setNodeRef: setDraggableRef, transform, isDragging } = useDraggable({
        id: path,
        disabled: hideLabel || readOnly // Disable dragging for table cells or read-only fields
    });
    const { setNodeRef: setDroppableRef, isOver } = useDroppable({
        id: path,
        disabled: hideLabel || readOnly
    });

    const handleSave = () => {
        onUpdate(path, tempValue);
        setIsEditing(false);
    };

    const style = transform ? {
        transform: CSS.Translate.toString(transform),
        zIndex: 50,
        opacity: isDragging ? 0 : 1
    } : undefined;

    return (
        <div
            className={cn("space-y-1.5 group relative", hideLabel ? "w-full" : "")}
            ref={setDroppableRef}
            onMouseEnter={() => onFieldHover?.(path)}
            onMouseLeave={() => onFieldHover?.(null)}
        >
            {!hideLabel && (
                <div className="flex items-center justify-between pr-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest group-hover:text-violet-600 transition-colors">
                        {label}
                    </label>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {!isEditing && !readOnly && (
                            <>
                                <button onClick={() => setIsEditing(true)} className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-violet-600">
                                    <Edit3 className="w-3 h-3" />
                                </button>
                                <button
                                    ref={setDraggableRef} {...listeners} {...attributes}
                                    className="p-1 hover:bg-slate-100 rounded text-slate-400 cursor-grab active:cursor-grabbing hover:text-violet-600"
                                >
                                    <GripVertical className="w-3.5 h-3.5" />
                                </button>
                            </>
                        )}
                        {readOnly && (
                            <div className="p-1 text-[8px] font-black text-slate-300 uppercase tracking-tighter">Auto</div>
                        )}
                    </div>
                </div>
            )}

            <div
                style={style}
                onClick={hideLabel && !isEditing ? () => setIsEditing(true) : undefined}
                className={cn(
                    "w-full transition-all relative",
                    !hideLabel ? "bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5" : "bg-transparent border-transparent px-2 py-1",
                    isEditing ? "bg-white border-violet-500 ring-4 ring-violet-500/5 shadow-inner" : (!hideLabel ? "group-hover:border-slate-300 group-hover:bg-slate-100/30 shadow-sm" : "hover:bg-slate-50 rounded-lg"),
                    isOver && dragging && dragging !== path && "border-violet-500 bg-violet-50 ring-4 ring-violet-500/10 scale-[1.02] z-10"
                )}
            >
                {isEditing ? (
                    textarea ? (
                        <textarea
                            autoFocus className="w-full bg-transparent border-none p-0 text-sm font-bold text-slate-700 focus:outline-none resize-none min-h-[60px]"
                            value={tempValue} onChange={(e) => setTempValue(e.target.value)} onBlur={handleSave}
                            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSave()}
                        />
                    ) : (
                        <input
                            autoFocus type="text" className="w-full bg-transparent border-none p-0 text-sm font-bold text-slate-700 focus:outline-none"
                            value={tempValue} onChange={(e) => setTempValue(e.target.value)} onBlur={handleSave}
                            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                        />
                    )
                ) : (
                    <div className={cn(
                        "text-sm font-bold text-slate-700 break-words leading-relaxed",
                        !hideLabel ? "min-h-[1.5rem]" : "truncate text-center group-hover:text-violet-600"
                    )}>
                        {value === null || value === undefined || value === '' ? (
                            <span className="text-slate-300 italic font-normal text-xs">N/A</span>
                        ) : (
                            typeof value === 'number' ? value.toLocaleString() : value
                        )}
                    </div>
                )}

                {isOver && dragging && dragging !== path && (
                    <div className="absolute inset-0 flex items-center justify-center bg-violet-500/10 rounded-2xl overflow-hidden">
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="bg-violet-600 text-white px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest shadow-lg">
                            Swap Here
                        </motion.div>
                    </div>
                )}
            </div>
        </div>
    );
}

function JsonView({ data, title, subtitle }) {
    const [copied, setCopied] = useState(false);
    const handleCopy = () => {
        navigator.clipboard.writeText(JSON.stringify(data, null, 2));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="flex flex-col h-full space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-black text-slate-900 tracking-tight">{title}</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{subtitle}</p>
                </div>
                <button onClick={handleCopy} className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-[10px] font-black uppercase transition-all">
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-slate-600" />}
                    {copied ? 'Copied' : 'Copy JSON'}
                </button>
            </div>
            <pre className="flex-1 bg-slate-900 rounded-[2rem] p-6 font-mono text-xs text-emerald-400 leading-relaxed overflow-auto scrollbar-hide">
                {JSON.stringify(data, null, 2)}
            </pre>
        </div>
    );
}

function CsvView({ data }) {
    const rows = (data.line_items || []).map(item => ({
        vendor: data.vendor?.name,
        invoice: data.transaction?.invoice_number,
        date: data.transaction?.due_date,
        description: item.description,
        qty: item.quantity,
        amount: item.amount,
        total: data.financials?.total_amount
    }));

    if (rows.length === 0) return (
        <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-4">
            <Table className="w-12 h-12 opacity-20" />
            <p className="text-xs font-black uppercase tracking-widest">No line items to export</p>
        </div>
    );

    const header = Object.keys(rows[0]).join(',');
    const csvContent = rows.map(r => Object.values(r).join(',')).join('\n');

    return (
        <div className="flex flex-col h-full space-y-4 text-left">
            <h3 className="text-lg font-black text-slate-900 tracking-tight">CSV Export</h3>
            <div className="flex-1 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] p-8 overflow-auto">
                <pre className="font-mono text-[11px] text-slate-600 whitespace-pre">
                    {header}\n{csvContent}
                </pre>
            </div>
        </div>
    );
}
