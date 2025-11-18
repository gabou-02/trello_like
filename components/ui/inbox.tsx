"use client";
import React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardHeader,
    CardTitle,
    CardContent,
} from "@/components/ui/card";


type InboxProps = {
onCompose?: () => void;
className?: string;
};

type InboxItem = {
    id: number;
    title: string;
    body: string;
    due_time: string;
    state: "not started" | "todo" | "in progress" | "done";
};

export default function Inbox({ onCompose, className }: InboxProps) {
    const [cards, setCards] = React.useState<InboxItem[]>([
        { id: 1, title: "Welcome", body: "Welcome to your inbox", due_time: "12:00", state:"not started" },
    ]);

    const [editingId, setEditingId] = React.useState<number | null>(null);
    const [draftTitle, setDraftTitle] = React.useState("");
    const [draftBody, setDraftBody] = React.useState("");
    const [draftDueTime, setDraftDueTime] = React.useState("");
    const [draftState, setDraftState] = React.useState<"not started" | "todo" | "in progress" | "done">("not started");

    const startEdit = (card: { id: number; title: string; body: string }) => {
        setEditingId(card.id);
        setDraftTitle(card.title);
        setDraftBody(card.body);
    };

    const saveEdit = (id: number) => {
        setCards((prev) => prev.map((c) => (c.id === id ? { ...c,
            title: draftTitle,
            body: draftBody,
            due_time: draftDueTime,
            state: draftState
        } : c)));
        setEditingId(null);
    };

    const cancelEdit = () => {
        setEditingId(null);
    };

    const addCard = () => {
        const nextId = cards.length ? Math.max(...cards.map((c) => c.id)) + 1 : 1;
        setCards((prev) => [...prev, {
            id: nextId,
            title: "New task",
            body: "",
            due_time: "12:00",
            state: "not started"
        }]);
        // auto-open editor for new card
        setTimeout(() => {
            const newCard = cards.length ? Math.max(...cards.map((c) => c.id)) + 1 : 1;
            setEditingId(newCard);
            setDraftTitle("New task");
            setDraftBody("");
            setDraftDueTime("12:00");
            setDraftState("not started");
        }, 0);
    };

    const deleteCard = (id: number) => {
        setCards((prev) => prev.filter((c) => c.id !== id));
        if (editingId === id) setEditingId(null);
    };

    // Drag from Inbox: provide payload expected by board.tsx
    const onDragStartFromInbox = (item: InboxItem) => (e: React.DragEvent) => {
        const payload = { itemId: item.id, from: "inbox" as const, data: item };
        e.dataTransfer.setData("application/x-etodo-item", JSON.stringify(payload));
        e.dataTransfer.effectAllowed = "move";
    };

    // Ensure single-instance: when Board drops an inbox item into a column,
    // it dispatches a custom event we listen for here to remove the original card.
    React.useEffect(() => {
        const handler = (ev: Event) => {
            const e = ev as CustomEvent<{ itemId: number }>;
            const itemId = e.detail?.itemId;
            if (typeof itemId === "number") {
                setCards((prev) => prev.filter((c) => c.id !== itemId));
            }
        };
        window.addEventListener("etodo:remove-from-inbox" as any, handler as EventListener);
        return () => {
            window.removeEventListener("etodo:remove-from-inbox" as any, handler as EventListener);
        };
    }, []);

    return (
        // positionnement de l'inbox
        <aside
            className={`h-screen min-w-[220px] max-w-[220px] bg-linear-to-br from-sky-200 to-pink-200 shadow-lg dark:from-slate-800 dark:to-slate-600 border dark:border-slate-600 rounded-xl mx-[1vw] my-[1vh] flex flex-col ${className ?? ""}`}>
            <div className="flex items-center justify-between px-4 py-3">
                <h2 className="text-lg text-black dark:text-white font-semibold">Taches</h2>
                <div className="flex gap-2">
                    <Button className="hover:bg-sky-200 dark:hover:bg-slate-700" variant="ghost" size="sm" onClick={addCard}>
                        <Plus className="w-4 h-4 text-gray-800 dark:text-white" />
                    </Button>
                </div>
            </div>
            <div className="flex-1 p-4  rounded-b-xl bg-linear-to-tl from-sky-200 to-pink-200 dark:from-slate-800 dark:to-slate-600 overflow-auto">
                <div className="space-y-3">
                    {cards.map((c) => {
                        const isEditing = editingId === c.id;
                        return (
                            <Card
                                key={c.id}
                                className={`shadow-sm dark:bg-slate-700 dark:border-slate-600 ${!isEditing ? "cursor-move" : ""}`}
                                draggable={!isEditing}
                                onDragStart={!isEditing ? onDragStartFromInbox(c) : undefined}
                                title={`${c.title} • ${c.body} • ${c.due_time} • ${c.state}`}
                            >
                                <div onClick={() => !isEditing && startEdit(c)} className="cursor-pointer">
                                    <CardHeader>
                                        {isEditing ? (
                                            <input
                                                value={draftTitle}
                                                onChange={(e) => setDraftTitle(e.target.value)}
                                                className="w-full text-sm font-medium border rounded px-2 py-1 dark:bg-slate-600 dark:border-slate-500 dark:text-white"
                                                autoFocus
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter") {
                                                        // Move focus to body when Enter pressed on title
                                                        const next = (e.target as HTMLElement).closest("article")?.querySelector("textarea") as HTMLElement | null;
                                                        next?.focus();
                                                    }
                                                }}
                                            />
                                        ) : (
                                            <CardTitle className="text-sm dark:text-white">{c.title}</CardTitle>
                                        )}
                                    </CardHeader>
                                    <CardContent className="text-sm text-muted-foreground dark:text-slate-300">
                                        {isEditing ? (
                                            <>
                                                <textarea
                                                    value={draftBody}
                                                    onChange={(e) => setDraftBody(e.target.value)}
                                                    className="w-full text-sm border rounded px-2 py-1 resize-y dark:bg-slate-600 dark:border-slate-500 dark:text-white"
                                                    rows={4}
                                                />
                                                <input
                                                        type="time"
                                                        value={draftDueTime}
                                                        onChange={(e) => setDraftDueTime(e.target.value)}
                                                        className="w-full text-sm border rounded px-2 py-1 mb-2 dark:bg-slate-600 dark:border-slate-500 dark:text-white"
                                                    />
                                                    <select
                                                        value={draftState}
                                                        onChange={(e) => setDraftState(e.target.value as "not started" | "todo" | "in progress" | "done")}
                                                        className="w-full text-sm border rounded px-2 py-1 dark:bg-slate-600 dark:border-slate-500 dark:text-white"
                                                    >
                                                        <option value="not started">Not Started</option>
                                                        <option value="todo">To Do</option>
                                                        <option value="in progress">In Progress</option>
                                                        <option value="done">Done</option>
                                                    </select>
                                            </>
                                        ) : (
                                            <div>{c.body}</div>
                                        )}
                                    </CardContent>
                                </div>

                                {isEditing && (
                                    <div className="flex p-4">
                                        <Button size="sm" onClick={() => saveEdit(c.id)}>
                                            Sve
                                        </Button>
                                        <Button size="sm" variant="ghost" onClick={cancelEdit}>
                                            Ccle
                                        </Button>
                                        <Button size="sm" variant="destructive" onClick={() => deleteCard(c.id)}>
                                            Dlte
                                        </Button>
                                    </div>
                                )}
                            </Card>
                        );
                    })}
                </div>
            </div>
        </aside>
    );
}