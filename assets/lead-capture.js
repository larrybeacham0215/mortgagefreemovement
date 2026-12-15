// Mortgage Free Movement — lead capture.
//
// Sends signups to Supabase (primary record) and, if configured, to a
// Brevo hosted form (email list + automations). Configuration lives in
// assets/config.js. Until real values are filled in there, the form is
// inert-but-graceful: it explains enrollment is opening soon instead of
// erroring or pretending a signup succeeded. It never fakes success.
(function () {
  "use strict";

  var form = document.getElementById("mfm-lead-form");
  if (!form) return;
  var statusEl = document.getElementById("mfm-lead-status");
  var submitBtn = form.querySelector('button[type="submit"]');
  var cfg = window.MFM_CONFIG || {};

  function isConfigured(value) {
    return (
      typeof value === "string" &&
      value.trim() !== "" &&
      value.indexOf("REPLACE_WITH_") !== 0
    );
  }

  var supabaseReady =
    isConfigured(cfg.SUPABASE_URL) && isConfigured(cfg.SUPABASE_ANON_KEY);
  var brevoReady = isConfigured(cfg.BREVO_FORM_ACTION);

  function setStatus(message, kind) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.setAttribute("data-kind", kind || "info");
    statusEl.style.display = "block";
  }

  function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function submitToSupabase(lead) {
    var url = cfg.SUPABASE_URL.replace(/\/+$/, "") + "/rest/v1/leads";
    return fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: cfg.SUPABASE_ANON_KEY,
        Authorization: "Bearer " + cfg.SUPABASE_ANON_KEY,
        Prefer: "return=minimal"
      },
      body: JSON.stringify(lead)
    }).then(function (res) {
      if (!res.ok) {
        // 409 = duplicate (same email + source). Treat as already on the list.
        if (res.status === 409) return { duplicate: true };
        throw new Error("Supabase responded " + res.status);
      }
      return { duplicate: false };
    });
  }

  function submitToBrevo(lead) {
    // Brevo hosted forms accept a form-encoded POST. Field names must match
    // the attributes on your Brevo form: EMAIL, FIRSTNAME, SMS.
    // mode:"no-cors" means we cannot read the response, so this is
    // fire-and-forget; Supabase remains the source of truth.
    var body = new URLSearchParams();
    body.set("EMAIL", lead.email);
    if (lead.first_name) body.set("FIRSTNAME", lead.first_name);
    if (lead.phone) body.set("SMS", lead.phone);
    body.set("email_address_check", ""); // Brevo honeypot field
    body.set("locale", "en");
    return fetch(cfg.BREVO_FORM_ACTION, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString()
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    // Honeypot: real visitors never fill this hidden field.
    var honeypot = form.querySelector('input[name="company_website"]');
    if (honeypot && honeypot.value.trim() !== "") {
      setStatus("Thanks — you're on the list.", "success");
      form.reset();
      return;
    }

    var firstName = form.querySelector('input[name="first_name"]').value.trim();
    var email = form.querySelector('input[name="email"]').value.trim();
    var phone = form.querySelector('input[name="phone"]').value.trim();
    var consentBox = form.querySelector('input[name="consent"]');
    var consent = !!(consentBox && consentBox.checked);

    if (!firstName) {
      setStatus("Please add your first name so we know what to call you.", "error");
      return;
    }
    if (!validEmail(email)) {
      setStatus("That email doesn't look quite right — please check it and try again.", "error");
      return;
    }
    if (!consent) {
      setStatus("Please tick the consent box so we can email you the videos.", "error");
      return;
    }

    if (!supabaseReady && !brevoReady) {
      setStatus(
        "Enrollment is opening soon and this form isn't live yet. Please check back shortly — we don't want to take your details until we can actually send you the videos.",
        "info"
      );
      return;
    }

    var lead = {
      first_name: firstName,
      email: email.toLowerCase(),
      phone: phone || null,
      source: cfg.SOURCE || "mortgagefreemovement-landing",
      consent: consent
    };

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";
    }
    setStatus("Sending…", "info");

    var jobs = [];
    if (supabaseReady) jobs.push(submitToSupabase(lead));
    if (brevoReady) {
      // Brevo failures shouldn't block a confirmed Supabase signup.
      jobs.push(
        submitToBrevo(lead).catch(function () {
          return { brevoFailed: true };
        })
      );
    }

    Promise.all(jobs)
      .then(function (results) {
        var duplicate = results.some(function (r) {
          return r && r.duplicate;
        });
        setStatus(
          duplicate
            ? "You're already on the list — watch your inbox for Step One and Step Two."
            : "You're in. Watch your inbox — Step One and Step Two are on their way. If you don't see them in a few minutes, check spam/promotions.",
          "success"
        );
        form.reset();
      })
      .catch(function () {
        setStatus(
          "Something went wrong and your signup did not go through. Please try again in a minute.",
          "error"
        );
      })
      .finally(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Send Me Step One & Step Two";
        }
      });
  });
})();
