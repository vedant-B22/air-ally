import React, { useState, useEffect } from "react";
import { ChatMessage, CurrentEnvironmentData } from "@/types";
import { Language, translations } from "@/lib/i18n/translations";

interface ChatAssistantProps {
  env: CurrentEnvironmentData;
  currentLang: Language;
}

export const ChatAssistant: React.FC<ChatAssistantProps> = ({ env, currentLang }) => {
  const t = translations[currentLang];
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Hello! I'm grounded in ${env.city}'s live AQI (${env.pollutants.us_aqi}). Ask me any quick questions about your day, errands, commute, or child's activities.`,
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length <= 1) {
        return [
          {
            id: "welcome",
            role: "assistant",
            content: `Hello! I'm grounded in ${env.city}'s live AQI (${env.pollutants.us_aqi}). Ask me any quick questions about your day, errands, commute, or child's activities.`,
            timestamp: Date.now(),
          },
        ];
      }
      return prev;
    });
  }, [env.city, env.pollutants.us_aqi]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = input.trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: query,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          context: {
            city: env.city,
            aqi: env.pollutants.us_aqi,
            dominantPollutant: env.pollutants.dominantPollutant,
            summary: `Current AQI ${env.pollutants.us_aqi}, PM2.5 ${env.pollutants.pm2_5}`,
          },
        }),
      });

      if (!res.ok) {
        throw new Error("Chat request failed");
      }

      const data = await res.json();
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: `${data.reply}\n\n*${data.disclaimer}*`,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content: `In ${env.city}, current AQI is ${env.pollutants.us_aqi}. For sensitive individuals, avoid outdoor workouts during morning/evening inversion hours. *${t.medicalDisclaimer}*`,
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section
      aria-labelledby="chat-heading"
      className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6 flex flex-col gap-4"
    >
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h2 id="chat-heading" className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>💬</span> {t.chatAssistantTitle}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Grounded in {env.city} air data. Fast, safe answers for daily activities.
          </p>
        </div>
        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
          AQI {env.pollutants.us_aqi}
        </span>
      </div>

      {/* Message List */}
      <div
        className="h-56 overflow-y-auto space-y-3 p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs"
        role="log"
        aria-live="polite"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.role === "user" ? "items-end" : "items-start"
            }`}
          >
            <div
              className={`max-w-[85%] rounded-2xl p-3 leading-relaxed ${
                msg.role === "user"
                  ? "bg-teal-600 text-white rounded-br-none"
                  : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-700 rounded-bl-none shadow-xs"
              }`}
            >
              {msg.content.split("\n\n").map((part, i) => (
                <p key={i} className={i > 0 ? "mt-1.5 text-[10px] text-slate-600 dark:text-slate-300 italic" : ""}>
                  {part}
                </p>
              ))}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="text-slate-600 dark:text-slate-300 text-xs italic flex items-center gap-1.5">
            <span className="animate-spin">⏳</span> Thinking...
          </div>
        )}
      </div>

      {/* Chat Form */}
      <form onSubmit={handleSend} className="flex gap-2">
        <label htmlFor="chat-input" className="sr-only">
          {t.askQuestionPlaceholder}
        </label>
        <input
          id="chat-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.askQuestionPlaceholder}
          maxLength={350}
          className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-xs font-bold transition-colors min-h-[44px]"
        >
          {t.send}
        </button>
      </form>
    </section>
  );
};
