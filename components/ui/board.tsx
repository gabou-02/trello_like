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


type BoardProps = {
onCompose?: () => void;
className?: string;
};

type Card = {
  id: number;
  title: string;
  body: string;
  due_time: string;
  state: "not started" | "todo" | "in progress" | "done";
};


export default function Board({ onCompose, className }: BoardProps) {
    const [cards, setCards] = React.useState<Card[]>([
        { id: 1, title: "Today", body: "go for a walk", due_time: "16:00", state:"not started"},
        { id: 2, title: "Tomorrow", body: "go to the gym", due_time: "20:00", state:"todo" },
    ]);

    const [editingId, setEditingId] = React.useState<number | null>(null);
    const [draftTitle, setDraftTitle] = React.useState("");
    const [draftBody, setDraftBody] = React.useState("");
    const [draftDueTime, setDraftDueTime] = React.useState("");
    const [draftState, setDraftState] = React.useState<"not started" | "todo" | "in progress" | "done">("not started");

    const startEdit = (card: Card) => {
        setEditingId(card.id);
        setDraftTitle(card.title);
        setDraftBody(card.body);
        setDraftDueTime(card.due_time);
        setDraftState(card.state ?? "not started");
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
            title: "Set time",
            body: "your tasks",
            due_time: "12:00",
            state: "todo"
        }]);
        // auto-open editor for new card
        setTimeout(() => {
            const newCard = cards.length ? Math.max(...cards.map((c) => c.id)) + 1 : 1;
            setEditingId(newCard);
            setDraftTitle("Set time");
            setDraftBody("your tasks");
            setDraftDueTime("12:00");
            setDraftState("todo");
        }, 0);
    };

    const deleteCard = (id: number) => {
        setCards((prev) => prev.filter((c) => c.id !== id));
        if (editingId === id) setEditingId(null);
    };


    return (
        // positionnement de la board et des cards
        <aside
            className={`h-screen grow bg-white border-r flex flex-col ${className ?? ""}`}
        >
            <div className="flex items-center justify-between px-4 py-3 border-b">
                <h2 className="text-lg font-semibold">lepafdepon</h2>
                <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={addCard}>
                        <Plus className="w-4 h-4" />
                    </Button>
                </div>
            </div>
            <div className="flex-1 p-4 overflow-auto">
                <div className="flex gap-3 items-start flex-nowrap max-[720px]:flex-wrap max-[720px]:overflow-visible overflow-x-auto pb-4">
                    {cards.map((c) => {
                        const isEditing = editingId === c.id;
                        return (
                            <Card key={c.id} className="shadow-sm justify-start flex-none min-w-[100px]">
                                <div onClick={() => !isEditing && startEdit(c)} className="cursor-pointer">
                                    <CardHeader>
                                        {isEditing ? (
                                            <input
                                                value={draftTitle}
                                                onChange={(e) => setDraftTitle(e.target.value)}
                                                className="w-full text-sm font-medium border rounded px-2 py-1"
                                                autoFocus
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter") {
                                                        // met le focus sur le textarea
                                                        const next = (e.target as HTMLElement).closest("article")?.querySelector("textarea") as HTMLElement | null;
                                                        next?.focus();
                                                    }
                                                }}
                                            />
                                        ) : (
                                            <CardTitle className="text-sm">{c.title}</CardTitle>
                                        )}
                                    </CardHeader>
                                    <CardContent className="text-sm text-muted-foreground">
                                        
                                        {isEditing ? (
                                            <textarea
                                                value={draftBody}
                                                onChange={(e) => setDraftBody(e.target.value)}
                                                className="w-full text-sm border rounded px-2 py-1 resize-y"
                                                rows={4}
                                            />
                                        ) : (
                                            <div>{c.body}</div>
                                        )}
                                    </CardContent>
                                </div>

                                {isEditing && (
                                    <div className="flex p-4">
                                        <Button size="sm" onClick={() => saveEdit(c.id)}>
                                            Save
                                        </Button>
                                        <Button size="sm" variant="ghost" onClick={cancelEdit}>
                                            Cancel
                                        </Button>
                                        <Button size="sm" variant="destructive" onClick={() => deleteCard(c.id)}>
                                            Delete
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