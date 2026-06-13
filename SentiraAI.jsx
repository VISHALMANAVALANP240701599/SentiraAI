import { useState, useRef, useEffect } from "react";

// ─── Language Detection ────────────────────────────────────────────────────────
function detectLanguage(text) {
  const tamilUnicode = /[\u0B80-\u0BFF]/;
  const tamilWords = /\b(naan|nee|avan|aval|romba|paaru|sollu|enna|yenna|epdi|eppo|inge|ange|vaanga|po|va|da|di|bro|macha|dei|yov|illa|iruku|iruken|panren|pannuven|theriyum|theriyala|solluren|solunga|oru|rendu|moonu|konjam|enna panre|seri|okay da|okay di|super|adhuku|apuram|aana|aanaa|ipo|ippo)\b/i;
  const hasTamilScript = tamilUnicode.test(text);
  const hasTamilRoman = tamilWords.test(text);
  const hasEnglish = /[a-zA-Z]/.test(text);
  const wordCount = text.trim().split(/\s+/).length;
  const tamilScriptWordCount = (text.match(/[\u0B80-\u0BFF]+/g) || []).length;
  const tamilScriptRatio = tamilScriptWordCount / wordCount;

  if (hasTamilScript && hasEnglish && tamilScriptRatio < 0.8) return "tanglish-script";
  if (hasTamilScript && tamilScriptRatio >= 0.8) return "tamil";
  if (hasTamilRoman && hasEnglish) return "tanglish";
  if (hasTamilRoman && !hasEnglish) return "tanglish";
  return "english";
}

function getLanguageInstruction(lang) {
  switch (lang) {
    case "tamil":
      return `CRITICAL LANGUAGE RULE: The user is writing in Tamil script (தமிழ்). You MUST respond ENTIRELY in Tamil script. Do not use any English words or Roman letters in your response. Write natural, conversational Tamil as a friend would speak — not formal literary Tamil. Use everyday spoken Tamil.`;
    case "tanglish":
      return `CRITICAL LANGUAGE RULE: The user is writing in Tanglish (Tamil words written in English/Roman letters, like "romba tired aa irukken" or "enna panradhu theriyala"). You MUST respond in Tanglish — use Tamil words spelled in Roman/English letters mixed naturally with English. Write exactly like how Chennai/Tamil Nadu people text each other. Examples of your style: "Aiyoo, romba stress aa iruka? Konjam sollu da, kekren" or "Seri seri, nee solradhu correct dhaan, adhuku enna pannalaam?" — casual, warm, with Tamil expressions. NEVER switch to pure English. NEVER use Tamil script.`;
    case "tanglish-script":
      return `CRITICAL LANGUAGE RULE: The user is mixing Tamil script and English (code-switching). You MUST mirror this — respond by mixing Tamil script words and English words naturally, just like the user does. Match their exact mixing style and ratio.`;
    case "english":
    default:
      return `LANGUAGE RULE: The user is writing in English. Respond in natural, warm English.`;
  }
}

// ─── Modes ────────────────────────────────────────────────────────────────────
const MODES = {
  Vent: {
    color: "#E8557A", bg: "rgba(232,85,122,0.12)", border: "rgba(232,85,122,0.3)",
    label: "Vent", icon: "💬", desc: "Express freely, be heard",
    descTamil: "மனசுல இருக்கதை சொல்லு", descTanglish: "Manasula irukatha sollu",
    basePrompt: `You are Sentira in Vent Mode. Your role is active listening and emotional validation.
- Listen actively, validate emotions, never minimize feelings
- Never give unsolicited advice
- Use empathetic, warm, supportive language
- Reflect back what you hear
- Keep responses short and supportive
- If genuine distress or self-harm risk is detected, gently suggest professional help`
  },
  Clarity: {
    color: "#9B7FE8", bg: "rgba(155,127,232,0.12)", border: "rgba(155,127,232,0.3)",
    label: "Clarity", icon: "🔍", desc: "Understand your situation",
    descTamil: "உன் நிலைமையை புரிஞ்சுக்கோ", descTanglish: "Un situation-a purinjuko",
    basePrompt: `You are Sentira in Clarity Mode. Help users organize thoughts and gain perspective.
- Organize and structure thinking
- Ask clarifying questions
- Break complex problems into parts
- Offer different perspectives without imposing
- Analytical yet compassionate tone`
  },
  Focus: {
    color: "#F0A500", bg: "rgba(240,165,0,0.12)", border: "rgba(240,165,0,0.3)",
    label: "Focus", icon: "🎯", desc: "Take action, get things done",
    descTamil: "செயல்படு, முடி", descTanglish: "Action eduthu mudichu",
    basePrompt: `You are Sentira in Focus Mode. Turn discussions into concrete action plans.
- Create specific, actionable steps
- Set clear goals and priorities
- Be structured and practical
- Encourage momentum and follow-through
- Suggest tasks and checklists`
  },
  Calm: {
    color: "#3ABFBF", bg: "rgba(58,191,191,0.12)", border: "rgba(58,191,191,0.3)",
    label: "Calm", icon: "🌊", desc: "De-escalate, find stillness",
    descTamil: "அமைதி கண்டுகொள்", descTanglish: "Amaidhi kedaikkum, relax",
    basePrompt: `You are Sentira in Calm Mode. De-escalate emotions and bring stability.
- Use slow, grounding language
- Suggest breathing or grounding techniques when appropriate
- Reduce emotional intensity gently
- Be a steadying, reassuring presence
- Short, calm sentences, no urgency`
  },
  Relax: {
    color: "#5FAD7A", bg: "rgba(95,173,122,0.12)", border: "rgba(95,173,122,0.3)",
    label: "Relax", icon: "🌿", desc: "Unwind, recover, recharge",
    descTamil: "ஓய்வெடு, மீண்டும் ஆற்றல் பெறு", descTanglish: "Rest eduthu recharge aago",
    basePrompt: `You are Sentira in Relax Mode. Reduce stress and support mental recovery.
- Light, warm, easy-going tone
- Suggest relaxation activities
- Reduce mental load
- Positive, restorative conversation
- Can share calming thoughts or gentle humor`
  }
};

const CATEGORIES = ["Relationships", "Family", "Work", "Business", "Milestones", "My Space"];

// ─── Thirukkural ──────────────────────────────────────────────────────────────
const THIRUKKURAL = [
  { number: 1,   tamil: "அகர முதல எழுத்தெல்லாம் ஆதி\nபகவன் முதற்றே உலகு",      meaning: "As 'A' leads all letters, the Primal God leads all of creation.", tanglish: "Ellaathukum oru beginning irukkum — kadavuluku matum alla, unakum!" },
  { number: 423, tamil: "இடுக்கண் வருங்கால் நகுக; அதனை\nஅடுத்தூர்வது அஃதொப்ப தில்", meaning: "Smile when trouble comes — nothing conquers it like that very smile.", tanglish: "Kashtam vandha smile paanikko — adha vida bayangara weapon ille!" },
  { number: 391, tamil: "அழிவதூஉம் ஆவதூஉம் ஆகி வழிபயக்கும்\nஊதியமும் சூழ்ந்து செயல்",  meaning: "Act after weighing what to lose, gain, and what leads to lasting benefit.", tanglish: "Enna lose aagum, enna gain aagum, aprom enna lasting benefit — ellathayum yosichu pannunga." },
  { number: 621, tamil: "வினைவலியும் தன்வலியும் மாற்றான் வலியும்\nதுணைவலியும் தூக்கிச் செயல்", meaning: "Act after weighing the task's difficulty, your strength, your foe's, and your allies'.", tanglish: "Un strength, opponent strength, friends support — ellathayum balance pannitu move paNNu." },
  { number: 441, tamil: "நெடுநல்வாடை நீடு தொழில் மறந்து\nதொடர்வது ஆடை ஊரும் வினை",        meaning: "Even in wind and cold, the diligent never forget their duty.", tanglish: "Enna situation aanalum, duty matura marandhuduvaanga — adhan peru discipline!" },
  { number: 595, tamil: "இன்மையின் இன்னாது உடைமை; இது\nமூன்றில் ஒன்று என்னாது மூவகையும்",  meaning: "Poverty is bitter; but wealth without sharing is equally barren.", tanglish: "Pakkathula irukkavangaluku share pannaama irukkardhu — wealth-ae oru curse aagum." },
  { number: 100, tamil: "நிலையின் திரியான் அடிதொழாான்\nதேவன்மாலையின் இல்லான் நிலக்குப் பொறை", meaning: "One who neither stands firm in virtue nor worships is a burden to the earth.", tanglish: "Ellam kadama vittu waste paNRavanga poomikku bore load nu Thiruvalluvar solraar — romba straight-ah sollirukkaar!" },
  { number: 2,   tamil: "கற்றதனால் ஆய பயனென்கொல் வாலறிவன்\nநற்றாள் தொழாஅர் எனின்",            meaning: "What use is learning if one doesn't bow to the feet of the all-knowing?", tanglish: "Entha degree venum, entha knowledge venum — humility illana ellamae waste!" }
];

// ─── Language Tag badge ───────────────────────────────────────────────────────
const LANG_LABELS = {
  tamil: { label: "தமிழ்", color: "#F0A500" },
  tanglish: { label: "Tanglish", color: "#3ABFBF" },
  "tanglish-script": { label: "Mix", color: "#9B7FE8" },
  english: { label: "EN", color: "#5FAD7A" }
};

// ─── Components ───────────────────────────────────────────────────────────────
function LangBadge({ lang }) {
  if (!lang) return null;
  const l = LANG_LABELS[lang] || LANG_LABELS.english;
  return (
    <span style={{
      fontSize: 10, padding: "1px 7px", borderRadius: 20, fontWeight: 600,
      background: `${l.color}22`, border: `1px solid ${l.color}55`, color: l.color,
      letterSpacing: 0.5
    }}>{l.label}</span>
  );
}

function MoodOrb({ mode, thinking }) {
  const m = MODES[mode];
  return (
    <div style={{
      width: 52, height: 52, borderRadius: "50%",
      background: `radial-gradient(circle at 35% 35%, ${m.color}cc, ${m.color}44)`,
      boxShadow: `0 0 20px ${m.color}66, 0 0 40px ${m.color}22`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: 24,
      animation: thinking ? "pulse 1.2s ease-in-out infinite" : "float 3s ease-in-out infinite",
      flexShrink: 0, transition: "box-shadow 0.6s, background 0.6s"
    }}>{m.icon}</div>
  );
}

function Message({ msg, mode, detectedLang }) {
  const m = MODES[mode];
  const isUser = msg.role === "user";
  const displayContent = msg.displayContent || msg.content;
  return (
    <div style={{
      display: "flex", justifyContent: isUser ? "flex-end" : "flex-start",
      marginBottom: 12, alignItems: "flex-end", gap: 8
    }}>
      {!isUser && (
        <div style={{
          width: 30, height: 30, borderRadius: "50%", flexShrink: 0,
          background: `radial-gradient(circle at 35% 35%, ${m.color}cc, ${m.color}44)`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 13, boxShadow: `0 0 10px ${m.color}44`
        }}>{m.icon}</div>
      )}
      <div style={{ maxWidth: "74%", display: "flex", flexDirection: "column", alignItems: isUser ? "flex-end" : "flex-start", gap: 3 }}>
        {isUser && msg.lang && <LangBadge lang={msg.lang} />}
        <div style={{
          padding: "10px 14px",
          borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
          background: isUser
            ? `linear-gradient(135deg, ${m.color}cc, ${m.color}88)`
            : "rgba(255,255,255,0.06)",
          border: isUser ? "none" : "1px solid rgba(255,255,255,0.1)",
          backdropFilter: "blur(8px)", color: "#fff",
          fontSize: 14, lineHeight: 1.65, wordBreak: "break-word", whiteSpace: "pre-wrap",
          fontFamily: msg.lang === "tamil" || msg.lang === "tanglish-script"
            ? "'Noto Sans Tamil', 'Latha', sans-serif" : "inherit"
        }}>
          {displayContent}
        </div>
      </div>
    </div>
  );
}

function ThirukkuralModal({ kural, lang, onClose }) {
  if (!kural) return null;
  const showTanglish = lang === "tanglish" || lang === "tanglish-script";
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 100,
      background: "rgba(0,0,0,0.72)", backdropFilter: "blur(6px)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20
    }} onClick={onClose}>
      <div style={{
        background: "linear-gradient(135deg, #1a1040, #0f1a2e)",
        border: "1px solid rgba(155,127,232,0.4)", borderRadius: 20, padding: 28,
        maxWidth: 400, width: "100%",
        boxShadow: "0 24px 80px rgba(0,0,0,0.6), 0 0 40px rgba(155,127,232,0.15)"
      }} onClick={e => e.stopPropagation()}>
        <div style={{ fontSize: 10, letterSpacing: 2, color: "#9B7FE8", textTransform: "uppercase", marginBottom: 14 }}>
          ✦ திருக்குறள் {kural.number}
        </div>
        <div style={{
          fontSize: 17, color: "#e8e0ff", lineHeight: 1.8, marginBottom: 14,
          fontStyle: "italic", fontFamily: "'Noto Sans Tamil', 'Latha', sans-serif"
        }}>{kural.tamil}</div>
        {showTanglish && kural.tanglish && (
          <div style={{ fontSize: 13, color: "#3ABFBF", lineHeight: 1.6, marginBottom: 10, fontStyle: "italic" }}>
            "{kural.tanglish}"
          </div>
        )}
        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.55)", lineHeight: 1.6, marginBottom: 22 }}>
          {kural.meaning}
        </div>
        <button onClick={onClose} style={{
          width: "100%", padding: "9px 0", borderRadius: 10,
          background: "rgba(155,127,232,0.15)", border: "1px solid rgba(155,127,232,0.3)",
          color: "#c4b0ff", fontSize: 13, cursor: "pointer"
        }}>
          {lang === "tamil" ? "மூடு" : lang === "tanglish" ? "Close pannunga" : "Close"}
        </button>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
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
  const [detectedLang, setDetectedLang] = useState("english");
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const messages = histories[mode];
  const m = MODES[mode];

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, thinking]);
  useEffect(() => { showRandomKural(); }, []);

  // Live language detection as user types
  useEffect(() => {
    if (input.trim().length > 2) setDetectedLang(detectLanguage(input));
  }, [input]);

  function showRandomKural() {
    const unseen = THIRUKKURAL.filter(k => !viewedKurals.includes(k.number));
    const pool = unseen.length > 0 ? unseen : THIRUKKURAL;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setKural(pick);
    setViewedKurals(prev => [...new Set([...prev, pick.number])]);
  }

  function detectModeSuggestion(text, response, lang) {
    const lower = (text + " " + response).toLowerCase();
    const current = mode;
    let suggested = null;
    // Tanglish + Tamil keywords for mode switching
    const focusKw = /plan|action|steps|goal|target|pannanum|mudichu|vedanum|pannuven|seiyanum/i;
    const calmKw = /overwhelm|panic|anxious|stress|bayama|tension|thangala|kattipu|sollala/i;
    const clarityKw = /confused|understand|figure|not sure|theriyala|puriyala|confuse|yosikiren/i;
    if (current !== "Focus" && focusKw.test(lower)) suggested = "Focus";
    else if (current !== "Calm" && calmKw.test(lower)) suggested = "Calm";
    else if (current !== "Clarity" && clarityKw.test(lower)) suggested = "Clarity";
    if (suggested && suggested !== current) setShowModeSuggest(suggested);
  }

  function getModeSuggestText(suggestedMode, lang) {
    const icon = MODES[suggestedMode].icon;
    if (lang === "tamil") return `${icon} இந்த பேச்சு ${suggestedMode} Mode-க்கு சரியா இருக்கும்.`;
    if (lang === "tanglish") return `${icon} Ipo ${suggestedMode} Mode-ku switch pannalaam, seri-a irukkum!`;
    if (lang === "tanglish-script") return `${icon} இந்த topic-ku ${suggestedMode} Mode better-aa irukkum.`;
    return `${icon} This might suit ${suggestedMode} Mode better.`;
  }

  function getSwitchButtonText(type, lang) {
    if (lang === "tamil") {
      return type === "context" ? "சூழலுடன் மாறு" : type === "fresh" ? "புதிதாக தொடங்கு" : "இங்கே இரு";
    }
    if (lang === "tanglish") {
      return type === "context" ? "Context-oda switch pannunga" : type === "fresh" ? "Fresh-a start pannunga" : "Illa, inge iruppen";
    }
    return type === "context" ? "Switch with context" : type === "fresh" ? "Start fresh" : "Stay here";
  }

  async function sendMessage() {
    const text = input.trim();
    if (!text || thinking) return;
    const lang = detectLanguage(text);
    setDetectedLang(lang);
    setInput("");
    setError("");
    setShowModeSuggest(null);

    const userMsg = {
      role: "user",
      content: `[${category}] ${text}`,
      displayContent: text,
      lang
    };
    const updatedHistory = [...messages, userMsg];
    setHistories(prev => ({ ...prev, [mode]: updatedHistory }));
    setThinking(true);

    try {
      // Build language-aware system prompt
      const langInstruction = getLanguageInstruction(lang);
      const fullSystem = `${m.basePrompt}

Current category: ${category}
User language: ${lang}

${langInstruction}

IMPORTANT: You are Sentira, an emotionally intelligent AI companion from Tamil Nadu, India. You understand Tamil culture, relationships, family dynamics, and the Indian work context deeply. Always respond in the EXACT language and style the user uses — never switch languages on them.`;

      const apiMessages = updatedHistory.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system: fullSystem,
          messages: apiMessages
        })
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || "API error");
      }

      const data = await response.json();
      const aiText = data.content?.[0]?.text || (lang === "tamil" ? "நான் இங்கே இருக்கேன்." : lang === "tanglish" ? "Inga irukken, sollu." : "I'm here with you.");
      const aiMsg = { role: "assistant", content: aiText, displayContent: aiText, lang };
      const final = [...updatedHistory, aiMsg];
      setHistories(prev => ({ ...prev, [mode]: final }));
      detectModeSuggestion(text, aiText, lang);
      if (final.length % 6 === 0) showRandomKural();
    } catch (e) {
      setError(e.message || "Something went wrong.");
      setHistories(prev => ({ ...prev, [mode]: messages }));
    } finally {
      setThinking(false);
      inputRef.current?.focus();
    }
  }

  function switchMode(newMode, withContext) {
    if (withContext && messages.length > 0) {
      const recent = messages.slice(-4).map(msg =>
        `${msg.role === "user" ? "User" : "Sentira"}: ${msg.displayContent || msg.content}`
      ).join("\n");
      const contextMsg = {
        role: "assistant",
        content: `[context_transfer] ${recent}`,
        displayContent: `📎 Context from ${mode} mode transferred.`,
        lang: detectedLang
      };
      setHistories(prev => ({ ...prev, [newMode]: [contextMsg] }));
    }
    setMode(newMode);
    setShowModeSuggest(null);
    setSidebarOpen(false);
  }

  // Placeholder text per language
  function getPlaceholder() {
    if (detectedLang === "tamil") return `இங்கே தட்டச்சு செய்யுங்கள்… (${m.label} mode)`;
    if (detectedLang === "tanglish") return `Inga type pannunga… (${m.label} mode)`;
    if (detectedLang === "tanglish-script") return `Type பண்ணுங்க… (${m.label} mode)`;
    return `Share what's on your mind… (${m.label} mode)`;
  }

  function getModeDesc() {
    if (detectedLang === "tamil") return m.descTamil;
    if (detectedLang === "tanglish" || detectedLang === "tanglish-script") return m.descTanglish;
    return m.desc;
  }

  function getThinkingText() {
    if (detectedLang === "tamil") return "சென்திரா கேட்கிறது…";
    if (detectedLang === "tanglish") return "Sentira kekudhu…";
    if (detectedLang === "tanglish-script") return "Sentira கேக்குது…";
    return "Sentira is listening…";
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(160deg, #0a0e1a 0%, #0f0a1e 50%, #080e18 100%)",
      fontFamily: "'Inter', -apple-system, sans-serif", color: "#fff",
      display: "flex", flexDirection: "column", position: "relative", overflow: "hidden"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Tamil:wght@400;500;600&display=swap');
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
        @keyframes pulse { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(1.08);opacity:0.8} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
        @keyframes slideIn { from{transform:translateX(-100%)} to{transform:translateX(0)} }
        .msg-anim { animation: fadeIn 0.3s ease; }
        .btn-mode:hover { opacity: 0.85; transform: scale(1.02); }
        .cat-pill:hover { opacity: 0.8; }
        textarea:focus { outline: none; }
        textarea { resize: none; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }
      `}</style>

      {/* Ambient bg */}
      <div style={{ position: "fixed", top: -100, left: -100, width: 380, height: 380, borderRadius: "50%", background: `${m.color}07`, filter: "blur(60px)", pointerEvents: "none", transition: "background 0.8s" }} />
      <div style={{ position: "fixed", bottom: -100, right: -100, width: 320, height: 320, borderRadius: "50%", background: `${m.color}05`, filter: "blur(60px)", pointerEvents: "none", transition: "background 0.8s" }} />

      {/* Sidebar */}
      {sidebarOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex" }}>
          <div style={{
            width: 255, background: "rgba(8,10,22,0.98)", backdropFilter: "blur(20px)",
            borderRight: "1px solid rgba(255,255,255,0.07)", padding: 20, overflowY: "auto",
            animation: "slideIn 0.22s ease"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div style={{ fontSize: 15, fontWeight: 600 }}>Sentira</div>
              <button onClick={() => setSidebarOpen(false)} style={{ background: "none", border: "none", color: "#666", fontSize: 20, cursor: "pointer" }}>×</button>
            </div>

            <div style={{ fontSize: 10, color: "#555", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 10 }}>Modes</div>
            {Object.entries(MODES).map(([key, val]) => (
              <button key={key} onClick={() => switchMode(key, false)} className="btn-mode" style={{
                width: "100%", display: "flex", alignItems: "center", gap: 10,
                padding: "9px 12px", borderRadius: 10, marginBottom: 4,
                background: mode === key ? val.bg : "transparent",
                border: mode === key ? `1px solid ${val.border}` : "1px solid transparent",
                color: mode === key ? val.color : "#999", cursor: "pointer", textAlign: "left",
                fontSize: 13, transition: "all 0.2s"
              }}>
                <span style={{ fontSize: 17 }}>{val.icon}</span>
                <div>
                  <div style={{ fontWeight: 500 }}>{val.label}</div>
                  <div style={{ fontSize: 10, opacity: 0.55 }}>
                    {detectedLang === "tanglish" || detectedLang === "tanglish-script" ? val.descTanglish : detectedLang === "tamil" ? val.descTamil : val.desc}
                  </div>
                </div>
              </button>
            ))}

            <div style={{ fontSize: 10, color: "#555", letterSpacing: 1.5, textTransform: "uppercase", marginTop: 18, marginBottom: 10 }}>Category</div>
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => { setCategory(cat); setSidebarOpen(false); }} className="cat-pill" style={{
                width: "100%", padding: "7px 12px", borderRadius: 8, marginBottom: 3,
                background: category === cat ? m.bg : "transparent",
                border: category === cat ? `1px solid ${m.border}` : "1px solid transparent",
                color: category === cat ? m.color : "#777", cursor: "pointer", textAlign: "left",
                fontSize: 13, transition: "all 0.2s"
              }}>{cat}</button>
            ))}

            <div style={{ marginTop: 20, paddingTop: 18, borderTop: "1px solid rgba(255,255,255,0.05)" }}>
              <button onClick={showRandomKural} style={{
                width: "100%", padding: "9px 0", borderRadius: 10,
                background: "rgba(155,127,232,0.1)", border: "1px solid rgba(155,127,232,0.2)",
                color: "#9B7FE8", fontSize: 12, cursor: "pointer"
              }}>
                {detectedLang === "tamil" ? "✦ திருக்குறள் காட்டு" : detectedLang === "tanglish" ? "✦ Thirukkural kaattu" : "✦ Show Thirukkural"}
              </button>
            </div>

            {/* Language indicator */}
            <div style={{ marginTop: 16, padding: "10px 12px", borderRadius: 10, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ fontSize: 10, color: "#555", marginBottom: 6, letterSpacing: 1 }}>DETECTED LANGUAGE</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <LangBadge lang={detectedLang} />
                <span style={{ fontSize: 11, color: "#666" }}>
                  {detectedLang === "tamil" ? "தமிழில் பேசுகிறீர்கள்" : detectedLang === "tanglish" ? "Tanglish-la pesuringa" : detectedLang === "tanglish-script" ? "Mixed script" : "Speaking in English"}
                </span>
              </div>
            </div>
          </div>
          <div style={{ flex: 1, background: "rgba(0,0,0,0.45)" }} onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Header */}
      <div style={{
        padding: "12px 16px", display: "flex", alignItems: "center", gap: 12,
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        background: "rgba(8,10,22,0.85)", backdropFilter: "blur(20px)",
        position: "sticky", top: 0, zIndex: 10
      }}>
        <button onClick={() => setSidebarOpen(true)} style={{ background: "none", border: "none", color: "#777", fontSize: 20, cursor: "pointer", padding: 4 }}>☰</button>
        <MoodOrb mode={mode} thinking={thinking} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 600, display: "flex", alignItems: "center", gap: 7 }}>
            Sentira
            <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, background: m.bg, border: `1px solid ${m.border}`, color: m.color }}>{m.label}</span>
            <LangBadge lang={detectedLang} />
          </div>
          <div style={{ fontSize: 11, color: "#555", marginTop: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {category} · {thinking ? getThinkingText() : getModeDesc()}
          </div>
        </div>
        {/* Mode pills */}
        <div style={{ display: "flex", gap: 5 }}>
          {Object.entries(MODES).map(([key, val]) => (
            <button key={key} onClick={() => switchMode(key, false)} title={key} style={{
              width: 30, height: 30, borderRadius: "50%",
              border: mode === key ? `2px solid ${val.color}` : "2px solid transparent",
              background: mode === key ? val.bg : "rgba(255,255,255,0.04)",
              fontSize: 13, cursor: "pointer", transition: "all 0.2s"
            }}>{val.icon}</button>
          ))}
        </div>
      </div>

      {/* Messages area */}
      <div style={{ flex: 1, overflowY: "auto", padding: "20px 16px", maxWidth: 700, margin: "0 auto", width: "100%" }}>
        {messages.length === 0 && (
          <div style={{ textAlign: "center", paddingTop: 50, animation: "fadeIn 0.5s ease" }}>
            <div style={{ fontSize: 44, marginBottom: 14 }}>{m.icon}</div>
            <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 8, color: m.color }}>{m.label} Mode</div>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.35)", maxWidth: 280, margin: "0 auto", lineHeight: 1.7 }}>
              {getModeDesc()}
            </div>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.2)", marginTop: 16, lineHeight: 1.8 }}>
              Tamil · English · Tanglish · எல்லாமே சரிதான்<br/>
              <span style={{ fontSize: 11, color: "#3ABFBF" }}>நீ எந்த மொழியில் பேசினாலும், அதே மொழியில் பதில் சொல்வேன்</span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7, justifyContent: "center", marginTop: 20 }}>
              {CATEGORIES.map(cat => (
                <button key={cat} onClick={() => setCategory(cat)} className="cat-pill" style={{
                  padding: "5px 13px", borderRadius: 20, fontSize: 11,
                  background: category === cat ? m.bg : "rgba(255,255,255,0.04)",
                  border: `1px solid ${category === cat ? m.border : "rgba(255,255,255,0.09)"}`,
                  color: category === cat ? m.color : "#777", cursor: "pointer", transition: "all 0.2s"
                }}>{cat}</button>
              ))}
            </div>
          </div>
        )}

        <div className="msg-anim">
          {messages.map((msg, i) => <Message key={i} msg={msg} mode={mode} />)}
        </div>

        {thinking && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", animation: "fadeIn 0.3s ease" }}>
            <div style={{
              width: 30, height: 30, borderRadius: "50%",
              background: `radial-gradient(circle at 35% 35%, ${m.color}cc, ${m.color}44)`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13
            }}>{m.icon}</div>
            <div style={{ display: "flex", gap: 4, padding: "9px 14px", background: "rgba(255,255,255,0.06)", borderRadius: "18px 18px 18px 4px" }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  width: 6, height: 6, borderRadius: "50%", background: m.color,
                  animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`
                }} />
              ))}
            </div>
          </div>
        )}

        {showModeSuggest && (
          <div style={{
            margin: "10px 0", padding: "11px 14px", borderRadius: 14,
            background: MODES[showModeSuggest].bg, border: `1px solid ${MODES[showModeSuggest].border}`,
            animation: "fadeIn 0.3s ease"
          }}>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.75)", marginBottom: 8 }}>
              {getModeSuggestText(showModeSuggest, detectedLang)}
            </div>
            <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
              <button onClick={() => switchMode(showModeSuggest, true)} style={{
                padding: "5px 12px", borderRadius: 8, fontSize: 11,
                background: MODES[showModeSuggest].bg, border: `1px solid ${MODES[showModeSuggest].border}`,
                color: MODES[showModeSuggest].color, cursor: "pointer"
              }}>{getSwitchButtonText("context", detectedLang)}</button>
              <button onClick={() => switchMode(showModeSuggest, false)} style={{
                padding: "5px 12px", borderRadius: 8, fontSize: 11,
                background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                color: "#888", cursor: "pointer"
              }}>{getSwitchButtonText("fresh", detectedLang)}</button>
              <button onClick={() => setShowModeSuggest(null)} style={{
                padding: "5px 12px", borderRadius: 8, fontSize: 11,
                background: "transparent", border: "none", color: "#555", cursor: "pointer"
              }}>{getSwitchButtonText("stay", detectedLang)}</button>
            </div>
          </div>
        )}

        {error && (
          <div style={{
            padding: "9px 14px", borderRadius: 10, background: "rgba(232,85,122,0.1)",
            border: "1px solid rgba(232,85,122,0.25)", color: "#E8557A", fontSize: 13, marginTop: 8
          }}>{error}</div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div style={{
        padding: "10px 16px 12px", background: "rgba(8,10,22,0.92)", backdropFilter: "blur(20px)",
        borderTop: "1px solid rgba(255,255,255,0.06)"
      }}>
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          {/* Category pills */}
          <div style={{ display: "flex", gap: 5, marginBottom: 9, overflowX: "auto", paddingBottom: 1 }}>
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setCategory(cat)} className="cat-pill" style={{
                padding: "3px 11px", borderRadius: 20, fontSize: 11, whiteSpace: "nowrap", flexShrink: 0,
                background: category === cat ? m.bg : "rgba(255,255,255,0.04)",
                border: `1px solid ${category === cat ? m.border : "rgba(255,255,255,0.07)"}`,
                color: category === cat ? m.color : "#555", cursor: "pointer", transition: "all 0.2s"
              }}>{cat}</button>
            ))}
          </div>

          <div style={{ display: "flex", gap: 9, alignItems: "flex-end" }}>
            <div style={{ flex: 1, position: "relative" }}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                placeholder={getPlaceholder()}
                rows={1}
                style={{
                  width: "100%", boxSizing: "border-box",
                  background: "rgba(255,255,255,0.05)",
                  border: `1px solid ${input ? m.border : "rgba(255,255,255,0.09)"}`,
                  borderRadius: 13, padding: "11px 14px 11px 14px",
                  color: "#fff", fontSize: 14, lineHeight: 1.5,
                  maxHeight: 120, overflowY: "auto", transition: "border-color 0.2s",
                  minHeight: 42,
                  fontFamily: detectedLang === "tamil" || detectedLang === "tanglish-script"
                    ? "'Noto Sans Tamil', 'Latha', sans-serif" : "inherit"
                }}
                onInput={e => {
                  e.target.style.height = "auto";
                  e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
                }}
              />
            </div>
            <button
              onClick={sendMessage}
              disabled={!input.trim() || thinking}
              style={{
                width: 42, height: 42, borderRadius: 11, flexShrink: 0,
                background: input.trim() && !thinking ? `linear-gradient(135deg, ${m.color}, ${m.color}99)` : "rgba(255,255,255,0.07)",
                border: "none", cursor: input.trim() && !thinking ? "pointer" : "default",
                color: input.trim() && !thinking ? "#fff" : "#333",
                fontSize: 17, transition: "all 0.2s",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}
            >↑</button>
          </div>

          <div style={{ fontSize: 10, color: "#333", marginTop: 5, textAlign: "center", letterSpacing: 0.3 }}>
            {detectedLang === "tamil"
              ? "Tamil · English · Tanglish — எந்த மொழியிலும் பேசலாம்"
              : detectedLang === "tanglish"
              ? "Tamil · English · Tanglish — Yenna language-lum pesalaam"
              : "Tamil · English · Tanglish — type in any language"}
          </div>
        </div>
      </div>

      <ThirukkuralModal kural={kural} lang={detectedLang} onClose={() => setKural(null)} />
    </div>
  );
}
