/**
 * Replace with your real Formspree form endpoint (e.g., "https://formspree.io/f/yourFormId")
 * to enable live email delivery without a backend.
 */
const FORMSPREE_ENDPOINT = "";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validate contact form fields and return an errors map.
 * @param {{name: string, email: string, message: string}} values
 * @param {object} errorCopy
 * @returns {{name?: string, email?: string, message?: string}}
 */
function validateForm(values, errorCopy) {
  const errors = {};

  if (!values.name) {
    errors.name = errorCopy.nameRequired;
  }

  if (!values.email) {
    errors.email = errorCopy.emailRequired;
  } else if (!EMAIL_REGEX.test(values.email)) {
    errors.email = errorCopy.emailInvalid;
  }

  if (!values.message || values.message.length < 10) {
    errors.message = errorCopy.messageRequired;
  }

  return errors;
}

/**
 * Display or clear field validation state.
 * @param {HTMLInputElement | HTMLTextAreaElement} input
 * @param {HTMLElement | null} errorEl
 * @param {string} message
 */
function setFieldError(input, errorEl, message = "") {
  if (!input || !errorEl) return;
  input.setAttribute("aria-invalid", message ? "true" : "false");
  errorEl.textContent = message;
}

/**
 * Show submission status banner.
 * @param {HTMLElement} statusEl
 * @param {"success" | "error"} type
 * @param {string} message
 */
function showStatus(statusEl, type, message) {
  statusEl.hidden = false;
  statusEl.className = `form-status ${type === "success" ? "is-success" : "is-error"}`;
  statusEl.textContent = message;
}

/**
 * Initialize contact form validation and Formspree submission.
 * @param {() => object} getContactCopy
 */
export function initContactForm(getContactCopy) {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const nameInput = document.getElementById("contact-name");
  const emailInput = document.getElementById("contact-email");
  const messageInput = document.getElementById("contact-message");
  const submitBtn = document.getElementById("contact-submit");
  const statusEl = document.getElementById("form-status");

  const errorEls = {
    name: document.getElementById("error-name"),
    email: document.getElementById("error-email"),
    message: document.getElementById("error-message"),
  };

  [nameInput, emailInput, messageInput].forEach((input) => {
    input?.addEventListener("input", () => {
      const key = input.name;
      setFieldError(input, errorEls[key], "");
      if (statusEl) statusEl.hidden = true;
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const copy = getContactCopy();

    const values = {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      message: messageInput.value.trim(),
    };

    const errors = validateForm(values, copy.errors);
    setFieldError(nameInput, errorEls.name, errors.name);
    setFieldError(emailInput, errorEls.email, errors.email);
    setFieldError(messageInput, errorEls.message, errors.message);

    if (Object.keys(errors).length > 0) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      firstInvalid?.focus();
      return;
    }

    const btnTextEl = submitBtn.querySelector("span");
    const originalLabel = copy.submitBtn;
    submitBtn.disabled = true;
    if (btnTextEl) btnTextEl.textContent = copy.sendingBtn;

    try {
      if (!FORMSPREE_ENDPOINT) {
        await new Promise((resolve) => setTimeout(resolve, 400));
        form.reset();
        showStatus(statusEl, "success", copy.status.demoSuccess);
        return;
      }

      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      form.reset();
      showStatus(statusEl, "success", copy.status.success);
    } catch {
      showStatus(statusEl, "error", copy.status.error);
    } finally {
      submitBtn.disabled = false;
      if (btnTextEl) btnTextEl.textContent = originalLabel;
    }
  });
}
