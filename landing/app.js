(function () {
  "use strict";

  var markdownView = document.getElementById("view-markdown");
  var pdfView = document.getElementById("view-pdf");

  if (pdfView && markdownView) {
    var toggleButtons = Array.prototype.slice.call(document.querySelectorAll(".toggle-button"));
    var sheet = pdfView.querySelector(".sheet");

    toggleButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var view = btn.getAttribute("data-view");
        toggleButtons.forEach(function (b) {
          b.setAttribute("aria-pressed", String(b === btn));
        });
        markdownView.classList.toggle("is-active", view === "markdown");
        pdfView.classList.toggle("is-active", view === "pdf");
        if (view === "pdf" && sheet) {
          sheet.classList.remove("animate");
          void sheet.offsetWidth; /* restart the animation */
          sheet.classList.add("animate");
        }
      });
    });
  }

  var form = document.getElementById("waitlist-form");
  if (!form) { return; }
  var error = document.getElementById("waitlist-error");
  var done = document.getElementById("waitlist-done");
  var keyValue = document.getElementById("key-value");
  var keyCopy = document.getElementById("key-copy");

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    error.hidden = true;
    done.hidden = true;
    var email = form.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      form.email.focus();
      return;
    }
    fetch("https://api.renderdock.dev/v1/keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email })
    })
      .then(function (res) {
        return res.json().then(function (data) {
          if (res.status === 409) {
            error.hidden = false;
            error.innerHTML =
              "That email already has a key — email <a href=\"mailto:hello@renderdock.dev\">hello@renderdock.dev</a> to recover it.";
            return;
          }
          if (!res.ok || !data.key) {
            throw new Error(data.error || ("server said " + res.status));
          }
          keyValue.textContent = data.key;
          form.hidden = true;
          done.hidden = false;
        });
      })
      .catch(function (e) {
        error.hidden = false;
        error.innerHTML =
          "Signup didn't reach the server — try again in a moment, or email " +
          "<a href=\"mailto:hello@renderdock.dev\">hello@renderdock.dev</a>.";
      });
  });

  if (keyCopy) {
    keyCopy.addEventListener("click", function () {
      navigator.clipboard.writeText(keyValue.textContent).then(function () {
        keyCopy.textContent = "Copied";
        setTimeout(function () { keyCopy.textContent = "Copy"; }, 2000);
      });
    });
  }
})();
