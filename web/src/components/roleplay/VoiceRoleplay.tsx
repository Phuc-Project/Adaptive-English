"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Keyboard, Lightbulb, Mic, RotateCcw, Send, Square, Volume2, VolumeX } from "lucide-react";
import { useSpeech, type AnswerSummary } from "@/components/roleplay/speech";

/**
 * Nhập vai bằng giọng nói kiểu trợ lý ảo (Siri):
 * AI tự dựng bối cảnh + sinh câu hỏi → đọc to → tự bật micro → gửi lời em nói → AI phản hồi và hỏi tiếp.
 * Không dùng câu mẫu có sẵn; toàn bộ câu hỏi do /api/roleplay/conversation sinh theo tình huống.
 */

type Phase = "idle" | "thinking" | "speaking" | "listening" | "ended";
type Turn = { role: "assistant" | "user"; text: string };
type ApiReply = { reply: string; question: string; scene?: string; hintVi?: string; end?: boolean; error?: string };

type RecognitionResult = { isFinal: boolean; 0: { transcript: string } };
type RecognitionEvent = { resultIndex: number; results: ArrayLike<RecognitionResult> };
type Recognition = {
  lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number;
  onresult: ((e: RecognitionEvent) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null;
  start(): void; stop(): void; abort(): void;
};
type RecognitionCtor = new () => Recognition;

const MIN_TURNS_TO_FINISH = 3;
const MAX_HISTORY = 16;

function recognitionCtor(): RecognitionCtor | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as Window & { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition || w.webkitSpeechRecognition;
}

export function VoiceRoleplay({ stationSlug, role, aiRoleName, onComplete }: {
  stationSlug: string; role: 0 | 1; aiRoleName: string; onComplete: (summary: AnswerSummary) => void;
}) {
  const { speak, stop: stopSpeaking } = useSpeech();
  const [phase, setPhase] = useState<Phase>("idle");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [live, setLive] = useState(""); // lời đang nói (interim transcript)
  const [hint, setHint] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [error, setError] = useState("");
  const [handsFree, setHandsFree] = useState(true);
  const [muted, setMuted] = useState(false);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const [micSupported, setMicSupported] = useState(true);
  const [learnerTurns, setLearnerTurns] = useState(0);

  // Ref để callback bất đồng bộ (TTS onEnd, recognition) luôn đọc giá trị mới nhất.
  const phaseRef = useRef<Phase>("idle");
  const historyRef = useRef<Turn[]>([]);
  const sceneRef = useRef("");
  const recRef = useRef<Recognition | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const watchdogRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countsRef = useRef({ mic: 0, text: 0 });
  const handsFreeRef = useRef(handsFree);
  const mutedRef = useRef(muted);
  const logRef = useRef<HTMLDivElement>(null);
  handsFreeRef.current = handsFree;
  mutedRef.current = muted;

  const setPhaseSafe = (p: Phase) => { phaseRef.current = p; setPhase(p); };

  useEffect(() => { setMicSupported(!!recognitionCtor()); }, []);
  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" }); }, [turns, live, phase]);

  const clearWatchdog = () => { if (watchdogRef.current) { clearInterval(watchdogRef.current); watchdogRef.current = null; } };

  const stopListening = useCallback(() => {
    const rec = recRef.current;
    recRef.current = null;
    if (rec) { rec.onresult = null; rec.onerror = null; rec.onend = null; try { rec.abort(); } catch { /* đã dừng */ } }
  }, []);

  // Dọn dẹp khi rời trang: hủy request, micro, giọng đọc.
  useEffect(() => () => {
    abortRef.current?.abort();
    stopListening();
    clearWatchdog();
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, [stopListening]);

  const listen = useCallback(() => {
    const Ctor = recognitionCtor();
    if (!Ctor) { setTyping(true); setPhaseSafe("idle"); return; }
    stopListening();
    stopSpeaking();
    clearWatchdog();
    const rec = new Ctor();
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.continuous = false; // trình duyệt tự ngắt khi em ngừng nói
    rec.maxAlternatives = 1;
    let finalText = "";
    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += `${r[0].transcript} `; else interim += r[0].transcript;
      }
      setLive((finalText + interim).trim());
    };
    rec.onerror = (e) => {
      if (e.error === "aborted") return;
      setError(e.error === "not-allowed"
        ? "Hãy cho phép trình duyệt dùng micro, hoặc bấm biểu tượng bàn phím để gõ."
        : e.error === "no-speech" ? "Leaf chưa nghe thấy gì. Chạm vào quả cầu để nói lại nhé." : "Micro gặp lỗi. Thử lại hoặc gõ câu trả lời.");
    };
    rec.onend = () => {
      recRef.current = null;
      const said = finalText.trim();
      setLive("");
      if (said) { countsRef.current.mic += 1; void send(said); }
      else if (phaseRef.current === "listening") setPhaseSafe("idle");
    };
    recRef.current = rec;
    setError("");
    setLive("");
    setPhaseSafe("listening");
    try { rec.start(); } catch { setPhaseSafe("idle"); setError("Micro chưa sẵn sàng. Chạm lại quả cầu nhé."); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stopListening, stopSpeaking]);

  const afterSpeaking = useCallback(() => {
    clearWatchdog();
    if (phaseRef.current !== "speaking") return;
    if (handsFreeRef.current && recognitionCtor()) listen(); else setPhaseSafe("idle");
  }, [listen]);

  /** Đọc to câu của AI, xong thì tự mở micro (rảnh tay như Siri). */
  const say = useCallback((text: string) => {
    if (mutedRef.current || !("speechSynthesis" in window)) { setPhaseSafe("speaking"); afterSpeaking(); return; }
    setPhaseSafe("speaking");
    speak(text, { id: "voice-roleplay", onEnd: afterSpeaking });
    // Chrome đôi khi không bắn onend → canh bằng trạng thái speechSynthesis.speaking.
    clearWatchdog();
    const startedAt = Date.now();
    watchdogRef.current = setInterval(() => {
      if (Date.now() - startedAt > 1200 && !window.speechSynthesis.speaking && !window.speechSynthesis.pending) afterSpeaking();
    }, 400);
  }, [speak, afterSpeaking]);

  const callApi = useCallback(async (payload: Record<string, unknown>): Promise<ApiReply | null> => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch("/api/roleplay/conversation", {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: controller.signal,
        body: JSON.stringify({ stationSlug, role, history: historyRef.current.slice(-MAX_HISTORY), scene: sceneRef.current || undefined, ...payload }),
      });
      const data: ApiReply = await res.json().catch(() => ({ reply: "", question: "", error: "Phản hồi không hợp lệ." }));
      if (!res.ok || !data.reply || !data.question) throw new Error(data.error || "Leaf chưa trả lời được. Thử lại nhé.");
      return data;
    } catch (e) {
      if (!controller.signal.aborted) setError(e instanceof Error ? e.message : "Không kết nối được Leaf AI.");
      return null;
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
    }
  }, [stationSlug, role]);

  const pushAssistant = (data: ApiReply) => {
    const text = `${data.reply} ${data.question}`.trim();
    if (data.scene) sceneRef.current = data.scene;
    setHint(data.hintVi || "");
    setShowHint(false);
    historyRef.current = [...historyRef.current, { role: "assistant" as const, text }].slice(-MAX_HISTORY);
    setTurns((t) => [...t, { role: "assistant", text }]);
    return text;
  };

  async function start() {
    stopListening(); stopSpeaking(); clearWatchdog();
    historyRef.current = []; sceneRef.current = ""; countsRef.current = { mic: 0, text: 0 };
    setTurns([]); setLearnerTurns(0); setHint(""); setError("");
    setPhaseSafe("thinking");
    const data = await callApi({ start: true });
    if (!data) { setPhaseSafe("idle"); return; }
    say(pushAssistant(data));
  }

  async function send(text: string) {
    const answer = text.trim();
    if (!answer || phaseRef.current === "thinking" || phaseRef.current === "ended") return;
    setTurns((t) => [...t, { role: "user", text: answer }]);
    setPhaseSafe("thinking");
    const data = await callApi({ start: false, answer });
    if (!data) {
      setTurns((t) => t.slice(0, -1)); // bỏ câu chưa gửi được để em nói lại
      setPhaseSafe("idle");
      return;
    }
    historyRef.current = [...historyRef.current, { role: "user" as const, text: answer }].slice(-MAX_HISTORY);
    setLearnerTurns((n) => n + 1);
    const reply = pushAssistant(data);
    if (data.end) {
      if (!mutedRef.current) speak(reply, { id: "voice-roleplay" });
      setPhaseSafe("ended");
      return;
    }
    say(reply);
  }

  function submitTyped() {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    countsRef.current.text += 1;
    stopListening(); stopSpeaking(); clearWatchdog();
    void send(text);
  }

  /** Chạm quả cầu: đang nói → ngắt lời & nghe; đang nghe → dừng; rảnh → nghe. */
  function onOrb() {
    if (turns.length === 0) { void start(); return; }
    if (phase === "thinking" || phase === "ended") return;
    if (phase === "listening") { recRef.current?.stop(); return; } // stop() vẫn trả kết quả đã nghe
    listen();
  }

  function finish() {
    stopListening(); stopSpeaking(); clearWatchdog(); abortRef.current?.abort();
    setPhaseSafe("ended");
    onComplete({ ownLines: null, answered: null, avgScore: null, micAnswers: countsRef.current.mic, textAnswers: countsRef.current.text, correctAnswers: 0 });
  }

  const statusText: Record<Phase, string> = {
    idle: turns.length ? (micSupported ? "Chạm để trả lời" : "Gõ câu trả lời bên dưới") : `Chạm để Leaf (vai ${aiRoleName}) bắt đầu`,
    thinking: "Leaf đang nghĩ…",
    speaking: "Leaf đang nói… (chạm để ngắt lời)",
    listening: "Đang nghe em nói…",
    ended: "Hội thoại đã kết thúc",
  };
  const lastAssistant = [...turns].reverse().find((t) => t.role === "assistant")?.text;

  return (
    <div className="overflow-hidden rounded-2xl bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white shadow-panel">
      <style>{`
        @keyframes vr-spin { to { transform: rotate(360deg); } }
        @keyframes vr-breathe { 0%,100% { transform: scale(1); } 50% { transform: scale(1.08); } }
        @keyframes vr-wave { 0%,100% { transform: scaleY(.35); } 50% { transform: scaleY(1); } }
      `}</style>

      {/* Quả cầu trạng thái */}
      <div className="flex flex-col items-center px-4 pb-4 pt-8">
        <button type="button" onClick={onOrb} disabled={phase === "thinking" || phase === "ended"}
          aria-label={statusText[phase]} className="relative grid h-36 w-36 place-items-center rounded-full outline-none focus-visible:ring-4 focus-visible:ring-white/40 disabled:cursor-default">
          <span aria-hidden className="absolute inset-0 rounded-full blur-xl transition-opacity"
            style={{ background: "conic-gradient(from 0deg,#22d3ee,#a855f7,#ec4899,#f59e0b,#22d3ee)", opacity: phase === "idle" || phase === "ended" ? 0.35 : 0.85,
              animation: phase === "thinking" ? "vr-spin 1.2s linear infinite" : phase === "speaking" ? "vr-spin 4s linear infinite" : undefined }} />
          <span aria-hidden className="absolute inset-3 rounded-full"
            style={{ background: "conic-gradient(from 180deg,#06b6d4,#8b5cf6,#ec4899,#06b6d4)",
              animation: phase === "listening" ? "vr-breathe 1s ease-in-out infinite" : phase === "speaking" ? "vr-breathe 1.6s ease-in-out infinite" : phase === "thinking" ? "vr-spin 2s linear infinite reverse" : undefined }} />
          <span className="relative grid h-24 w-24 place-items-center rounded-full bg-slate-950/80 backdrop-blur">
            {phase === "listening" ? (
              <span className="flex h-8 items-center gap-1" aria-hidden>
                {[0, 1, 2, 3, 4].map((i) => <span key={i} className="h-full w-1.5 rounded-full bg-white" style={{ animation: `vr-wave .9s ease-in-out ${i * 0.12}s infinite` }} />)}
              </span>
            ) : phase === "speaking" ? <Volume2 className="h-9 w-9" /> : phase === "ended" ? <Square className="h-7 w-7" /> : <Mic className="h-9 w-9" />}
          </span>
        </button>
        <p role="status" aria-live="polite" className="mt-4 text-sm font-semibold text-white/80">{statusText[phase]}</p>

        {/* Phụ đề: câu Leaf vừa hỏi hoặc lời em đang nói */}
        <p className="mt-3 min-h-[3.5rem] max-w-xl text-center text-lg font-semibold leading-snug">
          {phase === "listening" ? <span className="text-cyan-200">{live || "…"}</span> : lastAssistant ?? <span className="text-white/50">Leaf sẽ tự tạo tình huống và câu hỏi mới mỗi lần.</span>}
        </p>

        {hint && phase !== "ended" && (
          <button type="button" onClick={() => setShowHint((v) => !v)} className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-white/15">
            <Lightbulb className="h-3.5 w-3.5" />{showHint ? hint : "Gợi ý ý trả lời"}
          </button>
        )}
        {error && <p role="alert" className="mt-3 rounded-lg bg-red-500/15 px-3 py-2 text-center text-sm text-red-200">{error}</p>}
      </div>

      {/* Lịch sử hội thoại */}
      {turns.length > 0 && (
        <div ref={logRef} role="log" aria-label="Lịch sử nhập vai" className="max-h-56 space-y-2 overflow-y-auto border-t border-white/10 px-4 py-3">
          {turns.map((t, i) => (
            <div key={i} className={`flex ${t.role === "user" ? "justify-end" : "justify-start"}`}>
              <p className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${t.role === "user" ? "rounded-br-sm bg-cyan-500/90 text-slate-950" : "rounded-bl-sm bg-white/10"}`}>
                <span className="sr-only">{t.role === "user" ? "Em: " : "Leaf: "}</span>{t.text}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Ô gõ dự phòng */}
      {(typing || !micSupported) && phase !== "ended" && turns.length > 0 && (
        <form onSubmit={(e) => { e.preventDefault(); submitTyped(); }} className="flex gap-2 border-t border-white/10 px-4 py-3">
          <label htmlFor="vr-draft" className="sr-only">Câu trả lời tiếng Anh</label>
          <input id="vr-draft" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={500} placeholder="Type your answer in English…"
            className="min-w-0 flex-1 rounded-xl bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/40 outline-none focus:ring-2 focus:ring-cyan-400" />
          <button type="submit" disabled={!draft.trim() || phase === "thinking"} aria-label="Gửi" className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-500 text-slate-950 disabled:opacity-40"><Send className="h-4 w-4" /></button>
        </form>
      )}

      {/* Điều khiển */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-black/20 px-4 py-3 text-xs">
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => setHandsFree((v) => !v)} aria-pressed={handsFree} className={`rounded-full px-3 py-1.5 font-semibold ${handsFree ? "bg-cyan-500/20 text-cyan-200" : "bg-white/10 text-white/70"}`}>
            {handsFree ? "Rảnh tay: BẬT" : "Rảnh tay: TẮT"}
          </button>
          <button type="button" onClick={() => { setMuted((v) => !v); stopSpeaking(); }} aria-label={muted ? "Bật giọng Leaf" : "Tắt giọng Leaf"} className="grid h-8 w-8 place-items-center rounded-full bg-white/10 hover:bg-white/15">
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          {micSupported && <button type="button" onClick={() => setTyping((v) => !v)} aria-pressed={typing} aria-label="Gõ bằng bàn phím" className={`grid h-8 w-8 place-items-center rounded-full ${typing ? "bg-cyan-500/20 text-cyan-200" : "bg-white/10"} hover:bg-white/15`}><Keyboard className="h-4 w-4" /></button>}
          {turns.length > 0 && <button type="button" onClick={() => void start()} disabled={phase === "thinking"} className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 font-semibold hover:bg-white/15 disabled:opacity-40"><RotateCcw className="h-3.5 w-3.5" />Tình huống mới</button>}
        </div>
        <button type="button" onClick={finish} disabled={learnerTurns < MIN_TURNS_TO_FINISH || phase === "thinking"}
          title={learnerTurns < MIN_TURNS_TO_FINISH ? `Trả lời ít nhất ${MIN_TURNS_TO_FINISH} lượt để hoàn thành` : ""}
          className="rounded-full bg-white px-4 py-1.5 font-bold text-slate-900 disabled:opacity-40">
          Kết thúc ({learnerTurns}/{MIN_TURNS_TO_FINISH})
        </button>
      </div>
    </div>
  );
}
