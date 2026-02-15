import React, { useEffect, useState } from "react";
import { getUserFirstName } from "../../lib/user-utils";
import { PromptCard } from "../helpers/prompt-card";
import { IsraSettingsPopover } from "../helpers/isra-setting-popover";
import { askIsraStream } from "../../services";
import { toast } from "sonner";
import { SpinnerCustom } from "@/components/ui/spinner";
import { Send } from "lucide-react";
import { AnimatedDots } from "../helpers/animated-dots";
import { HeroGreeting } from "../helpers/hero-greeting";
import { flushSync } from "react-dom";

export function IsraChatbotMain({
  chatOnly = false,
  inputOnly = false,
}: {
  chatOnly?: boolean;
  inputOnly?: boolean;
} = {}) {
  const [firstName, setFirstName] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<
    Array<{ role: "user" | "ai"; text: string }>
  >([]);
  const [mode, setMode] = useState<"ai" | "rag" | "tools">("tools");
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

    const userText = inputValue;
    setMessages((prev) => [...prev, { role: "user", text: userText }]);
    setInputValue("");

    try {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") || "" : "";

      const res = await askIsraStream(token, userText, [mode]);
      setIsLoading(false);
      if (!res.body) throw new Error("Streaming not supported");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      let fullText = "";
      let visibleText = "";


      // create empty AI message
      setMessages((prev) => [...prev, { role: "ai", text: "" }]);

      // typing controller
      let typingTimer: any = null;

      const startTyping = () => {
        if (typingTimer) return;

        typingTimer = setInterval(() => {
          if (visibleText.length < fullText.length) {
            // reveal 1–2 chars per tick
            visibleText += fullText.slice(visibleText.length, visibleText.length + 2);

            flushSync(() => {
              setMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                  role: "ai",
                  text: visibleText,
                };
                return updated;
              });
            });
          }
        }, 20); // typing speed
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });

        fullText += chunk;

        // ensure typing animation starts once data arrives
        startTyping();
      }

      // wait until all text is rendered
      await new Promise<void>((resolve) => {
        const wait = setInterval(() => {
          if (visibleText.length >= fullText.length) {
            clearInterval(wait);
            resolve();
          }
        }, 30);
      });

      clearInterval(typingTimer);



    } catch (err) {
      console.error(err);
      toast.error("Failed to get response.");
      setError("Failed to get response.");
    }
    finally {
      setIsLoading(false);
    }
  };

  /* ------------------------------------------------------------
     1️⃣ CHAT ONLY MODE (Chat window, no input)
  ------------------------------------------------------------ */
  if (chatOnly) {
    return (
      <div className="w-full max-w-lg flex flex-col gap-4 mt-16 mb-8 mx-auto">
        {messages.length > 0 ? (
          messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"
                }`}
            >
              <div
                className={`rounded-xl px-4 py-3 max-w-[80%] text-sm shadow
                ${msg.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                  }`}
              >
                {msg.text}
              </div>
            </div>
          ))
        ) : (
          <>
            <HeroGreeting firstName={firstName} />

            <div className="w-full max-w-lg flex flex-col gap-4 mb-10">
              <PromptCard text="Describe an issue or request… I’ll take care of it." />
              <PromptCard text="Ask about agents, routes, work orders, or customer issues…" />
              <PromptCard text="Need help? Try: ‘Assign a technician to AC repair'" />
            </div>
          </>
        )}

        {isLoading && (
          <div className="flex items-center gap-2 justify-start">
            <div className="rounded-xl px-4 py-3 max-w-[80%] text-sm shadow bg-muted text-muted-foreground flex items-center gap-2">
              <span>ISRA is thinking</span>
              <AnimatedDots />
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ------------------------------------------------------------
     2️⃣ INPUT ONLY MODE (Only input bar)
  ------------------------------------------------------------ */
  if (inputOnly) {
    return (
      <div className="w-full max-w-lg mx-auto">
        <form
          className="flex items-center gap-2 bg-background rounded-xl border px-4 py-3 shadow-sm"
          onSubmit={handleSend}
        >
          <input
            type="text"
            className="flex-1 bg-transparent outline-none text-sm px-2"
            placeholder="How can I assist with your field operations today?"
            value={inputValue}
            onChange={handleInputChange}
            disabled={isLoading}
          />

          <button
            type="submit"
            disabled={isLoading || !inputValue.trim()}
            className="p-2 text-primary"
          >
            {isLoading ? <SpinnerCustom /> : <Send size={20} />}
          </button>
        </form>

        {error && <div className="text-xs text-red-500 mt-2">{error}</div>}

        <div className="w-full text-center text-xs text-muted-foreground mt-3 mb-2">
          Uses AI. Verify results.
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------
   3️⃣ FULL CHATBOT MODE (Hero, prompts, input, chat)
------------------------------------------------------------ */
  return (
    <div className="flex flex-col w-full h-full px-4">

      {/* CHAT AREA */}
      <div className="flex-1 w-full max-w-lg mx-auto overflow-y-auto pb-4 pt-2">

        {messages.length === 0 ? (
          <>
            <HeroGreeting firstName={firstName} />

            <div className="w-full flex flex-col gap-4 mb-10">
              <PromptCard text="Describe an issue or request… I’ll take care of it." />
              <PromptCard text="Ask about agents, routes, work orders, or customer issues…" />
              <PromptCard text="Need help? Try: ‘Assign a technician to AC repair'" />
            </div>
          </>
        ) : (
          <>
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"
                  } mb-3`}
              >
                <div
                  className={`rounded-xl px-4 py-3 max-w-[80%] text-sm shadow
                ${msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                    }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {/* LOADING STATE */}
            {isLoading && (
              <div className="flex items-center gap-2 justify-start mb-3">
                <div className="rounded-xl px-4 py-3 max-w-[80%] text-sm shadow bg-muted text-muted-foreground flex items-center gap-2">
                  <span>ISRA is thinking</span>
                  <AnimatedDots />
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* INPUT AREA */}
      <form
        className="w-full max-w-lg mx-auto flex items-center gap-2 bg-background rounded-xl border px-4 py-3 shadow-sm mt-auto"
        onSubmit={handleSend}
      >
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
            {isLoading ? <SpinnerCustom className="size-6" /> : <Send size={20} />}
          </button>
        ) : (
          <IsraSettingsPopover mode={mode} setMode={setMode} />)}
      </form>

      {error && <div className="text-xs text-red-500 mt-2 text-center">{error}</div>}

      <div className="w-full max-w-lg mx-auto text-center text-xs text-muted-foreground mt-3 mb-2">
        Uses AI. Verify results.
      </div>
    </div>
  );
}