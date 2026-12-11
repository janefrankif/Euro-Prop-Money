'use client';

import React, { useState, useRef } from 'react';
import { MessageCircle, X, Send, Phone, Clock, CheckCheck, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export const WHATSAPP_NUMBER_DISPLAY = '+61 480 802 872';
export const WHATSAPP_NUMBER_RAW = '61480802872';
export const DIRECT_CALL_HREF = 'tel:+61480802872';

const QUICK_PROMPTS = [
  'Hi, I would like to order Euro prop money stacks.',
  'Can I get a bulk production / studio quote?',
  'What is the fastest express delivery time?',
  'Do your €50/€100/€500 notes have 8K hologram specs?',
];

interface WhatsAppLiveChatProps {
  hasProductStickyBar?: boolean;
}

export const WhatsAppLiveChat: React.FC<WhatsAppLiveChatProps> = ({
  hasProductStickyBar = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const sendLinkRef = useRef<HTMLAnchorElement>(null);

  const effectiveMessage =
    message.trim() ||
    'Hello Euro Prop Money team, I have a question about your cinema-grade Euro prop banknotes.';

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER_RAW}?text=${encodeURIComponent(
    effectiveMessage
  )}`;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendLinkRef.current?.click();
  };

  // Position above MobileBottomNav (64px) or SingleProductPage sticky mobile bar (~124px)
  const positionClasses = hasProductStickyBar
    ? 'bottom-32 lg:bottom-6 right-4 sm:right-6'
    : 'bottom-20 md:bottom-6 right-4 sm:right-6';

  return (
    <div className={`fixed ${positionClasses} z-40 flex flex-col items-end gap-3`}>
      {/* Interactive Chat Popover */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            role="dialog"
            aria-label="WhatsApp Live Chat and Direct Call Support"
            className="w-[calc(100vw-2rem)] sm:w-[360px] rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="bg-slate-900 text-white px-4 py-3.5 flex items-center justify-between gap-3 border-b border-slate-800">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative shrink-0">
                  <div className="w-10 h-10 rounded-full bg-[#25D366] flex items-center justify-center text-slate-950 shadow-sm">
                    <MessageCircle className="w-5 h-5 stroke-[2.2]" />
                  </div>
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-slate-900 animate-pulse"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-white truncate">
                      WhatsApp Live Dispatch
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-mono">
                    <Clock className="w-3 h-3 shrink-0" />
                    <span className="truncate">Online · {WHATSAPP_NUMBER_DISPLAY}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close WhatsApp live chat"
                className="min-w-[48px] min-h-[48px] -mr-2 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Conversation Body */}
            <div className="p-4 bg-slate-50 space-y-3 max-h-[340px] overflow-y-auto">
              {/* Incoming Agent Bubble */}
              <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-xs p-3.5 shadow-2xs space-y-2 max-w-[92%]">
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider text-emerald-700 font-bold">
                  <span>Prop Coordinator · Live Desk</span>
                  <span className="text-slate-400">24/7</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Hello! Need help selecting Euro prop stacks, bulk studio quotes, or express delivery? Start a WhatsApp chat below or call us directly.
                </p>
                <div className="flex items-center justify-end gap-1 text-[10px] text-slate-400 font-mono">
                  <span>Instant reply</span>
                  <CheckCheck className="w-3.5 h-3.5 text-emerald-500" />
                </div>
              </div>

              {/* Direct Call Card */}
              <a
                href={DIRECT_CALL_HREF}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-amber-50 hover:bg-amber-100/80 border border-amber-200 transition-colors min-h-[48px] group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono uppercase font-bold text-amber-800 block">
                      Direct Voice Call · 24/7
                    </span>
                    <span className="text-xs font-mono font-extrabold text-slate-900 block truncate">
                      {WHATSAPP_NUMBER_DISPLAY}
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-[10px] font-bold uppercase tracking-wider shrink-0 group-hover:bg-slate-800 transition-colors">
                  Call Now
                </span>
              </a>

              {/* Quick Topics */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-slate-500 font-semibold">
                  <Sparkles className="w-3 h-3 text-emerald-600" />
                  <span>Quick Message Topics</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => setMessage(prompt)}
                      className={`min-h-[48px] sm:min-h-[38px] text-left text-[11px] px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                        message === prompt
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-semibold'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/40'
                      }`}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Composer & Launch WhatsApp */}
            <form
              onSubmit={handleFormSubmit}
              className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
            >
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a WhatsApp message..."
                aria-label="WhatsApp message text"
                className="flex-1 min-h-[48px] bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-colors"
              />
              <a
                ref={sendLinkRef}
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Start WhatsApp chat"
                className="min-w-[48px] min-h-[48px] px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-95 shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>Chat</span>
              </a>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Launcher Pill */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close WhatsApp live chat' : 'Open WhatsApp live chat'}
        className="group relative flex items-center gap-2.5 min-h-[52px] min-w-[52px] px-4 py-3 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-xl hover:shadow-2xl transition-all cursor-pointer active:scale-95 border-2 border-white"
      >
        <span className="relative flex items-center justify-center">
          {isOpen ? (
            <X className="w-5 h-5 stroke-[2.5]" />
          ) : (
            <MessageCircle className="w-5 h-5 stroke-[2.5]" />
          )}
          {!isOpen && (
            <span
              aria-hidden="true"
              className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-slate-950 border border-[#25D366]"
            />
          )}
        </span>
        <span className="hidden sm:inline whitespace-nowrap">
          {isOpen ? 'Close Chat' : 'WhatsApp Live'}
        </span>
      </button>
    </div>
  );
};
