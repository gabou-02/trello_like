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


export default function Inbox({ onCompose, className }: InboxProps) {
    const [cards, setCards] = React.useState([
        { id: 1, title: "Welcome", body: "Welcome to your inbox." },
    ]);

    const [editingId, setEditingId] = React.useState<number | null>(null);
    const [draftTitle, setDraftTitle] = React.useState("");
    const [draftBody, setDraftBody] = React.useState("");

    const startEdit = (card: { id: number; title: string; body: string }) => {
        setEditingId(card.id);
        setDraftTitle(card.title);
        setDraftBody(card.body);
    };

    const saveEdit = (id: number) => {
        setCards((prev) => prev.map((c) => (c.id === id ? { ...c, title: draftTitle, body: draftBody } : c)));
        setEditingId(null);
    };

    const cancelEdit = () => {
        setEditingId(null);
    };

    const addCard = () => {
        const nextId = cards.length ? Math.max(...cards.map((c) => c.id)) + 1 : 1;
        setCards((prev) => [...prev, { id: nextId, title: "New message", body: "" }]);
        // auto-open editor for new card
        setTimeout(() => {
            const newCard = cards.length ? Math.max(...cards.map((c) => c.id)) + 1 : 1;
            setEditingId(newCard);
            setDraftTitle("New message");
            setDraftBody("");
        }, 0);
    };

    // Add this inside the Inbox component (next to the other handlers)
    const deleteCard = (id: number) => {
        setCards((prev) => prev.filter((c) => c.id !== id));
        if (editingId === id) setEditingId(null);
    };


    return (
        // Positioned to the left and about 20% of the screen width
        <aside
            className={`fixed left-0 top-0 h-screen w-[20%] min-w-[220px] max-w-[320px] bg-white border-r flex flex-col ${className ?? ""}`}
        >
            {/* Header with title and button on the right */}
            <div className="flex items-center justify-between px-4 py-3 border-b">
                <h2 className="text-lg font-semibold">Inbox</h2>
                <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={onCompose}>
                        <Plus className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={addCard}>
                        New
                    </Button>
                </div>
            </div>
            <div className="flex-1 p-4 overflow-auto">
                <div className="space-y-3">
                    {cards.map((c) => {
                        const isEditing = editingId === c.id;
                        return (
                            <Card key={c.id} className="shadow-sm">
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
                                                        // Move focus to body when Enter pressed on title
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
                                    <div className="flex gap-2 px-4 pb-3">
                                        <Button size="sm" onClick={() => saveEdit(c.id)}>
                                            Save
                                        </Button>
                                        <Button size="sm" variant="ghost" onClick={cancelEdit}>
                                            Cancel
                                        </Button>
                                        <div className="flex-1" />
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