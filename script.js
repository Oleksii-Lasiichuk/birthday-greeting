// ====== CONTENT ======

const PROMPT_TEXT =
  "ми - троє студентів, які хочуть круто, смішно та щиро привітати дуже крутого викладача із днем народження. це викладач ШІ, молодий, активний, красивий. Завжди відкритий до співпраці (як от спільна участь на хакатонах), завжди радий допомогти і проконсультувати. хочеться, щоб привітання було справді крутим, нішовим, і щоб він зацінив. І можливо, відчув, що він є прикладом для нас, і що потрібно продовжувати далі в такому ж дусі. придумай декілька варіантів. підвищи температуру, щоб це виглядало ніби писали студенти.";

const RESPONSE_MD = `Ок, давай без банальщини. Зроблю кілька варіантів — різні по тону: від трохи тролінгу до щирого «респекту». Вибереш або скомбінуєш.

---

### Варіант 1 — «айтішно-іронічний»

З Днем народження!

Ми тут подумали і дійшли висновку, що ви — це рідкісний кейс, коли людина одночасно:

* шарить в ШІ,
* не вигоріла,
* і при цьому ще й норм пояснює.

Зазвичай це три різні людини 😄

Дякуємо за те, що ви не просто «відчитали курс», а реально втягуєте в тему, підтримуєте, відповідаєте навіть на тупі питання (особливо на наші), і вписуєтесь у всякі двіжі типу хакатонів.

Чесно — це дуже відчувається.

Ви для нас приклад того, яким може бути викладач у 2026: не зверху вниз, а поруч.

Бажаємо вам:
щоб моделі сходились,
студенти не ламали дедлайни,
а життя було без багів і з нормальним latency.

І, будь ласка, не міняйтесь. Бо таких як ви — мало.

З повагою,
троє студентів, які точно ще будуть писати вам в 23:47 :)

---

### Варіант 2 — «тепліший, але ще живий»

З Днем народження!

Ми не будемо писати стандартні штуки, бо це було б максимально не про вас.

Ви той викладач, з яким реально хочеться щось робити: йти на хакатони, розбиратись глибше, задавати питання і не боятись виглядати тупо.

І це, чесно, дуже цінно.

Бо коли людина не просто знає, а ще й горить тим, що робить — це зараз рідкість. І це дуже заражає.

Ми багато чого ще не вміємо, але точно знаємо одну штуку:
якщо рухатись так, як ви — буде нормально.

Дякуємо за відкритість, адекватність і за те, що ви «свій», а не просто викладач.

Бажаємо вам не втрачати цей вайб і продовжувати робити те, що ви робите. Бо це реально має значення.

З повагою,
ваші студенти

---

### Варіант 3 — «більш щиро і глибше»

З Днем народження!

Хочеться сказати не просто «вітаємо», а трохи більше.

Ви для нас не тільки викладач ШІ. Ви — приклад того, як виглядає людина, яка на своєму місці.

Ви відкриті, включені, живі в тому, що робите. І це відчувається на кожній парі, на кожній консультації, на кожному спільному двіжі.

І це, якщо чесно, дуже впливає.

Бо коли бачиш такого викладача, починаєш і сам ставитись до всього серйозніше. З'являється відчуття: «о, так можна було».

Дякуємо вам за це.

Бажаємо вам:
не вигоріти (це важливо),
зберегти цей драйв,
і далі качати не тільки моделі, а й людей поруч.

Ви точно це вмієте.

З повагою,
троє студентів, яким пощастило потрапити до вас

---

### Варіант 4 — «трошки нахабний, але в тему»

З Днем народження!

Якщо коротко:
ви — той викладач, якого всі хочуть, але не всім щастить отримати.

Ми, виходить, в топі.

Дякуємо за:
— нормальний людський підхід,
— відсутність пафосу,
— готовність вписуватись у всякі двіжі,
— і за те, що з вами не страшно заходити в складні теми.

Ви робите дуже просту, але рідкісну штуку:
вам не все одно.

І це вирішує.

Тому бажаємо вам тримати цей рівень, не здуватись і не ставати «як всі через 5 років» 🙂

Бо поки що — ви прям топ.

З повагою,
ваші студенти

---

Якщо хочеш — можу:

* зробити ще більш «жорсткий» гумор
* або під конкретні внутрішні жарти (дай пару деталей про нього)
* або оформити це під відео / сценку / мем-привітання (це взагалі буде сильно)`;

// ====== TIMING ======
const PROMPT_CHAR_DELAY = 14; // ms per char while typing the prompt
const THINKING_DELAY = 1400; // ms thinking dots before response
const RESPONSE_TOKEN_DELAY = 18; // ms per token while streaming response
const OVERLAY_DELAY = 10000; // ms after response finishes before image overlay

// ====== UTILITIES ======
function $(id) {
  return document.getElementById(id);
}

function escapeHtml(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function inlineMd(s) {
  // bold **text**
  return s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}

function renderMarkdown(src) {
  const lines = src.split("\n");
  const out = [];
  let inList = false;
  let inPara = false;
  let paraBuf = [];

  const flushPara = () => {
    if (inPara && paraBuf.length) {
      out.push("<p>" + inlineMd(paraBuf.join("<br>")) + "</p>");
    }
    paraBuf = [];
    inPara = false;
  };
  const closeList = () => {
    if (inList) {
      out.push("</ul>");
      inList = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = escapeHtml(raw);

    if (line.startsWith("### ")) {
      flushPara();
      closeList();
      out.push("<h3>" + inlineMd(line.slice(4)) + "</h3>");
    } else if (line.trim() === "---") {
      flushPara();
      closeList();
      out.push("<hr>");
    } else if (line.startsWith("* ") || line.startsWith("— ")) {
      flushPara();
      if (!inList) {
        out.push("<ul>");
        inList = true;
      }
      const txt = line.startsWith("* ") ? line.slice(2) : line.slice(2);
      out.push("<li>" + inlineMd(txt) + "</li>");
    } else if (line.trim() === "") {
      flushPara();
      closeList();
    } else {
      closeList();
      inPara = true;
      paraBuf.push(line);
    }
  }
  flushPara();
  closeList();
  return out.join("\n");
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function scrollToBottom(el) {
  el.scrollTop = el.scrollHeight;
}

// ====== STAGE 1: emoji rain on landing ======
const EMOJIS = ["🎉", "🎂", "🎈", "🎁", "🥳", "🤖", "✨", "🎊", "🍰", "💫"];
let emojiInterval = null;

function startEmojiRain() {
  const field = $("emojiField");
  const spawn = () => {
    const e = document.createElement("div");
    e.className = "floating-emoji";
    e.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    e.style.left = Math.random() * 100 + "vw";
    e.style.fontSize = 30 + Math.random() * 30 + "px";
    const dur = 8 + Math.random() * 7;
    e.style.animationDuration = dur + "s";
    e.style.animationDelay = Math.random() * 2 + "s";
    field.appendChild(e);
    setTimeout(() => e.remove(), (dur + 3) * 1000);
  };
  for (let i = 0; i < 14; i++) spawn();
  emojiInterval = setInterval(spawn, 600);
}

function stopEmojiRain() {
  if (emojiInterval) clearInterval(emojiInterval);
}

// ====== STAGE 2: chat flow ======

async function typePromptInComposer() {
  const target = $("composerText");
  const sendBtn = $("sendBtn");
  target.textContent = "";
  for (let i = 0; i < PROMPT_TEXT.length; i++) {
    target.textContent += PROMPT_TEXT[i];
    if (i === 5) sendBtn.classList.add("active");
    // small randomness for natural feel
    const jitter = Math.random() < 0.06 ? 80 : 0;
    await sleep(PROMPT_CHAR_DELAY + jitter);
  }
}

function addUserMessage(text) {
  const messages = $("messages");
  const wrap = document.createElement("div");
  wrap.className = "message user";
  wrap.innerHTML = `<div class="bubble"></div>`;
  wrap.querySelector(".bubble").textContent = text;
  messages.appendChild(wrap);
  scrollToBottom(messages);
}

function addAssistantMessageShell() {
  const messages = $("messages");
  const wrap = document.createElement("div");
  wrap.className = "message assistant";
  wrap.innerHTML = `
    <div class="ai-row">
      <div class="ai-avatar"></div>
      <div class="ai-name">ChatGPT</div>
    </div>
    <div class="bubble"><div class="thinking"><span></span><span></span><span></span></div></div>
  `;
  messages.appendChild(wrap);
  scrollToBottom(messages);
  return wrap.querySelector(".bubble");
}

function tokenize(src) {
  // split by whitespace but keep separators so we can reconstruct exactly
  const tokens = [];
  const re = /(\s+|[^\s]+)/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    tokens.push(m[0]);
  }
  return tokens;
}

async function streamResponse(bubble) {
  const tokens = tokenize(RESPONSE_MD);
  let acc = "";
  // remove thinking
  bubble.innerHTML = "";
  const messages = $("messages");
  for (let i = 0; i < tokens.length; i++) {
    acc += tokens[i];
    bubble.innerHTML = renderMarkdown(acc) + '<span class="cursor"></span>';
    scrollToBottom(messages);
    await sleep(RESPONSE_TOKEN_DELAY);
  }
  // final render without cursor
  bubble.innerHTML = renderMarkdown(acc);
  scrollToBottom(messages);
}

// ====== STAGE 3: image overlay ======
function showOverlay() {
  const overlay = $("overlay");
  overlay.classList.remove("hidden");
}

// ====== ORCHESTRATION ======
async function runShow() {
  const landing = $("landing");
  const chat = $("chat");

  // fade landing out, fade chat in
  landing.classList.add("hidden");
  chat.classList.remove("hidden");
  // ensure chat starts at opacity 0 then fades in
  chat.style.opacity = "0";
  await sleep(50);
  chat.style.opacity = "1";

  await sleep(900);
  stopEmojiRain();

  // type prompt in composer
  await typePromptInComposer();
  await sleep(450);

  // "send"
  $("composerText").textContent = "";
  $("sendBtn").classList.remove("active");
  addUserMessage(PROMPT_TEXT);

  // assistant shell + thinking
  const bubble = addAssistantMessageShell();
  await sleep(THINKING_DELAY);

  // stream response
  await streamResponse(bubble);

  // wait then show overlay
  await sleep(OVERLAY_DELAY);
  showOverlay();
}

// ====== INIT ======
document.addEventListener("DOMContentLoaded", () => {
  startEmojiRain();
  $("startBtn").addEventListener("click", () => {
    $("startBtn").disabled = true;
    runShow();
  });

  // graceful fallback if birthday.png not present yet — show a styled placeholder
  const overlayImg = $("overlayImg");
  overlayImg.addEventListener("error", () => {
    overlayImg.style.display = "none";
    const overlay = $("overlay");
    if (!overlay.querySelector(".placeholder-card")) {
      const card = document.createElement("div");
      card.className = "placeholder-card";
      card.style.cssText = `
        background: linear-gradient(135deg, #ff6ec4, #7873f5, #4ade80);
        background-size: 300% 300%;
        animation: gradientShift 8s ease infinite;
        padding: 80px 60px;
        border-radius: 24px;
        text-align: center;
        color: #fff;
        font-size: 28px;
        font-weight: 700;
        max-width: 600px;
        box-shadow: 0 30px 80px rgba(0,0,0,0.6);
      `;
      card.innerHTML =
        "🎉<br><br>З Днем народження!<br><br><span style='font-size:14px;font-weight:400;opacity:0.85'>(сюди буде вставлене фото — images/birthday.png)</span>";
      overlay.appendChild(card);
    }
  });
});
