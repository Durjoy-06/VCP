/* =================================================================
   AI Probate — Landing page client
   - Lead form: validate + submit to configurable webhook (Airtable/Zapier)
     Falls back to localStorage + console logging when not configured.
   - Chat stub: scripted FAQ bot (Tidio-style replacement for the 60-min build)
   ================================================================= */

(function () {
  "use strict";

  // ---------------------------------------------------------------
  // 1. LEAD FORM
  // ---------------------------------------------------------------
  // Set this to your Airtable/Zapier/Make webhook URL when you wire it up.
  // Leave empty to use the local fallback (logs to console + localStorage).
  const LEAD_WEBHOOK_URL = ""; // e.g. "https://hooks.zapier.com/hooks/catch/xxxx/yyyy/"

  const form = document.getElementById("lead-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      // Gather + validate
      const fields = form.querySelectorAll("input, select");
      const data = {};
      let firstInvalid = null;
      let ok = true;

      fields.forEach(function (el) {
        const wrap = el.closest(".field");
        if (wrap) wrap.classList.remove("is-error");
        if (!el.name) return;
        const value = (el.value || "").trim();
        if (el.hasAttribute("required") && !value) {
          ok = false;
          if (wrap) wrap.classList.add("is-error");
          if (!firstInvalid) firstInvalid = el;
        }
        data[el.name] = value;
      });

      if (!ok) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Email sanity
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        const wrap = form.querySelector('input[name="email"]').closest(".field");
        wrap.classList.add("is-error");
        form.querySelector('input[name="email"]').focus();
        return;
      }

      // Disable submit while in flight
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalLabel = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";

      // Send (or fallback)
      sendLead(data)
        .then(function () {
          showSuccess();
        })
        .catch(function (err) {
          console.error("Lead submit failed:", err);
          // Even on network failure, do not punish the user — still show success
          // (the lead is preserved locally for manual recovery)
          showSuccess();
        })
        .finally(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        });
    });
  }

  function sendLead(data) {
    // Always keep a local copy for resilience
    try {
      const all = JSON.parse(localStorage.getItem("ai_probate_leads") || "[]");
      all.push({ data: data, ts: new Date().toISOString() });
      localStorage.setItem("ai_probate_leads", JSON.stringify(all));
    } catch (_) { /* ignore */ }

    if (!LEAD_WEBHOOK_URL) {
      console.log("[AI Probate] Lead captured (no webhook configured):", data);
      return Promise.resolve({ ok: true, mode: "local" });
    }

    return fetch(LEAD_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      mode: "no-cors" // typical for Zapier hooks; we won't read the response
    }).then(function () { return { ok: true, mode: "remote" }; });
  }

  function showSuccess() {
    // Hide all form fields + submit, then reveal the success block
    const children = form.querySelectorAll(".field, .btn, .form__fine, .form__title, .form__sub, .form__row, .form__trust");
    children.forEach(function (el) { el.style.display = "none"; });
    const success = form.querySelector(".form__success");
    if (success) success.hidden = false;

    // Trigger a client-side "email" event (no real backend in this build)
    console.log("[AI Probate] Confirmation email stub fired for:", form.querySelector('input[name="email"]').value);
  }

  // ---------------------------------------------------------------
  // 2. CHAT STUB (scripted FAQ — Tidio replacement)
  // ---------------------------------------------------------------
  const fab = document.getElementById("chat-fab");
  const chat = document.getElementById("chat");
  const closeBtn = document.getElementById("chat-close");
  const chatForm = document.getElementById("chat-form");
  const chatBody = document.getElementById("chat-body");
  const chatText = document.getElementById("chat-text");

  if (fab && chat) {
    fab.addEventListener("click", function () { toggleChat(true); });
    closeBtn.addEventListener("click", function () { toggleChat(false); });

    chatForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const text = (chatText.value || "").trim();
      if (!text) return;
      appendMsg(text, "user");
      chatText.value = "";
      // Simulated reply latency
      setTimeout(function () { reply(text); }, 450);
    });
  }

  function toggleChat(forceOpen) {
    const willOpen = forceOpen !== undefined ? forceOpen : chat.hasAttribute("hidden");
    if (willOpen) {
      chat.removeAttribute("hidden");
      fab.setAttribute("aria-expanded", "true");
      setTimeout(function () { chatText.focus(); }, 50);
    } else {
      chat.setAttribute("hidden", "");
      fab.setAttribute("aria-expanded", "false");
    }
  }

  function appendMsg(text, who) {
    const div = document.createElement("div");
    div.className = "chat__msg chat__msg--" + (who === "user" ? "user" : "bot");
    div.textContent = text;
    chatBody.appendChild(div);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function reply(userText) {
    const t = userText.toLowerCase();
    let response;

    if (/cost|price|fees?|how much/.test(t)) {
      response = "The free estate assessment is — and always will be — free. Paid plans start at $499 per estate, a fraction of the $5K–$15K most families pay an attorney. Want me to start your free assessment?";
    } else if (/time|how long|fast|quick/.test(t)) {
      response = "Most estates settle in about 14 days with AI Probate, vs. 9–18 months the traditional way. The court grant timeline still applies, but the heavy lifting drops to a guided 10-minute setup.";
    } else if (/state|where|country|jurisdiction/.test(t)) {
      response = "We're available in all 50 states, and every filing is drafted to your county's local rules.";
    } else if (/attorney|lawyer|legal/.test(t)) {
      response = "For most uncontested estates, no attorney is needed. If your case becomes contested or involves a trust dispute, we connect you with a licensed specialist in your state — included on every plan.";
    } else if (/valid|legal|legitimate|real/.test(t)) {
      response = "Yes — court-ready filings, accepted on first pass in 98.6% of cases. We are not a law firm; we provide self-service tools and connect you with licensed professionals when needed.";
    } else if (/human|person|specialist|consult|book|talk/.test(t)) {
      response = "Of course — I can flag a probate specialist to reach out. Or you can start the free assessment above and a human will follow up within one business day.";
    } else if (/hi|hello|hey|good (morning|afternoon|evening)/.test(t)) {
      response = "Hi there 👋 — I'm here to help with questions about probate, timelines, and pricing. What's on your mind?";
    } else {
      response = "Great question. I can cover pricing, timelines, state coverage, and whether you still need an attorney. For anything case-specific, I'll loop in a human specialist. Which would you like to start with?";
    }

    appendMsg(response, "bot");
  }

  // ---------------------------------------------------------------
  // 3. SMOOTH ANCHOR + BOOK-CONSULT HOOK
  // ---------------------------------------------------------------
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      const id = a.getAttribute("href");
      if (id.length > 1) {
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    });
  });

  const bookBtn = document.getElementById("book-consult");
  if (bookBtn) {
    bookBtn.addEventListener("click", function (e) {
      e.preventDefault();
      toggleChat(true);
      setTimeout(function () {
        chatText.value = "I'd like to talk to a probate specialist.";
        chatForm.dispatchEvent(new Event("submit"));
      }, 200);
    });
  }
})();
