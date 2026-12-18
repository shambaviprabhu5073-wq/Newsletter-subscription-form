/* ==========================================================================
   EverLeaf Club – Registration Form Interactive Logic
   Handles live summary updates, progress tracking, personalized greeting,
   client-side validation, duplicate submission prevention, and policy modals.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // Form & Core Elements
  const form = document.getElementById("registrationForm");
  const submitBtn = document.getElementById("submitBtn");
  const formAlertBanner = document.getElementById("formAlertBanner");
  const formAlertText = document.getElementById("formAlertText");
  const confirmationView = document.getElementById("confirmationView");
  const resetRegistrationBtn = document.getElementById("resetRegistrationBtn");

  // Header & Progress Elements
  const personalizedWelcome = document.getElementById("personalizedWelcome");
  const progressText = document.getElementById("progressText");
  const progressBarFill = document.getElementById("progressBarFill");
  const progressBarRole = document.getElementById("progressBarRole");

  // Personal Detail Inputs
  const fullNameInput = document.getElementById("fullName");
  const emailInput = document.getElementById("emailAddress");
  const phoneInput = document.getElementById("phoneNumber");
  const addressInput = document.getElementById("completeAddress");

  // Preference, Plan & Gift Inputs
  const interestInputs = Array.from(document.querySelectorAll('input[name="interests"]'));
  const frequencyInputs = Array.from(document.querySelectorAll('input[name="frequency"]'));
  const planInputs = Array.from(document.querySelectorAll('input[name="subscriptionPlan"]'));
  const giftInputs = Array.from(document.querySelectorAll('input[name="freeGift"]'));

  // Error Display Containers
  const errors = {
    fullName: document.getElementById("fullNameError"),
    emailAddress: document.getElementById("emailAddressError"),
    phoneNumber: document.getElementById("phoneNumberError"),
    completeAddress: document.getElementById("completeAddressError"),
    interests: document.getElementById("interestsError"),
    frequency: document.getElementById("frequencyError"),
    subscriptionPlan: document.getElementById("planError"),
    freeGift: document.getElementById("giftError"),
  };

  // Live Summary Fields
  const summaryName = document.getElementById("summaryName");
  const summaryInterests = document.getElementById("summaryInterests");
  const summaryFrequency = document.getElementById("summaryFrequency");
  const summaryPlan = document.getElementById("summaryPlan");
  const summaryPrice = document.getElementById("summaryPrice");
  const summaryGift = document.getElementById("summaryGift");
  const summaryTotal = document.getElementById("summaryTotal");

  // Confirmation Fields
  const confirmName = document.getElementById("confirmName");
  const confirmPlan = document.getElementById("confirmPlan");
  const confirmAmount = document.getElementById("confirmAmount");
  const confirmGift = document.getElementById("confirmGift");
  const confirmPreferences = document.getElementById("confirmPreferences");

  // Track submitted emails in session to prevent duplicate submissions
  const registeredEmails = new Set();
  let isSubmitting = false;

  // Default welcome copy
  const defaultWelcomeCopy =
    "Thoughtful reading curated for curious minds. Complete your registration below to choose your edition and complimentary welcome gift.";

  // --------------------------------------------------------------------------
  // Validation Helpers
  // --------------------------------------------------------------------------

  function isValidFullName(value) {
    return value.trim().length >= 2;
  }

  function isValidEmail(value) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    return emailPattern.test(value.trim());
  }

  function isValidPhone(value) {
    const digitsOnly = value.replace(/\D/g, "");
    return digitsOnly.length >= 10 && digitsOnly.length <= 15;
  }

  function isValidAddress(value) {
    return value.trim().length >= 10;
  }

  function getSelectedInterests() {
    return interestInputs.filter((input) => input.checked).map((input) => input.value);
  }

  function getSelectedRadio(inputs) {
    return inputs.find((input) => input.checked) || null;
  }

  function setFieldError(inputEl, errorEl, message) {
    if (errorEl) {
      errorEl.textContent = message;
    }
    if (inputEl) {
      inputEl.classList.toggle("is-invalid", Boolean(message));
      inputEl.setAttribute("aria-invalid", message ? "true" : "false");
    }
  }

  function validateSingleField(fieldName) {
    if (fieldName === "fullName") {
      const val = fullNameInput.value;
      if (!val.trim()) {
        setFieldError(fullNameInput, errors.fullName, "Please enter your full name.");
        return false;
      }
      if (!isValidFullName(val)) {
        setFieldError(fullNameInput, errors.fullName, "Full name should be at least 2 characters.");
        return false;
      }
      setFieldError(fullNameInput, errors.fullName, "");
      return true;
    }

    if (fieldName === "emailAddress") {
      const val = emailInput.value;
      if (!val.trim()) {
        setFieldError(emailInput, errors.emailAddress, "Please enter your email address.");
        return false;
      }
      if (!isValidEmail(val)) {
        setFieldError(emailInput, errors.emailAddress, "Please enter a valid email address (e.g. name@example.com).");
        return false;
      }
      setFieldError(emailInput, errors.emailAddress, "");
      return true;
    }

    if (fieldName === "phoneNumber") {
      const val = phoneInput.value;
      if (!val.trim()) {
        setFieldError(phoneInput, errors.phoneNumber, "Please enter your phone number.");
        return false;
      }
      if (!isValidPhone(val)) {
        setFieldError(phoneInput, errors.phoneNumber, "Please enter a valid phone number (10 to 15 digits).");
        return false;
      }
      setFieldError(phoneInput, errors.phoneNumber, "");
      return true;
    }

    if (fieldName === "completeAddress") {
      const val = addressInput.value;
      if (!val.trim()) {
        setFieldError(addressInput, errors.completeAddress, "Please enter your complete postal address.");
        return false;
      }
      if (!isValidAddress(val)) {
        setFieldError(
          addressInput,
          errors.completeAddress,
          "Please include street, city, and postal code (at least 10 characters)."
        );
        return false;
      }
      setFieldError(addressInput, errors.completeAddress, "");
      return true;
    }

    if (fieldName === "interests") {
      if (getSelectedInterests().length === 0) {
        setFieldError(null, errors.interests, "Please select at least one reading interest.");
        return false;
      }
      setFieldError(null, errors.interests, "");
      return true;
    }

    if (fieldName === "frequency") {
      if (!getSelectedRadio(frequencyInputs)) {
        setFieldError(null, errors.frequency, "Please select your preferred newsletter frequency.");
        return false;
      }
      setFieldError(null, errors.frequency, "");
      return true;
    }

    if (fieldName === "subscriptionPlan") {
      if (!getSelectedRadio(planInputs)) {
        setFieldError(null, errors.subscriptionPlan, "Please select a subscription plan.");
        return false;
      }
      setFieldError(null, errors.subscriptionPlan, "");
      return true;
    }

    if (fieldName === "freeGift") {
      if (!getSelectedRadio(giftInputs)) {
        setFieldError(null, errors.freeGift, "Please choose one complimentary welcome gift.");
        return false;
      }
      setFieldError(null, errors.freeGift, "");
      return true;
    }

    return true;
  }

  // --------------------------------------------------------------------------
  // Dynamic UI Updates (Greeting, Card Labels, Summary, Progress)
  // --------------------------------------------------------------------------

  function updatePersonalizedGreeting() {
    const trimmedName = fullNameInput.value.trim();
    if (trimmedName.length >= 2) {
      const firstName = trimmedName.split(/\s+/)[0];
      personalizedWelcome.textContent = `Welcome, ${firstName}. Your curated EverLeaf Club edition and welcome gift are taking shape below.`;
    } else {
      personalizedWelcome.textContent = defaultWelcomeCopy;
    }
  }

  function updateCardSelectionLabels() {
    planInputs.forEach((input) => {
      const label = input.closest(".pricing-card")?.querySelector(".card-state-label");
      if (label) {
        label.textContent = input.checked ? "Selected Plan" : "Select Plan";
      }
    });

    giftInputs.forEach((input) => {
      const label = input.closest(".gift-card")?.querySelector(".card-state-label");
      if (label) {
        label.textContent = input.checked ? "Selected Gift" : "Select Gift";
      }
    });
  }

  function updateSummary() {
    // Subscriber Name
    const nameValue = fullNameInput.value.trim();
    if (nameValue) {
      summaryName.textContent = nameValue;
      summaryName.classList.remove("is-placeholder");
    } else {
      summaryName.textContent = "Not entered yet";
      summaryName.classList.add("is-placeholder");
    }

    // Reading Interests
    const interests = getSelectedInterests();
    if (interests.length > 0) {
      summaryInterests.textContent = interests.join(", ");
      summaryInterests.classList.remove("is-placeholder");
    } else {
      summaryInterests.textContent = "None selected";
      summaryInterests.classList.add("is-placeholder");
    }

    // Newsletter Frequency
    const frequency = getSelectedRadio(frequencyInputs);
    if (frequency) {
      summaryFrequency.textContent = frequency.value;
      summaryFrequency.classList.remove("is-placeholder");
    } else {
      summaryFrequency.textContent = "Not selected";
      summaryFrequency.classList.add("is-placeholder");
    }

    // Subscription Plan & Price Calculation
    const selectedPlan = getSelectedRadio(planInputs);
    if (selectedPlan) {
      const price = Number(selectedPlan.dataset.price || 0);
      summaryPlan.textContent = `${selectedPlan.value} Membership`;
      summaryPlan.classList.remove("is-placeholder");
      summaryPrice.textContent = `₹${price}`;
      summaryTotal.textContent = `₹${price}`;
    } else {
      summaryPlan.textContent = "Not selected";
      summaryPlan.classList.add("is-placeholder");
      summaryPrice.textContent = "₹0";
      summaryTotal.textContent = "₹0";
    }

    // Free Gift
    const selectedGift = getSelectedRadio(giftInputs);
    if (selectedGift) {
      summaryGift.textContent = selectedGift.value;
      summaryGift.classList.remove("is-placeholder");
    } else {
      summaryGift.textContent = "Not selected";
      summaryGift.classList.add("is-placeholder");
    }
  }

  function updateProgressIndicator() {
    const personalComplete =
      isValidFullName(fullNameInput.value) &&
      isValidEmail(emailInput.value) &&
      isValidPhone(phoneInput.value) &&
      isValidAddress(addressInput.value);

    const interestsComplete = getSelectedInterests().length > 0;
    const frequencyComplete = Boolean(getSelectedRadio(frequencyInputs));
    const plansComplete = Boolean(getSelectedRadio(planInputs));
    const giftsComplete = Boolean(getSelectedRadio(giftInputs));

    const stepsStatus = {
      personal: personalComplete,
      interests: interestsComplete,
      frequency: frequencyComplete,
      plans: plansComplete,
      gifts: giftsComplete,
    };

    const completedCount = Object.values(stepsStatus).filter(Boolean).length;
    const percentage = Math.round((completedCount / 5) * 100);

    progressText.textContent = `${completedCount} of 5 sections complete`;
    progressBarFill.style.width = `${percentage}%`;
    progressBarRole.setAttribute("aria-valuenow", String(percentage));

    Object.entries(stepsStatus).forEach(([stepKey, isDone]) => {
      const stepEl = document.querySelector(`.step-item[data-step="${stepKey}"]`);
      if (stepEl) {
        stepEl.classList.toggle("is-complete", isDone);
      }
    });
  }

  function syncAllLiveUI() {
    updatePersonalizedGreeting();
    updateCardSelectionLabels();
    updateSummary();
    updateProgressIndicator();
  }

  // --------------------------------------------------------------------------
  // Event Listeners for Live Reactivity & Field Blur Validation
  // --------------------------------------------------------------------------

  [fullNameInput, emailInput, phoneInput, addressInput].forEach((input) => {
    input.addEventListener("input", () => {
      syncAllLiveUI();
      if (input.classList.contains("is-invalid")) {
        validateSingleField(input.name);
      }
    });
    input.addEventListener("blur", () => {
      if (input.value.trim().length > 0) {
        validateSingleField(input.name);
      }
    });
  });

  interestInputs.forEach((input) => {
    input.addEventListener("change", () => {
      validateSingleField("interests");
      syncAllLiveUI();
    });
  });

  frequencyInputs.forEach((input) => {
    input.addEventListener("change", () => {
      validateSingleField("frequency");
      syncAllLiveUI();
    });
  });

  planInputs.forEach((input) => {
    input.addEventListener("change", () => {
      validateSingleField("subscriptionPlan");
      syncAllLiveUI();
    });
  });

  giftInputs.forEach((input) => {
    input.addEventListener("change", () => {
      validateSingleField("freeGift");
      syncAllLiveUI();
    });
  });

  // --------------------------------------------------------------------------
  // Form Submission & Duplicate Prevention
  // --------------------------------------------------------------------------

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const checks = [
      { key: "fullName", target: fullNameInput },
      { key: "emailAddress", target: emailInput },
      { key: "phoneNumber", target: phoneInput },
      { key: "completeAddress", target: addressInput },
      { key: "interests", target: document.getElementById("section-interests") },
      { key: "frequency", target: document.getElementById("section-frequency") },
      { key: "subscriptionPlan", target: document.getElementById("section-plans") },
      { key: "freeGift", target: document.getElementById("section-gifts") },
    ];

    let firstInvalidTarget = null;
    let allValid = true;

    checks.forEach((item) => {
      const valid = validateSingleField(item.key);
      if (!valid) {
        allValid = false;
        if (!firstInvalidTarget) {
          firstInvalidTarget = item.target;
        }
      }
    });

    if (!allValid) {
      formAlertText.textContent =
        "Please complete all highlighted fields and selections before joining EverLeaf Club.";
      formAlertBanner.hidden = false;
      if (firstInvalidTarget) {
        firstInvalidTarget.scrollIntoView({ behavior: "smooth", block: "center" });
        if (typeof firstInvalidTarget.focus === "function" && firstInvalidTarget.tagName !== "SECTION") {
          firstInvalidTarget.focus({ preventScroll: true });
        }
      }
      return;
    }

    // Duplicate email prevention
    const normalizedEmail = emailInput.value.trim().toLowerCase();
    if (registeredEmails.has(normalizedEmail)) {
      setFieldError(
        emailInput,
        errors.emailAddress,
        "This email address has already been registered in this session."
      );
      formAlertText.textContent =
        "A membership with this email address has already been submitted. Please use a different email to register another member.";
      formAlertBanner.hidden = false;
      emailInput.scrollIntoView({ behavior: "smooth", block: "center" });
      emailInput.focus({ preventScroll: true });
      return;
    }

    // Process submission cleanly
    isSubmitting = true;
    submitBtn.disabled = true;
    submitBtn.textContent = "Completing Registration...";
    formAlertBanner.hidden = true;

    const selectedPlan = getSelectedRadio(planInputs);
    const selectedFrequency = getSelectedRadio(frequencyInputs);
    const selectedGift = getSelectedRadio(giftInputs);
    const selectedInterests = getSelectedInterests();
    const amount = Number(selectedPlan.dataset.price || 0);

    registeredEmails.add(normalizedEmail);

    // Populate Confirmation View
    confirmName.textContent = fullNameInput.value.trim();
    confirmPlan.textContent = `${selectedPlan.value} Membership`;
    confirmAmount.textContent = `₹${amount}`;
    confirmGift.textContent = selectedGift.value;
    confirmPreferences.textContent = `${selectedFrequency.value} edition · ${selectedInterests.join(", ")}`;

    // Switch smoothly to Confirmation View
    form.hidden = true;
    confirmationView.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });

    isSubmitting = false;
    submitBtn.disabled = false;
    submitBtn.textContent = "Join EverLeaf Club";
  });

  // Reset to register another member
  resetRegistrationBtn.addEventListener("click", () => {
    form.reset();
    Object.values(errors).forEach((el) => {
      if (el) el.textContent = "";
    });
    [fullNameInput, emailInput, phoneInput, addressInput].forEach((input) => {
      input.classList.remove("is-invalid");
      input.removeAttribute("aria-invalid");
    });
    formAlertBanner.hidden = true;
    confirmationView.hidden = true;
    form.hidden = false;
    syncAllLiveUI();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // --------------------------------------------------------------------------
  // Terms & Conditions / Privacy Policy Modals
  // --------------------------------------------------------------------------

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.hidden = false;
      const closeBtn = modal.querySelector(".modal-close-btn");
      if (closeBtn) closeBtn.focus();
    }
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.hidden = true;
    }
  }

  document.querySelectorAll("[data-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openModal(btn.getAttribute("data-modal"));
    });
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      closeModal(btn.getAttribute("data-close-modal"));
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      document.querySelectorAll(".policy-modal:not([hidden])").forEach((modal) => {
        modal.hidden = true;
      });
    }
  });

  // Initialize summary & progress on load
  syncAllLiveUI();
});
