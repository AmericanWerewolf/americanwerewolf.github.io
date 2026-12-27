(function () {
  var form = document.getElementById("early-access-form");
  if (!form) return;

  var submitBtn = form.querySelector('button[type="submit"]');
  var statusEl = document.getElementById("early-access-status");
  var honeyInput = form.querySelector('[name="_honey"]');
  var defaultLabel = submitBtn ? submitBtn.textContent : "Join the Early Access List";
  var successMessage = "You're on the Early Access list! Michael will reach out shortly.";
  var errorMessage = "Something went wrong sending your request. Please text 609-813-0137 or email lipford.michael@gmail.com.";

  function setStatus(message, kind) {
    if (!statusEl) return;
    statusEl.hidden = false;
    statusEl.textContent = message;
    statusEl.classList.remove("is-success", "is-error");
    if (kind) statusEl.classList.add(kind);
  }

  function setSending(isSending) {
    if (!submitBtn) return;
    submitBtn.disabled = isSending;
    if (isSending) {
      submitBtn.setAttribute("aria-busy", "true");
      submitBtn.textContent = "Sending…";
    } else {
      submitBtn.removeAttribute("aria-busy");
      submitBtn.textContent = defaultLabel;
    }
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    if (honeyInput && honeyInput.value) {
      form.reset();
      setStatus(successMessage, "is-success");
      return;
    }

    var payload = {
      name: form.elements.name.value.trim(),
      business: form.elements.business.value.trim(),
      contact: form.elements.contact.value.trim(),
      _subject: form.elements._subject.value,
      _template: form.elements._template.value,
      _captcha: form.elements._captcha.value,
      _honey: honeyInput ? honeyInput.value : ""
    };

    setSending(true);
    setStatus("Sending your request…", "");

    fetch("https://formsubmit.co/ajax/lipford.michael@gmail.com", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(payload)
    })
      .then(function (response) {
        return response.json().then(function (data) {
          return { ok: response.ok, data: data };
        }).catch(function () {
          return { ok: false, data: null };
        });
      })
      .then(function (result) {
        var succeeded = result.ok && result.data && (result.data.success === true || result.data.success === "true");
        if (!succeeded) {
          throw new Error("FormSubmit request failed");
        }
        form.reset();
        setSending(false);
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Joined";
        }
        setStatus(successMessage, "is-success");
      })
      .catch(function () {
        setSending(false);
        setStatus(errorMessage, "is-error");
      });
  });
})();
