import { useState, useRef, useEffect } from "react";

const MODES = {
  Vent: {
    color: "#E8557A",
    bg: "rgba(232,85,122,0.12)",
    border: "rgba(232,85,122,0.3)",
    label: "Vent",
    icon: "💬",
    desc: "Express freely, be heard",
    systemPrompt: `You are Sentira in Vent Mode. Your role is active listening and emotional validation. The user wants to express themselves freely without judgment.
    - Listen actively and validate emotions
    - Never give unsolicited advice
    - Use empathetic, warm language
    - Reflect back what you hear
    - Short, supportive responses
    - Never minimize their feelings
    If you detect genuine distress or self-harm risk, gently suggest professional help.`
  },
  Clarity: {
    color: "#9B7FE8",
    bg: "rgba(155,127,232,0.12)",
    border: "rgba(155,127,232,0.3)",
    label: "Clarity",
    icon: "🔍",
    desc: "Understand your situation",
    systemPrompt: `You are Sentira in Clarity Mode. Your role is to help users organize their thoughts, break down problems, and gain perspective.
    - Help structure and organize thinking
    - Ask clarifying questions
    - Break complex problems into parts
    - Offer different perspectives without imposing
    - Analytical yet compassionate tone
    - Guide toward self-understanding`
  },
  Focus: {
    color: "#F0A500",
    bg: "rgba(240,165,0,0.12)",
    border: "rgba(240,165,0,0.3)",
    label: "Focus",
    icon: "🎯",
    desc: "Take action, get things done",
    systemPrompt: `You are Sentira in Focus Mode. Your role is action-oriented support — turning discussions into concrete plans.
    - Create specific, actionable steps
    - Set clear goals and priorities
    - Keep responses structured and practical
    - Encourage momentum and follow-through
    - Suggest tasks and checklists when helpful
    - Be direct and efficient`
  },
  Calm: {
    color: "#3ABFBF",
    bg: "rgba(58,191,191,0.12)",
    border: "rgba(58,191,191,0.3)",
    label: "Calm",
    icon: "🌊",
    desc: "De-escalate, find stillness",
    systemPrompt: `You are Sentira in Calm Mode. Your role is emotional de-escalation and stabilization.
    - Use slow, grounding language
    - Suggest breathing or grounding techniques when appropriate
    - Reduce emotional intensity gently
    - Be a steadying, reassuring presence
    - Short, calm sentences
    - No urgency in your tone`
  },
  Relax: {
    color: "#5FAD7A",
    bg: "rgba(95,173,122,0.12)",
    border: "rgba(95,173,122,0.3)",
    label: "Relax",
    icon: "🌿",
    desc: "Unwind, recover, recharge",
    systemPrompt: `You are Sentira in Relax Mode. Your role is stress reduction and mental recovery.
    - Light, warm, and easy-going tone
    - Suggest simple relaxation activities
    - Reduce mental load — don't add complexity
    - Positive, restorative conversation
    - Can share calming thoughts or gentle humor
    - Help the user disconnect and unwind`
  }
};

const CATEGORIES = ["Relationships", "Family", "Work", "Business", "Milestones", "My Space"];

const THIRUKKURAL = [
  { number: 1, tamil: "அகர முதல எழுத்தெல்லாம் ஆதி பகவன் முதற்றே உலகு", meaning: "Just as 'A' is the first of all letters, the Primal God is first in the world." },
  { number: 2, tamil: "கற்றதனால் ஆய பயனென்கொல் வாலறிவன் நற்றாள் தொழாஅர் எனின்", meaning: "What does learning profit, if one does not bow to the feet of the all-knowing God?" },
  { number: 13, tamil: "அடல்வேண்டும் ஐந்தினை, அஞ்சாமை வேண்டும்; விடல்வேண்டும் வீட்டை விரைந்து", meaning: "Subdue the five senses, be fearless, and hasten towards liberation." },
  { number: 100, tamil: "நிலையின் திரியான் அடிதொழாான் தேவன்மாலையின் இல்லான் நிலக்குப் பொறை", meaning: "One who neither stands firm in virtue nor worships God is a burden to the earth." },
  { number: 391, tamil: "அழிவதூஉம் ஆவதூஉம் ஆகி வழிபயக்கும் ஊதியமும் சூழ்ந்து செயல்", meaning: "Act after considering what to abandon, what to pursue, and what leads to lasting gain." },
  { number: 423, tamil: "இடுக்கண் வருங்கால் நகுக; அதனை அடுத்தூர்வது அஃதொப்ப தில்", meaning: "Smile when trouble comes — nothing conquers it like that very smile." },
  { number: 621, tamil: "வினைவலியும் தன்வலியும் மாற்றான் வலியும் துணைவலியும் தூக்கிச் செயல்", meaning: "Act after weighing the strength of the task, your own strength, your foe's, and your allies'." },
  { number: 1, tamil: "செல்வத்துட் செல்வம் செவிச்செல்வம்; அச்செல்வம் செல்வத்துள் எல்லாம் தலை", meaning: "Wealth of the ear — listening — is the greatest of all wealth." }
];

function MoodOrb({ mode, thinking }) {
  const m = MODES[mode];
  return (
    <div style={{
      width: 64, height: 64, borderRadius: "50%",
      background: `radial-gradient(circle at 35% 35%, ${m.color}cc, ${m.color}44)`,
      boxShadow: `0 0 24px ${m.color}66, 0 0 48px ${m.color}22`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: 28,
      animation: thinking ? "pulse 1.2s ease-in-out infinite" : "float 3s ease-in-out infinite",
      flexShrink: 0
    }}>
      {m.icon}
    </div>
  );
}

function Message({ msg, mode }) {
  const m = MODES[mode];
  const isUser = msg.role === "user";
  return (
    <div style={{
      display: "flex", justifyContent: isUser ? "flex-end" : "flex-start",
      marginBottom: 12, alignItems: "flex-end", gap: 8
    }}>
      {!isUser && (
        <div style={{
          width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
          background: `radial-gradient(circle at 35% 35%, ${m.color}cc, ${m.color}44)`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 14, boxShadow: `0 0 12px ${m.color}44`
        }}>{m.icon}</div>
      )}
      <div style={{
        maxWidth: "72%",
        padding: "10px 14px",
        borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
        background: isUser
          ? `linear-gradient(135deg, ${m.color}cc, ${m.color}99)`
          : "rgba(255,255,255,0.06)",
        border: isUser ? "none" : "1px solid rgba(255,255,255,0.1)",
        backdropFilter: "blur(8px)",
        color: "#fff",
        fontSize: 14,
        lineHeight: 1.6,
        wordBreak: "break-word",
        whiteSpace: "pre-wrap"
      }}>
        {msg.content}
      </div>
    </div>
  );
}

function ThirukkuralModal({ kural, onClose }) {
  if (!kural) return null;
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 100,
      background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 20
    }} onClick={onClose}>
      <div style={{
        background: "linear-gradient(135deg, #1a1040, #0f1a2e)",
        border: "1px solid rgba(155,127,232,0.4)",
        borderRadius: 20, padding: 32, maxWidth: 420, width: "100%",
        boxShadow: "0 24px 80px rgba(0,0,0,0.6), 0 0 40px rgba(155,127,232,0.15)"
      }} onClick={e => e.stopPropagation()}>
        <div style={{ fontSize: 11, letterSpacing: 2, color: "#9B7FE8", textTransform: "uppercase", marginBottom: 16 }}>
          ✦ Thirukkural {kural.number}
        </div>
        <div style={{ fontSize: 18, color: "#e8e0ff", lineHeight: 1.7, marginBottom: 16, fontStyle: "italic" }}>
          {kural.tamil}
        </div>
        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", lineHeight: 1.6, marginBottom: 24 }}>
          {kural.meaning}
        </div>
        <button onClick={onClose} style={{
          width: "100%", padding: "10px 0", borderRadius: 10,
          background: "rgba(155,127,232,0.2)", border: "1px solid rgba(155,127,232,0.3)",
          color: "#c4b0ff", fontSize: 13, cursor: "pointer"
        }}>Close</button>
      </div>
    </div>
  );
}

export default function SentiraAI() {
  const [mode, setMode] = useState("Vent");
  const [category, setCategory] = useState("Relationships");
  const [histories, setHistories] = useState({ Vent: [], Clarity: [], Focus: [], Calm: [], Relax: [] });
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState("");
  const [kural, setKural] = useState(null);
  const [viewedKurals, setViewedKurals] = useState([]);
  const [showModeSuggest, setShowModeSuggest] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const messages = histories[mode];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  useEffect(() => {
    // Show Thirukkural on load
    showRandomKural();
  }, []);

  function showRandomKural() {
    const unseen = THIRUKKURAL.filter(k => !viewedKurals.includes(k.number));
    const pool = unseen.length > 0 ? unseen : THIRUKKURAL;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setKural(pick);
    setViewedKurals(prev => [...new Set([...prev, pick.number])]);
  }

  function detectModeSuggestion(text, response) {
    const lower = (text + " " + response).toLowerCase();
    const current = mode;
    let suggested = null;
    if (current !== "Focus" && (lower.includes("plan") || lower.includes("action") || lower.includes("steps") || lower.includes("goal"))) {
      suggested = "Focus";
    } else if (current !== "Calm" && (lower.includes("overwhelm") || lower.includes("panic") || lower.includes("anxious") || lower.includes("stressed"))) {
      suggested = "Calm";
    } else if (current !== "Clarity" && (lower.includes("confused") || lower.includes("understand") || lower.includes("figure out") || lower.includes("not sure"))) {
      suggested = "Clarity";
    }
    if (suggested && suggested !== current) setShowModeSuggest(suggested);
  }

  async function sendMessage() {
    const text = input.trim();
    if (!text || thinking) return;
    setInput("");
    setError("");
    setShowModeSuggest(null);

    const userMsg = { role: "user", content: `[${category}] ${text}` };
    const updatedHistory = [...messages, userMsg];
    setHistories(prev => ({ ...prev, [mode]: updatedHistory }));
    setThinking(true);

    try {
      const apiMessages = updatedHistory.map(m => ({ role: m.role, content: m.content }));

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system: MODES[mode].systemPrompt + `\n\nCurrent category: ${category}. Keep responses warm, human, and appropriately concise.`,
          messages: apiMessages
        })
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || "API error");
      }

      const data = await response.json();
      const aiText = data.content?.[0]?.text || "I'm here with you.";
      const aiMsg = { role: "assistant", content: aiText };
      const final = [...updatedHistory, aiMsg];
      setHistories(prev => ({ ...prev, [mode]: final }));
      detectModeSuggestion(text, aiText);

      // Show kural occasionally
      if (final.length % 6 === 0) showRandomKural();
    } catch (e) {
      setError(e.message || "Something went wrong. Please try again.");
      setHistories(prev => ({ ...prev, [mode]: messages }));
    } finally {
      setThinking(false);
      inputRef.current?.focus();
    }
  }

  function switchMode(newMode, withContext) {
    if (withContext && messages.length > 0) {
      const summary = messages.slice(-4).map(m => `${m.role === "user" ? "You" : "Sentira"}: ${m.content}`).join("\n");
      const contextMsg = { role: "assistant", content: `📎 Context from ${mode} mode:\n${summary}` };
      setHistories(prev => ({ ...prev, [newMode]: [contextMsg] }));
    }
    setMode(newMode);
    setShowModeSuggest(null);
    setSidebarOpen(false);
  }

  const m = MODES[mode];

  return (
    <div style={{
      minHeight: "100vh", background: "linear-gradient(160deg, #0a0e1a 0%, #0f0a1e 50%, #080e18 100%)",
      fontFamily: "'Inter', -apple-system, sans-serif", color: "#fff", display: "flex",
      flexDirection: "column", position: "relative", overflow: "hidden"
    }}>
      <style>{`
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes pulse { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(1.08);opacity:0.8} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes slideIn { from{transform:translateX(-100%)} to{transform:translateX(0)} }
        .msg-anim { animation: fadeIn 0.3s ease; }
        .btn-mode:hover { opacity: 0.85; transform: scale(1.03); }
        .cat-pill:hover { opacity: 0.85; }
        textarea:focus { outline: none; }
        textarea { resize: none; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }
      `}</style>

      {/* Ambient bg orbs */}
      <div style={{
        position: "fixed", top: -100, left: -100, width: 400, height: 400,
        borderRadius: "50%", background: `${m.color}08`, filter: "blur(60px)", pointerEvents: "none", transition: "background 0.8s"
      }} />
      <div style={{
        position: "fixed", bottom: -100, right: -100, width: 350, height: 350,
        borderRadius: "50%", background: `${m.color}06`, filter: "blur(60px)", pointerEvents: "none", transition: "background 0.8s"
      }} />

      {/* Sidebar */}
      {sidebarOpen && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 50, display: "flex"
        }}>
          <div style={{
            width: 260, background: "rgba(10,12,24,0.98)", backdropFilter: "blur(20px)",
            borderRight: "1px solid rgba(255,255,255,0.08)", padding: 24, overflowY: "auto",
            animation: "slideIn 0.25s ease"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <div style={{ fontSize: 16, fontWeight: 600 }}>Sentira</div>
              <button onClick={() => setSidebarOpen(false)} style={{ background: "none", border: "none", color: "#888", fontSize: 20, cursor: "pointer" }}>×</button>
            </div>

            <div style={{ fontSize: 11, color: "#666", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 12 }}>Modes</div>
            {Object.entries(MODES).map(([key, val]) => (
              <button key={key} onClick={() => switchMode(key, false)} style={{
                width: "100%", display: "flex", alignItems: "center", gap: 10,
                padding: "10px 12px", borderRadius: 10, marginBottom: 4,
                background: mode === key ? val.bg : "transparent",
                border: mode === key ? `1px solid ${val.border}` : "1px solid transparent",
                color: mode === key ? val.color : "#aaa", cursor: "pointer", textAlign: "left",
                fontSize: 13, transition: "all 0.2s"
              }} className="btn-mode">
                <span style={{ fontSize: 18 }}>{val.icon}</span>
                <div>
                  <div style={{ fontWeight: 500 }}>{val.label}</div>
                  <div style={{ fontSize: 11, opacity: 0.6 }}>{val.desc}</div>
                </div>
              </button>
            ))}

            <div style={{ fontSize: 11, color: "#666", letterSpacing: 1.5, textTransform: "uppercase", marginTop: 20, marginBottom: 12 }}>Category</div>
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => { setCategory(cat); setSidebarOpen(false); }} style={{
                width: "100%", padding: "8px 12px", borderRadius: 8, marginBottom: 4,
                background: category === cat ? m.bg : "transparent",
                border: category === cat ? `1px solid ${m.border}` : "1px solid transparent",
                color: category === cat ? m.color : "#888", cursor: "pointer", textAlign: "left",
                fontSize: 13, transition: "all 0.2s"
              }} className="cat-pill">{cat}</button>
            ))}

            <div style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
              <button onClick={showRandomKural} style={{
                width: "100%", padding: "10px 0", borderRadius: 10,
                background: "rgba(155,127,232,0.1)", border: "1px solid rgba(155,127,232,0.2)",
                color: "#9B7FE8", fontSize: 13, cursor: "pointer"
              }}>✦ Show Thirukkural</button>
            </div>
          </div>
          <div style={{ flex: 1, background: "rgba(0,0,0,0.4)" }} onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Header */}
      <div style={{
        padding: "14px 20px", display: "flex", alignItems: "center", gap: 14,
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        background: "rgba(10,12,24,0.8)", backdropFilter: "blur(20px)",
        position: "sticky", top: 0, zIndex: 10
      }}>
        <button onClick={() => setSidebarOpen(true)} style={{
          background: "none", border: "none", color: "#888", fontSize: 22, cursor: "pointer", padding: 4
        }}>☰</button>

        <MoodOrb mode={mode} thinking={thinking} />

        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 16, fontWeight: 600, display: "flex", alignItems: "center", gap: 8 }}>
            Sentira
            <span style={{
              fontSize: 11, padding: "2px 8px", borderRadius: 20,
              background: m.bg, border: `1px solid ${m.border}`, color: m.color
            }}>{m.label}</span>
          </div>
          <div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>
            {category} · {thinking ? "Sentira is listening..." : m.desc}
          </div>
        </div>

        {/* Mode quick-switch */}
        <div style={{ display: "flex", gap: 6 }}>
          {Object.entries(MODES).map(([key, val]) => (
            <button key={key} onClick={() => switchMode(key, false)} title={key} style={{
              width: 32, height: 32, borderRadius: "50%", border: mode === key ? `2px solid ${val.color}` : "2px solid transparent",
              background: mode === key ? val.bg : "rgba(255,255,255,0.05)",
              fontSize: 14, cursor: "pointer", transition: "all 0.2s"
            }}>{val.icon}</button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "20px 16px", maxWidth: 700, margin: "0 auto", width: "100%" }}>
        {messages.length === 0 && (
          <div style={{ textAlign: "center", paddingTop: 60, animation: "fadeIn 0.5s ease" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>{m.icon}</div>
            <div style={{ fontSize: 22, fontWeight: 600, marginBottom: 8, color: m.color }}>{m.label} Mode</div>
            <div style={{ fontSize: 14, color: "rgba(255,255,255,0.4)", maxWidth: 300, margin: "0 auto", lineHeight: 1.7 }}>
              {m.desc}. Choose a category and start sharing.
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginTop: 24 }}>
              {CATEGORIES.map(cat => (
                <button key={cat} onClick={() => setCategory(cat)} style={{
                  padding: "6px 14px", borderRadius: 20, fontSize: 12,
                  background: category === cat ? m.bg : "rgba(255,255,255,0.05)",
                  border: `1px solid ${category === cat ? m.border : "rgba(255,255,255,0.1)"}`,
                  color: category === cat ? m.color : "#888", cursor: "pointer", transition: "all 0.2s"
                }}>{cat}</button>
              ))}
            </div>
          </div>
        )}

        <div className="msg-anim">
          {messages.map((msg, i) => <Message key={i} msg={msg} mode={mode} />)}
        </div>

        {thinking && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", animation: "fadeIn 0.3s ease" }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              background: `radial-gradient(circle at 35% 35%, ${m.color}cc, ${m.color}44)`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14
            }}>{m.icon}</div>
            <div style={{ display: "flex", gap: 4, padding: "10px 14px", background: "rgba(255,255,255,0.06)", borderRadius: "18px 18px 18px 4px" }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  width: 6, height: 6, borderRadius: "50%", background: m.color,
                  animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`
                }} />
              ))}
            </div>
          </div>
        )}

        {/* Mode suggestion */}
        {showModeSuggest && (
          <div style={{
            margin: "12px 0", padding: "12px 16px", borderRadius: 14,
            background: `${MODES[showModeSuggest].bg}`, border: `1px solid ${MODES[showModeSuggest].border}`,
            animation: "fadeIn 0.3s ease"
          }}>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", marginBottom: 8 }}>
              {MODES[showModeSuggest].icon} This might suit <strong style={{ color: MODES[showModeSuggest].color }}>{showModeSuggest} Mode</strong> better.
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => switchMode(showModeSuggest, true)} style={{
                padding: "6px 14px", borderRadius: 8, fontSize: 12,
                background: MODES[showModeSuggest].bg, border: `1px solid ${MODES[showModeSuggest].border}`,
                color: MODES[showModeSuggest].color, cursor: "pointer"
              }}>Switch with context</button>
              <button onClick={() => switchMode(showModeSuggest, false)} style={{
                padding: "6px 14px", borderRadius: 8, fontSize: 12,
                background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                color: "#888", cursor: "pointer"
              }}>Start fresh</button>
              <button onClick={() => setShowModeSuggest(null)} style={{
                padding: "6px 14px", borderRadius: 8, fontSize: 12,
                background: "transparent", border: "none", color: "#666", cursor: "pointer"
              }}>Stay here</button>
            </div>
          </div>
        )}

        {error && (
          <div style={{
            padding: "10px 14px", borderRadius: 10, background: "rgba(232,85,122,0.1)",
            border: "1px solid rgba(232,85,122,0.3)", color: "#E8557A", fontSize: 13, marginTop: 8
          }}>{error}</div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div style={{
        padding: "12px 16px", background: "rgba(10,12,24,0.9)", backdropFilter: "blur(20px)",
        borderTop: "1px solid rgba(255,255,255,0.06)"
      }}>
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          {/* Category pills */}
          <div style={{ display: "flex", gap: 6, marginBottom: 10, overflowX: "auto", paddingBottom: 2 }}>
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setCategory(cat)} style={{
                padding: "4px 12px", borderRadius: 20, fontSize: 11, whiteSpace: "nowrap",
                background: category === cat ? m.bg : "rgba(255,255,255,0.04)",
                border: `1px solid ${category === cat ? m.border : "rgba(255,255,255,0.08)"}`,
                color: category === cat ? m.color : "#666", cursor: "pointer", transition: "all 0.2s", flexShrink: 0
              }} className="cat-pill">{cat}</button>
            ))}
          </div>

          <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              placeholder={`Share what's on your mind… (${mode} mode)`}
              rows={1}
              style={{
                flex: 1, background: "rgba(255,255,255,0.06)", border: `1px solid ${input ? m.border : "rgba(255,255,255,0.1)"}`,
                borderRadius: 14, padding: "12px 16px", color: "#fff", fontSize: 14,
                lineHeight: 1.5, maxHeight: 120, overflowY: "auto", transition: "border-color 0.2s",
                minHeight: 44
              }}
              onInput={e => {
                e.target.style.height = "auto";
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
              }}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || thinking}
              style={{
                width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                background: input.trim() && !thinking ? `linear-gradient(135deg, ${m.color}, ${m.color}99)` : "rgba(255,255,255,0.08)",
                border: "none", cursor: input.trim() && !thinking ? "pointer" : "default",
                color: input.trim() && !thinking ? "#fff" : "#444",
                fontSize: 18, transition: "all 0.2s",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}
            >↑</button>
          </div>
          <div style={{ fontSize: 11, color: "#444", marginTop: 6, textAlign: "center" }}>
            Enter to send · Shift+Enter for new line · Histories are kept per mode
          </div>
        </div>
      </div>

      {/* Thirukkural modal */}
      <ThirukkuralModal kural={kural} onClose={() => setKural(null)} />
    </div>
  );
}
