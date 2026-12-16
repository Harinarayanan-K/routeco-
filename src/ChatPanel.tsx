import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUp, ArrowUpRight, Compass, PackageCheck, RotateCcw, Route, X } from "lucide-react";
import ChatMark from "./ChatMark";
import { answerChat, welcomeReply } from "./chatAssistant";
import type { ChatAction, ChatMessage, QuoteFlow } from "./chatAssistant";
import useReducedMotionPreference from "./useReducedMotionPreference";

export type ChatPanelProps = { open: boolean; onClose: (restoreFocus?: boolean) => void };
const query = "(max-width: 640px)";
const subscribe = (notify: () => void) => {
  const media = window.matchMedia(query);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};
const starterIcons = [Route, Compass, PackageCheck, ArrowUpRight];

export default function ChatPanel({ open, onClose }: ChatPanelProps) {
  const location = useLocation();
  const contextSlug = location.pathname.startsWith("/services/") ? location.pathname.split("/")[2] : undefined;
  const dialog = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const nextId = useRef(2);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [{ id: 1, role: "assistant", ...welcomeReply(contextSlug) }]);
  const [flow, setFlow] = useState<QuoteFlow>(null);
  const [input, setInput] = useState("");
  const compact = useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
  const reduced = useReducedMotionPreference();

  useEffect(() => {
    setMessages(previous => previous.length === 1
      ? [{ ...previous[0], ...welcomeReply(contextSlug) }]
      : previous);
  }, [contextSlug]);

  useEffect(() => {
    const node = dialog.current;
    if (!node || !open) return;
    if (compact) node.showModal(); else node.show();
    (compact ? closeRef.current : inputRef.current)?.focus({ preventScroll: true });
    const escape = (event: globalThis.KeyboardEvent) => {
      const activeModal = document.querySelector("dialog:modal");
      if (activeModal && activeModal !== node) return;
      if (event.key === "Tab" && compact) {
        const controls = Array.from(node.querySelectorAll<HTMLElement>("a[href], button:not(:disabled), textarea:not(:disabled), summary"))
          .filter(element => element.getClientRects().length > 0);
        const first = controls[0], last = controls.at(-1);
        if (event.shiftKey && (document.activeElement === first || !node.contains(document.activeElement))) {
          event.preventDefault(); last?.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !node.contains(document.activeElement))) {
          event.preventDefault(); first?.focus();
        }
      }
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", escape, true);
    return () => { window.removeEventListener("keydown", escape, true); node.close(); };
  }, [open, compact, onClose]);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => log.current?.scrollTo({ top: log.current.scrollHeight, behavior: reduced ? "instant" : "smooth" }));
    return () => cancelAnimationFrame(frame);
  }, [messages, open, reduced]);

  useEffect(() => {
    const node = inputRef.current;
    if (!node) return;
    node.style.height = "auto";
    node.style.height = `${Math.min(node.scrollHeight, 88)}px`;
  }, [input, open]);

  useEffect(() => {
    if (!open || !compact) return;
    const viewport = window.visualViewport;
    const update = () => {
      dialog.current?.style.setProperty("--chat-viewport", `${viewport?.height || window.innerHeight}px`);
      dialog.current?.style.setProperty("--chat-keyboard", `${Math.max(0, window.innerHeight - (viewport?.height || window.innerHeight) - (viewport?.offsetTop || 0))}px`);
    };
    update();
    viewport?.addEventListener("resize", update);
    viewport?.addEventListener("scroll", update);
    return () => { viewport?.removeEventListener("resize", update); viewport?.removeEventListener("scroll", update); };
  }, [compact, open]);

  function send(text: string, command?: string) {
    const value = text.trim().slice(0, 1000);
    if (!value) return;
    const result = answerChat(value, flow, command, contextSlug);
    const userMessage: ChatMessage = { id: nextId.current++, role: "user", text: value };
    const assistantMessage: ChatMessage = { id: nextId.current++, role: "assistant", ...result.reply };
    setMessages(previous => [...previous.slice(-58), userMessage, assistantMessage]);
    setFlow(result.flow);
    setInput("");
  }
  function submit(event: FormEvent) { event.preventDefault(); send(input); }
  function keyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); send(input); }
  }
  function restart() {
    setMessages([{ id: nextId.current++, role: "assistant", ...welcomeReply(contextSlug) }]);
    setFlow(null);
    setInput("");
    inputRef.current?.focus({ preventScroll: true });
  }
  const latest = messages.filter(message => message.role === "assistant").at(-1)?.id;
  const initial = messages.length === 1;

  function actionElement(action: ChatAction, index: number, starter = false) {
    const Icon = starterIcons[index % starterIcons.length];
    const content = <>{starter && <Icon size={18} strokeWidth={1.3} />}<span>{action.label}</span>{action.to || action.href ? <ArrowUpRight size={13} /> : null}</>;
    if (action.to) return <Link key={action.label} to={action.to} state={action.quote ? { chatQuote: action.quote } : undefined} onClick={() => onClose(false)}>{content}</Link>;
    if (action.href) return <a key={action.label} href={action.href}>{content}</a>;
    return <button key={action.label} type="button" onClick={() => send(action.label, action.command)}>{content}</button>;
  }

  return (
    <dialog ref={dialog} id="routeco-chat-panel" className="routeco-chat-panel" data-modal={compact}
      aria-labelledby="routeco-chat-title" aria-modal={compact} onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => {
        if (event.target !== event.currentTarget || !compact) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
      }}>
      <div className="chat-panel-inner">
        <header className="chat-panel-header">
          <span className="chat-panel-brand"><ChatMark /></span>
          <div><h2 id="routeco-chat-title">Routeco concierge</h2><p>Freight. Personally guided.</p></div>
          <div className="chat-header-actions">
            <button type="button" onClick={restart} aria-label="Start new conversation" title="Start new conversation"><RotateCcw size={15} strokeWidth={1.4} /></button>
            <button ref={closeRef} type="button" onClick={() => onClose()} aria-label="Close chat"><X size={19} strokeWidth={1.4} /></button>
          </div>
        </header>
        <div ref={log} className="chat-conversation" role="log" aria-label="Conversation with Routeco assistant" aria-live="polite" aria-relevant="additions" data-lenis-prevent>
          {initial && <div className="chat-welcome"><span className="chat-eyebrow">A WORLD OF POSSIBILITIES</span><h3>Where to next<span>?</span></h3><span className="chat-welcome-line" aria-hidden="true"><i /><i /></span></div>}
          {messages.map(message => (
            <article key={message.id} className={`chat-message chat-message-${message.role}`}>
              {!initial && <span className="chat-message-author">{message.role === "assistant" ? "Routeco" : "You"}</span>}
              <p>{message.text}</p>
              {message.summary && <dl className="chat-quote-summary">
                <div><dt>Service</dt><dd>{message.summary.service}</dd></div>
                <div><dt>From</dt><dd>{message.summary.origin}</dd></div>
                <div><dt>To</dt><dd>{message.summary.destination}</dd></div>
                <div><dt>Cargo</dt><dd>{message.summary.cargo}</dd></div>
              </dl>}
              {message.actions && <div className={initial ? "chat-start-actions" : "chat-message-actions"}>
                {message.actions.filter(action => message.id === latest || !action.command).map((action, index) => actionElement(action, index, initial))}
              </div>}
            </article>
          ))}
        </div>
        <footer className="chat-panel-footer">
          <form className="chat-composer" onSubmit={submit} aria-label="Message Routeco assistant">
            <label className="sr-only" htmlFor="routeco-chat-input">Your message</label>
            <textarea ref={inputRef} id="routeco-chat-input" value={input} rows={1} maxLength={1000}
              onChange={event => setInput(event.target.value)} onKeyDown={keyDown} placeholder={flow ? "Add your shipment details…" : "Ask about your next shipment…"} />
            <button type="submit" disabled={!input.trim()} aria-label="Send message"><ArrowUp size={19} strokeWidth={1.6} /></button>
          </form>
          {input.length > 880 && <span className="chat-input-count">{input.length}/1000</span>}
          <details className="chat-about"><summary>Automated guidance <span aria-hidden="true">·</span> About this assistant</summary><p>Answers use Routeco’s service information, with no live rates or shipment records. Chat messages stay in this tab and aren’t sent to a chatbot provider. Review your quote or open an email draft to contact our team.</p></details>
        </footer>
      </div>
    </dialog>
  );
}
