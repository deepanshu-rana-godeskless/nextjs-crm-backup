
import React, { useEffect, useState } from "react";
import { getUserFirstName } from "../lib/user-utils";
import { PromptCard } from "./PromptCard";
import { ContextTag } from "./ContextTag";
import { X, Settings2, Plus, Send } from "lucide-react";
import { IsraSettingsPopover } from "./IsraSettingsPopover";
import { askIsra } from "../services";


export function IsraChatbotMain() {
    const [firstName, setFirstName] = useState("");
    const [inputValue, setInputValue] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [messages, setMessages] = useState<Array<{ role: "user" | "ai"; text: string }>>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setFirstName(getUserFirstName());
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInputValue(e.target.value);
    };

    const handleSend = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!inputValue.trim()) return;
        setIsLoading(true);
        setError(null);
        setMessages((prev) => [...prev, { role: "user", text: inputValue }]);
        try {
            await askIsra(token, prompt, cookies);
            setMessages((prev) => [...prev, { role: "ai", text: answer }]);
        } catch (err: any) {
            setError("Failed to get response. Please try again.");
        } finally {
            setIsLoading(false);
            setInputValue("");
        }
    };

    // Chat UI after response
    if (messages.length > 0) {
        return (
            <div className="flex flex-col items-center justify-center w-full h-full px-4">
                <div className="w-full max-w-lg flex flex-col gap-4 mt-16 mb-8">
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                            <div className={`rounded-xl px-4 py-3 max-w-[80%] text-sm shadow ${msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                                {msg.text}
                            </div>
                        </div>
                    ))}
                </div>
                <form className="w-full max-w-lg flex items-center gap-2 bg-background rounded-xl border px-4 py-3 shadow-sm mt-auto" onSubmit={handleSend}>
                    <input
                        type="text"
                        className="flex-1 bg-transparent outline-none text-sm px-2"
                        placeholder="How can I assist with your field operations today?"
                        value={inputValue}
                        onChange={handleInputChange}
                        disabled={isLoading}
                    />
                    <button type="submit" disabled={isLoading || !inputValue.trim()} className="p-2 text-primary">
                        {isLoading ? <span className="animate-spin"><Send size={20} /></span> : <Send size={20} />}
                    </button>
                </form>
                {error && <div className="text-xs text-red-500 mt-2">{error}</div>}
                <div className="w-full max-w-lg text-center text-xs text-muted-foreground mt-3 mb-2">
                    Uses AI. Verify results.
                </div>
            </div>
        );
    }

    // Initial greeting UI
    return (
        <div className="flex flex-col items-center justify-center w-full h-full px-4">
            {/* Logo and greeting */}
            <div className="flex flex-col items-center justify-center mt-16 mb-8">
                <img
                    src="/fieldlink/assets/isra-logo.png"
                    alt="ISRA Logo"
                    width={72}
                    height={72}
                    className="mb-6"
                />
                <h2 className="text-3xl sm:text-4xl font-bold text-center mb-2">
                    How can I help{firstName ? `, ${firstName}` : ""}?
                </h2>
            </div>
            {/* Suggested prompts */}
            <div className="w-full max-w-lg flex flex-col gap-4 mb-10">
                <PromptCard text="Describe an issue or request… I’ll take care of it." />
                <PromptCard text="Ask about agents, routes, work orders, or customer issues…" />
                <PromptCard text="Need help? Try: ‘Assign a technician to AC repair'" />
            </div>
            {/* Input area */}
            <form className="w-full max-w-lg flex items-center gap-2 bg-background rounded-xl border px-4 py-3 shadow-sm mt-auto" onSubmit={handleSend}>
                <input
                    type="text"
                    className="flex-1 bg-transparent outline-none text-sm px-2"
                    placeholder="How can I assist with your field operations today?"
                    value={inputValue}
                    onChange={handleInputChange}
                    disabled={isLoading}
                />
                {inputValue.trim() ? (
                    <button type="submit" disabled={isLoading} className="p-2 text-primary">
                        {isLoading ? <span className="animate-spin"><Send size={20} /></span> : <Send size={20} />}
                    </button>
                ) : (
                    <IsraSettingsPopover />
                )}
            </form>
            {error && <div className="text-xs text-red-500 mt-2">{error}</div>}
            <div className="w-full max-w-lg text-center text-xs text-muted-foreground mt-3 mb-2">
                Uses AI. Verify results.
            </div>
        </div>
    );
}
