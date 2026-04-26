/* ── EmailJS config — keep your own keys ── */
    const PUBLIC_KEY = "fqrtGkdRxL20ewh4M";
    const SERVICE_ID = "service_qw1uc7c";
    const TEMPLATE_ID = "template_6odimmc";
    emailjs.init(PUBLIC_KEY);

    let generatedOTP = "";
    let expiryTime = 0;
    let timerInterval = null;
    let resendTimeout = null;

    /* ── Send OTP ── */
    function sendOTP() {
      const email = document.getElementById("email-input").value.trim().toLowerCase();

      if (!email || !email.includes("@")) {
        return setStatus("send-status", "Please enter a valid email address.", "err");
      }

      const btn = document.getElementById("send-btn");
      btn.disabled = true;
      btn.classList.add("loading");

      // ✅ DEV MODE (skip EmailJS)
      if (email === "uday@gmail.com") {
        generatedOTP = "111111";
        expiryTime = Date.now() + 10 * 60 * 1000;

        document.getElementById("otp-sub").innerHTML =
          `Dev mode: Use <strong>111111</strong> for <strong>${email}</strong>`;

        switchStep("step-otp");
        setProgress(2);
        startTimer();
        startResendCountdown();

        document.getElementById("d0").focus();

        btn.disabled = false;
        btn.classList.remove("loading");

        showToast("Dev mode active (no email sent)", "#f59e0b");
        return;
      }

      // 🔵 NORMAL FLOW (EmailJS)
      generatedOTP = String(Math.floor(100000 + Math.random() * 900000));
      expiryTime = Date.now() + 2 * 60 * 1000;

      emailjs.send(SERVICE_ID, TEMPLATE_ID, { email, passcode: generatedOTP })
        .then(() => {
          document.getElementById("otp-sub").innerHTML =
            `We sent a 6-digit code to <strong>${email}</strong>.`;

          switchStep("step-otp");
          setProgress(2);
          startTimer();
          startResendCountdown();

          document.getElementById("d0").focus();

          btn.disabled = false;
          btn.classList.remove("loading");

          showToast("Code sent! Check your inbox.", "#4ade80");
        })
        .catch(() => {
          setStatus("send-status", "Failed to send. Please try again.", "err");
          btn.disabled = false;
          btn.classList.remove("loading");
        });
    }
    /* ── Verify OTP ── */
    function verifyOTP() {
      const code = [0, 1, 2, 3, 4, 5].map(i => document.getElementById("d" + i).value).join("").trim();
      if (code.length < 6) return setStatus("verify-status", "Please enter all 6 digits.", "err");
      if (Date.now() > expiryTime)
        return setStatus("verify-status", "Code has expired. Please request a new one.", "err");

      const btn = document.getElementById("verify-btn");
      btn.disabled = true; btn.classList.add("loading");

      setTimeout(() => {
        if (code === generatedOTP) {
          clearInterval(timerInterval);
          setStatus("verify-status", "✓ Verified! Signing you in…", "ok");
          showToast("✓ Verified! Welcome back.", "#4ade80");
          btn.classList.remove("loading");

          // ── PLUG IN YOUR CHAT SCREEN / REDIRECT HERE ──
          // e.g. showScreen("chat-screen");
          setTimeout(() => {
            const email = document.getElementById("email-input").value.trim().toLowerCase();
            onLoginSuccess(email); // call your login handler
          }, 900);

        } else {
          setStatus("verify-status", "Incorrect code. Please try again.", "err");
          [0, 1, 2, 3, 4, 5].forEach(i => {
            const el = document.getElementById("d" + i);
            el.value = ""; el.classList.remove("filled");
          });
          document.getElementById("d0").focus();
          btn.disabled = false; btn.classList.remove("loading");
          shakeOTP();
        }
      }, 600);
    }

    /* ── Replace this with your actual post-login logic ── */
    function onLoginSuccess(email) {
      alert("✅ Auth success!\nEmail: " + email + "\n\nPlug in your chat screen here.");
    }

    /* ── Resend ── */
    function resendOTP() {
      [0, 1, 2, 3, 4, 5].forEach(i => {
        const el = document.getElementById("d" + i);
        el.value = "";
        el.classList.remove("filled");
      });

      clearInterval(timerInterval);
      setStatus("verify-status", "", "");

      const email = document.getElementById("email-input").value.trim().toLowerCase();

      // ✅ DEV MODE
      if (email === "uday@gmail.com") {
        generatedOTP = "111111";
        expiryTime = Date.now() + 10 * 60 * 1000;

        startTimer();
        startResendCountdown();

        document.getElementById("d0").focus();
        showToast("Dev OTP reset to 111111", "#f59e0b");
        return;
      }

      // 🔵 NORMAL FLOW
      generatedOTP = String(Math.floor(100000 + Math.random() * 900000));
      expiryTime = Date.now() + 2 * 60 * 1000;

      document.getElementById("resend-btn").disabled = true;
      document.getElementById("timer-dot").classList.remove("expired");

      emailjs.send(SERVICE_ID, TEMPLATE_ID, { email, passcode: generatedOTP })
        .then(() => {
          startTimer();
          startResendCountdown();
          document.getElementById("d0").focus();
          showToast("New code sent!", "#818cf8");
        });
    }
    /* ── Timer ── */
    function startTimer() {
      clearInterval(timerInterval);
      timerInterval = setInterval(() => {
        const rem = expiryTime - Date.now();
        if (rem <= 0) {
          clearInterval(timerInterval);
          document.getElementById("timer-text").textContent = "Code expired";
          document.getElementById("timer-dot").classList.add("expired");
          document.getElementById("resend-btn").disabled = false;
          return;
        }
        const m = Math.floor(rem / 60000);
        const s = Math.floor((rem % 60000) / 1000);
        document.getElementById("timer-text").textContent =
          `Expires in ${m}:${String(s).padStart(2, "0")}`;
      }, 1000);
    }

    function startResendCountdown() {
      const btn = document.getElementById("resend-btn");
      btn.disabled = true; let count = 30;
      btn.textContent = `Resend in ${count}s`;
      clearTimeout(resendTimeout);
      const tick = () => {
        count--;
        if (count <= 0) { btn.textContent = "Resend code"; btn.disabled = false; }
        else { btn.textContent = `Resend in ${count}s`; resendTimeout = setTimeout(tick, 1000); }
      };
      resendTimeout = setTimeout(tick, 1000);
    }

    /* ── Navigation ── */
    function goBack() {
      clearInterval(timerInterval); clearTimeout(resendTimeout);
      switchStep("step-email"); setProgress(1);
      setStatus("send-status", "", ""); setStatus("verify-status", "", "");
      [0, 1, 2, 3, 4, 5].forEach(i => {
        const el = document.getElementById("d" + i);
        el.value = ""; el.classList.remove("filled");
      });
    }

    function switchStep(id) {
      document.querySelectorAll(".step").forEach(s => s.classList.remove("active"));
      document.getElementById(id).classList.add("active");
    }

    function setProgress(step) {
      const d1 = document.getElementById("dot1");
      const d2 = document.getElementById("dot2");
      if (step === 1) { d1.className = "pdot active"; d2.className = "pdot"; }
      else { d1.className = "pdot done"; d2.className = "pdot active"; }
    }

    /* ── Status ── */
    function setStatus(id, msg, type) {
      const el = document.getElementById(id);
      el.className = "status" + (type ? " " + type : "");
      el.textContent = msg;
    }

    /* ── Toast ── */
    function showToast(msg, dotColor = "#818cf8") {
      const t = document.getElementById("toast");
      document.getElementById("toast-msg").textContent = msg;
      const d = document.getElementById("toast-dot");
      d.style.background = dotColor;
      d.style.boxShadow = `0 0 8px ${dotColor}`;
      t.classList.add("show");
      clearTimeout(window._tt);
      window._tt = setTimeout(() => t.classList.remove("show"), 3200);
    }

    /* ── OTP shake on wrong ── */
    function shakeOTP() {
      const row = document.querySelector(".otp-row");
      const moves = [7, -7, 6, -6, 4, -4, 2, 0];
      let i = 0;
      const tick = () => {
        row.style.transform = `translateX(${moves[i]}px)`;
        i++; if (i < moves.length) setTimeout(tick, 42);
      };
      tick();
    }

    /* ── OTP digit events ── */
    document.querySelectorAll(".otp-digit").forEach((input, i) => {
      input.addEventListener("input", () => {
        input.value = input.value.replace(/\D/g, "").slice(-1);
        input.classList.toggle("filled", !!input.value);
        if (input.value && i < 5) document.getElementById("d" + (i + 1)).focus();
        const all = [0, 1, 2, 3, 4, 5].every(j => document.getElementById("d" + j).value);
        if (all) setTimeout(verifyOTP, 250);
      });
      input.addEventListener("keydown", e => {
        if (e.key === "Backspace" && !input.value && i > 0) {
          const prev = document.getElementById("d" + (i - 1));
          prev.classList.remove("filled"); prev.focus();
        }
        if (e.key === "Enter") verifyOTP();
      });
      input.addEventListener("paste", e => {
        const p = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
        p.split("").forEach((ch, j) => {
          const el = document.getElementById("d" + j);
          if (el) { el.value = ch; el.classList.add("filled"); }
        });
        e.preventDefault();
        document.getElementById(`d${Math.min(p.length - 1, 5)}`).focus();
        if (p.length === 6) setTimeout(verifyOTP, 250);
      });
    });

    document.getElementById("email-input").addEventListener("keydown", e => {
      if (e.key === "Enter") sendOTP();
    });
