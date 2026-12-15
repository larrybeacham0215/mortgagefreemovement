(function () {
  var cfg = window.MFM || {};

  function money(cents) {
    var n = Number(cents);
    if (!isFinite(n)) n = 0;
    if (n % 100 === 0) return String(n / 100);
    return (n / 100).toFixed(2);
  }

  function fnUrl(name) {
    if (!cfg.supabaseUrl) return "";
    return String(cfg.supabaseUrl).replace(/\/$/, "") + "/functions/v1/" + name;
  }

  function headers() {
    var h = { "Content-Type": "application/json" };
    if (cfg.supabaseAnonKey) {
      h.apikey = cfg.supabaseAnonKey;
      h.Authorization = "Bearer " + cfg.supabaseAnonKey;
    }
    return h;
  }

  var bump = document.getElementById("bump-label");
  if (bump) {
    bump.textContent = "Yes! Add the audiobook for just $" + money(cfg.audiobookPriceCents || 1200);
  }

  var payNote = document.getElementById("pay-note");
  if (payNote && !cfg.paymentsEnabled) {
    payNote.hidden = false;
    payNote.textContent = "The ebook is not open for purchase yet. Nothing will be charged. Please check back soon.";
    var soon = document.querySelector("#pay-form button[type=submit]");
    if (soon) {
      soon.disabled = true;
      soon.textContent = "Opening soon";
    }
  }

  var payForm = document.getElementById("pay-form");
  if (payForm) {
    payForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (!cfg.paymentsEnabled) {
        if (payNote) {
          payNote.hidden = false;
          payNote.textContent = "The ebook is not open for purchase yet. Nothing will be charged. Please check back soon.";
        }
        return;
      }
      var url = fnUrl("create-checkout");
      if (!url) {
        if (payNote) {
          payNote.hidden = false;
          payNote.textContent = "Checkout is not connected yet.";
        }
        return;
      }
      var first = (payForm.querySelector('[name="first_name"]').value || "").trim();
      var email = (payForm.querySelector('[name="email"]').value || "").trim();
      var audiobook = !!payForm.querySelector('[name="audiobook"]').checked;
      if (!first) {
        payNote.hidden = false;
        payNote.textContent = "Please enter your first name.";
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        payNote.hidden = false;
        payNote.textContent = "Please enter a valid email.";
        return;
      }
      var btn = payForm.querySelector("button[type=submit]");
      if (btn) btn.disabled = true;
      fetch(url, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ first_name: first, email: email, audiobook: audiobook })
      }).then(function (res) {
        return res.json().then(function (data) { return { ok: res.ok, data: data }; });
      }).then(function (r) {
        if (r.ok && r.data && r.data.url) {
          location.href = r.data.url;
          return;
        }
        if (btn) btn.disabled = false;
        payNote.hidden = false;
        payNote.textContent = (r.data && r.data.error) || "Checkout could not start. Please try again.";
      }).catch(function () {
        if (btn) btn.disabled = false;
        payNote.hidden = false;
        payNote.textContent = "Checkout could not start. Please try again.";
      });
    });
  }

  // Carry the Stripe session to the thank-you page so it can show the buyer's files.
  var sid = new URLSearchParams(location.search).get("session_id");
  var thanks = "/mortgagefreemovement/order-thank-you/" + (sid ? "?session_id=" + encodeURIComponent(sid) : "");
  if (sid) {
    document.querySelectorAll("a[href='/mortgagefreemovement/order-thank-you/']").forEach(function (a) { a.setAttribute("href", thanks); });
  }

  document.querySelectorAll("[data-upsell='yes']").forEach(function (a) {
    a.addEventListener("click", function (ev) {
      if (!cfg.paymentsEnabled) return;
      ev.preventDefault();
      var session = new URLSearchParams(location.search).get("session_id");
      var url = fnUrl("upsell");
      if (!session || !url) {
        location.href = thanks;
        return;
      }
      a.setAttribute("aria-busy", "true");
      fetch(url, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ session_id: session })
      }).then(function (res) {
        return res.json();
      }).then(function (data) {
        if (data && data.url) location.href = data.url;
        else location.href = (data && data.redirect ? "/mortgagefreemovement" + data.redirect : thanks);
      }).catch(function () {
        location.href = thanks;
      });
    });
  });
})();
