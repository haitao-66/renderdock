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
  var error = document.getElementById("waitlist-error");
  var done = document.getElementById("waitlist-done");

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    error.hidden = true;
    var email = form.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      form.email.focus();
      return;
    }
    fetch("https://api.renderdock.dev/v1/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email })
    })
      .then(function (res) {
        if (!res.ok) { throw new Error("server said " + res.status); }
        form.hidden = true;
        done.hidden = false;
      })
      .catch(function () {
        error.hidden = false;
        error.innerHTML =
          "Opening your mail app — send the pre-filled message and you're on the list.";
        var mailto =
          "mailto:hello@renderdock.dev?subject=" +
          encodeURIComponent("RenderDock beta access") +
          "&body=" +
          encodeURIComponent("Please add me to the beta waitlist.\n\nEmail: " + email);
        window.location.href = mailto;
      });
  });
})();
