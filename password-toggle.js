"use strict";

document.addEventListener("DOMContentLoaded", function () {
  for (const input of document.querySelectorAll("input[data-visibility-toggle]")) {
    const field = document.createElement("div");
    field.className = "password-field";
    input.before(field);
    field.append(input);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "password-toggle";
    button.setAttribute("aria-controls", input.id);
    button.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/><path class="eye-slash" d="m3 3 18 18"/></svg>';
    field.append(button);

    function setVisibility(visible) {
      input.type = visible ? "text" : "password";
      const label = (visible ? "Hide " : "Show ") + input.dataset.visibilityToggle;
      button.setAttribute("aria-label", label);
      button.setAttribute("aria-pressed", String(visible));
      button.title = label;
    }
    setVisibility(false);
    button.addEventListener("click", () => setVisibility(input.type === "password"));
    input.form.addEventListener("reset", () => setVisibility(false));
  }
});
