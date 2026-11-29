"use strict";

const form = document.getElementById("admin-login-form");
const loginStatus = document.getElementById("account-status");
const submit = form.querySelector('[type="submit"]');
const signInError = "Could not sign in. Please try again.";
const signInMessages = {
  401: "The username or password is incorrect.",
  503: "Admin sign-in is unavailable. Check the deployment configuration.",
};

form.addEventListener("submit", async function (event) {
  event.preventDefault();
  if (submit.disabled) return;
  if (location.protocol !== "https:") {
    loginStatus.textContent = "Open the deployed site over HTTPS to sign in as an admin.";
    return;
  }

  submit.disabled = true;
  loginStatus.textContent = "Signing in…";
  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new URLSearchParams({
        username: form.elements.namedItem("username").value.trim(),
        password: form.elements.namedItem("password").value,
      }),
    });
    if (response.status === 204) {
      location.replace("/admin/");
      return;
    }
    loginStatus.textContent = signInMessages[response.status] || signInError;
  } catch {
    loginStatus.textContent = signInError;
  }
  submit.disabled = false;
});
