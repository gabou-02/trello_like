"use client";
import React from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Card as UICard,
    CardHeader,
    CardTitle,
    CardContent,
} from "@/components/ui/card";

// ...existing code...

type BoardProps = {
    onCompose?: () => void;
    className?: string;
};

// Inbox item shape (for display only)
type InboxItem = {
    id: number;
    title: string;
    body: string;
    due_time: string;
    state: "not started" | "todo" | "in progress" | "done";
};

// Board column
type Column = {
    id: number;
    title: string;
    itemIds: number[];
};

// Drag payload contract between Inbox and Board
type DragPayload = {
    itemId: number;
    from: "inbox" | number; // number = columnId
    // Optional: include item data when dragging from Inbox so board can render it
    data?: InboxItem;
};

export default function Board({ onCompose, className }: BoardProps) {
    // Columns (title only)
    const [columns, setColumns] = React.useState<Column[]>([
        { id: 1, title: "Today", itemIds: [] },
        { id: 2, title: "This week", itemIds: [] },
        { id: 3, title: "Done", itemIds: [] },
    ]);

  // Column title editing
    const [editingId, setEditingId] = React.useState<number | null>(null);
    const [draftTitle, setDraftTitle] = React.useState("");

  // Display cache of inbox items by id (filled when items are dropped from Inbox)
    const [itemMeta, setItemMeta] = React.useState<Record<number, InboxItem>>({});

    const startEdit = (col: Column) => {
        setEditingId(col.id);
        setDraftTitle(col.title);
    };

    const saveEdit = (id: number) => {
        setColumns((prev) => prev.map((c) => (c.id === id ? { ...c, title: draftTitle } : c)));
        setEditingId(null);
    };

    const cancelEdit = () => setEditingId(null);

    const addColumn = () => {
        const nextId = columns.length ? Math.max(...columns.map((c) => c.id)) + 1 : 1;
        setColumns((prev) => [...prev, { id: nextId, title: "New Column", itemIds: [] }]);
        // auto-open editor for new column
        setTimeout(() => {
            setEditingId(nextId);
            setDraftTitle("New Column");
        }, 0);
    };

    const deleteColumn = (id: number) => {
        setColumns((prev) => prev.filter((c) => c.id !== id));
        if (editingId === id) setEditingId(null);
    };

  // DnD helpers
    const onDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
    };

    const moveItem = (itemId: number, from: "inbox" | number, to: "inbox" | number) => {
        if (from === to) return;
        setColumns((prev) => {
            let next = [...prev];
            // Remove from source column
            if (typeof from === "number") {
                const i = next.findIndex((c) => c.id === from);
                if (i !== -1) {
                next[i] = { ...next[i], itemIds: next[i].itemIds.filter((id) => id !== itemId) };
                }
            }
            // Add to destination column
            if (typeof to === "number") {
                const i = next.findIndex((c) => c.id === to);
                if (i !== -1 && !next[i].itemIds.includes(itemId)) {
                    next[i] = { ...next[i], itemIds: [...next[i].itemIds, itemId] };
                }
            }
            return next;
        });
    };

    const onDropToColumn = (columnId: number) => (e: React.DragEvent) => {
        e.preventDefault();
        const raw = e.dataTransfer.getData("application/x-etodo-item");
        if (!raw) return;
        try {
            const payload = JSON.parse(raw) as DragPayload;
            // If the inbox provided item data, cache it for display
            if (payload.data) {
                setItemMeta((prev) => ({ ...prev, [payload.itemId]: payload.data! }));
            }
            // Move item into this column
            moveItem(payload.itemId, payload.from, columnId);
            // If the item came from the Inbox, notify Inbox to remove its local copy (single-instance invariant)
            if (payload.from === "inbox") {
                try {
                    window.dispatchEvent(
                        new CustomEvent("etodo:remove-from-inbox", { detail: { itemId: payload.itemId } })
                    );
                } catch {
                    // ignore dispatch issues in non-DOM environments
                }
            }
        } catch {
            // ignore invalid payloads
        }
    };

    const onDragStartFromColumn = (itemId: number, fromColumnId: number) => (e: React.DragEvent) => {
        const payload: DragPayload = { itemId, from: fromColumnId };
        e.dataTransfer.setData("application/x-etodo-item", JSON.stringify(payload));
        e.dataTransfer.effectAllowed = "move";
    };

    const sendBackToInbox = (itemId: number, fromColumnId: number) => {
        moveItem(itemId, fromColumnId, "inbox");
    };

    return (
        <aside className={`h-screen grow bg-linear-to-br from-sky-200 to-pink-200 dark:from-slate-800 dark:to-slate-600 dark:bg-slate-800 shadow-lg dark:border-slate-600 rounded-xl mx-[1vw] my-[1vh] flex flex-col ${className ?? ""}`}>
            <div className="flex items-center justify-between px-4 py-3 dark:border-slate-600">
                <h2 className="text-lg font-semibold dark:text-white">Tableaux</h2>
                <div className="flex gap-2">
                    <Button className="dark:hover:bg-slate-700" variant="ghost" size="sm" onClick={addColumn}>
                        <Plus className="w-4 h-4 dark:text-white" />
                    </Button>
                </div>
            </div>

            <div className="flex-1 p-4  rounded-b-xl overflow-auto bg-linear-to-br from-pink-200 to-sky-200 dark:from-slate-800 dark:to-slate-600">
                <div className="flex gap-3 items-start flex-nowrap max-[720px]:flex-wrap max-[720px]:overflow-visible overflow-x-auto pb-4">
                    {columns.map((col) => {
                        const isEditing = editingId === col.id;
                        return (
                            <UICard key={col.id} className="shadow-sm justify-start flex-none min-w-[220px] dark:bg-slate-700 dark:border-slate-600">
                                <div onClick={() => !isEditing && startEdit(col)} className="cursor-pointer">
                                    <CardHeader>
                                        {isEditing ? (
                                            <input
                                                value={draftTitle}
                                                onChange={(e) => setDraftTitle(e.target.value)}
                                                className="w-full text-sm font-medium border rounded px-2 py-1 dark:bg-slate-600 dark:border-slate-500 dark:text-white"
                                                autoFocus
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter") saveEdit(col.id);
                                                    if (e.key === "Escape") cancelEdit();
                                                }}
                                            />
                                        ) : (
                                            <CardTitle className="text-sm dark:text-white">{col.title}</CardTitle>
                                        )}
                                    </CardHeader>
                                    <CardContent className="text-sm dark:text-slate-300" onDragOver={onDragOver} onDrop={onDropToColumn(col.id)}>
                                        {col.itemIds.length === 0 ? (
                                            <div className="text-xs text-muted-foreground dark:text-slate-400 border border-dashed dark:border-slate-500 rounded p-3">
                                                Drag cards here from Inbox
                                            </div>
                                        ) : (
                                            <div>
                                                {col.itemIds.map((id) => {
                                                    const it = itemMeta[id];
                                                    return (
                                                        <div
                                                            key={id}
                                                            className="border dark:border-slate-600 rounded p-3 mb-3 bg-muted dark:bg-slate-600 cursor-move flex flex-col gap-2"
                                                            draggable
                                                            onDragStart={onDragStartFromColumn(id, col.id)}
                                                            title={
                                                                it
                                                                ? `${it.title} • ${it.body} • ${it.due_time} • ${it.state}`
                                                                : `Item ${id}`
                                                            }
                                                        >
                                                            <div className="flex items-start justify-between gap-2">
                                                                <div className="font-semibold text-sm dark:text-white">
                                                                    {it ? it.title : `Item ${id}`}
                                                                </div>
                                                                <button
                                                                    className="text-muted-foreground dark:text-slate-400 hover:text-foreground dark:hover:text-white"
                                                                    title="Send back to Inbox"
                                                                    onClick={() => sendBackToInbox(id, col.id)}
                                                                >
                                                                    <X className="w-4 h-4" />
                                                                </button>
                                                            </div>

                                                            {it && (
                                                                <>
                                                                    <div className="text-xs text-foreground dark:text-slate-200 leading-relaxed whitespace-pre-line">
                                                                        {it.body}
                                                                    </div>
                                                                    <div className="flex items-center justify-between text-[11px] text-muted-foreground dark:text-slate-400">
                                                                        <span>Due: {it.due_time || "-"}</span>
                                                                        <span className="px-2 py-0.5 rounded bg-white/60 dark:bg-slate-700 border dark:border-slate-500 text-[10px] uppercase tracking-wide">
                                                                            {it.state}
                                                                        </span>
                                                                    </div>
                                                                </>
                                                            )}

                                                            {!it && (
                                                                <div className="text-xs text-muted-foreground dark:text-slate-400 italic">
                                                                    (No metadata cached yet)
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </CardContent>
                                </div>

                                {isEditing && (
                                    <div className="flex p-4 gap-2">
                                        <Button size="sm" onClick={() => saveEdit(col.id)}>Save</Button>
                                        <Button size="sm" variant="ghost" onClick={cancelEdit}>Cancel</Button>
                                        <Button size="sm" variant="destructive" onClick={() => deleteColumn(col.id)}>Delete</Button>
                                    </div>
                                )}
                            </UICard>
                        );
                    })}
                </div>
            </div>
        </aside>
    );
}