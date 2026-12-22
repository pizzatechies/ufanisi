(() => {
  const details = UFANISI_DETAILS;
  const $ = (id) => document.getElementById(id);
  const TBC = "To be confirmed";

  if (!details.demo) {
    document.querySelectorAll("[data-demo-only]").forEach((el) => el.remove());
    document.title = `${details.name}, Zimmerman, Nairobi`;
  }

  // Facts
  document.querySelectorAll("[data-detail]").forEach((el) => {
    const value = el.dataset.detail.split(".").reduce((o, key) => o?.[key], details);
    el.textContent = value ?? TBC;
    el.classList.toggle("tbc", value == null);
  });
  $("address").append(...details.address.flatMap((line) => [line, document.createElement("br")]));
  $("map").href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(details.mapSearch)}`;
  for (const phone of details.phones) {
    const el = document.createElement(details.demo ? "span" : "a");
    el.textContent = phone;
    if (!details.demo) el.href = `tel:+${Enquiry.international(phone)}`;
    $("phones").append(el);
  }

  // Gallery: labelled placeholders until there are real photos
  const photos = details.gallery.length ? details.gallery : Array(5).fill(null);
  if (details.gallery.length) $("gallery-note").remove();
  photos.forEach((photo, i) => {
    const item = document.createElement("li");
    if (photo) {
      const img = new Image();
      img.loading = "lazy";
      img.src = photo.src;
      img.alt = photo.alt;
      item.append(img);
    } else item.textContent = `Photo ${i + 1}`;
    $("gallery-list").append(item);
  });

  // The only way a message leaves this page. In demo mode it never does.
  function send(message) {
    if (details.demo) {
      $("preview-message").textContent = message;
      $("preview-number").textContent = details.whatsapp;
      $("preview").showModal();
    } else {
      window.open(Enquiry.whatsappLink(details.whatsapp, message), "_blank", "noopener");
    }
  }

  $("whatsapp").addEventListener("click", () => send(Enquiry.generalMessage()));

  const form = $("apply-form");
  const showErrors = (errors) => {
    for (const field of ["name", "phone"]) {
      $(`${field}-error`).textContent = errors[field] || "";
      $(field).toggleAttribute("aria-invalid", false);
      if (errors[field]) $(field).setAttribute("aria-invalid", "true");
    }
  };
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const answers = Object.fromEntries(new FormData(form));
    const errors = Enquiry.checkForm(answers);
    showErrors(errors);
    const firstWrong = Object.keys(errors)[0];
    if (firstWrong) $(firstWrong).focus();
    else send(Enquiry.applyMessage(answers));
  });
  form.querySelector("[type=submit]").disabled = false;
  if (details.demo) $("form-note").textContent = "Try it: this is a demo, so nothing you type is sent or saved.";
  else $("form-note").remove();
})();
