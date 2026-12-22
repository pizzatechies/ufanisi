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
    if (value != null) {
      el.textContent = value;
      return;
    }
    const unknown = document.createElement("span");
    unknown.className = "tbc";
    unknown.textContent = TBC;
    const ask = document.createElement("button");
    ask.type = "button";
    ask.className = "ask";
    ask.textContent = "Ask";
    ask.setAttribute("aria-label", `Ask: ${el.dataset.ask}`);
    ask.addEventListener("click", () => send(Enquiry.questionMessage(el.dataset.ask)));
    el.append(unknown, " ", ask);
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
    } else {
      const nail = document.createElement("button");
      nail.type = "button";
      nail.className = "nail";
      nail.setAttribute("aria-label", `Repaint nail ${i + 1}`);
      let colour = i;
      const paint = () => {
        const polish = document.createElement("span");
        polish.className = `polish polish-${colour++ % 5}`;
        nail.append(polish);
        while (nail.children.length > 2) nail.firstChild.remove();
      };
      paint();
      nail.addEventListener("click", paint);
      item.append(nail, `Photo ${i + 1}`);
    }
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

  // Restart a one-off CSS animation
  function replay(el, name) {
    el.classList.remove(name);
    void el.offsetWidth;
    el.classList.add(name);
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
  const updateDraft = () => {
    const message = Enquiry.applyMessage(Object.fromEntries(new FormData(form)));
    if (message === $("draft").textContent) return;
    $("draft").textContent = message;
    replay($("draft"), "pop");
  };
  form.addEventListener("input", updateDraft);
  $("chips").hidden = false;
  $("chips").addEventListener("click", (event) => {
    if (event.target.type !== "button") return;
    $("intake").value = event.target.textContent;
    updateDraft();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const answers = Object.fromEntries(new FormData(form));
    const errors = Enquiry.checkForm(answers);
    showErrors(errors);
    const firstWrong = Object.keys(errors)[0];
    for (const field of Object.keys(errors)) replay($(field), "shake");
    if (firstWrong) $(firstWrong).focus();
    else send(Enquiry.applyMessage(answers));
  });
  form.querySelector("[type=submit]").disabled = false;
  if (details.demo) $("form-note").textContent = "Try it: this is a demo, so nothing you type is sent or saved.";
  else $("form-note").remove();
  updateDraft(); // browsers can refill a form after a reload

  // Hero drawing: tap to plait it again; it leans towards the mouse
  const drawHair = () => { $("braids").innerHTML = BRAIDS_SVG; };
  drawHair();
  $("braids").addEventListener("click", drawHair);
  $("home").addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    $("braids").style.setProperty("--lean", (event.clientX / innerWidth - 0.5).toFixed(3));
  });

  // The belt loops seamlessly by moving one of two identical halves
  const tools = $("belt").firstElementChild;
  for (let i = 0; i < 2; i++) tools.append(...[...tools.children].map((el) => el.cloneNode(true)));
  $("belt").append(tools.cloneNode(true));

  // Menu shows where you are, and a plait grows with your progress
  const sections = [...document.querySelectorAll("main > section")];
  const links = [...document.querySelectorAll("nav a")];
  let waiting = false;
  const onScroll = () => {
    waiting = false;
    const end = document.documentElement.scrollHeight - innerHeight;
    document.documentElement.style.setProperty("--progress", end > 0 ? Math.min(scrollY / end, 1).toFixed(4) : 0);
    const passed = sections.filter((el) => el.getBoundingClientRect().top < innerHeight * 0.4);
    const current = scrollY >= end - 2 ? sections.at(-1) : passed.at(-1);
    links.forEach((a) => {
      if (current && a.hash === `#${current.id}`) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  };
  const queue = () => {
    if (!waiting) requestAnimationFrame(onScroll);
    waiting = true;
  };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  onScroll();

  // Glide only for links within the page. Smoothing every scroll moves buttons mid-tap.
  document.addEventListener("click", (event) => {
    if (!event.target.closest('a[href^="#"]')) return;
    document.documentElement.classList.add("gliding");
    setTimeout(() => document.documentElement.classList.remove("gliding"), 1200);
  });

  // Section entrances. Nothing is hidden until "ready", so a failed script hides nothing.
  document.querySelectorAll("main h2").forEach((h2) => {
    const words = h2.textContent.split(" ").map((word, i) => {
      const span = document.createElement("span");
      span.textContent = word;
      span.style.setProperty("--i", i);
      return span;
    });
    h2.replaceChildren(...words.flatMap((span, i) => (i ? [" ", span] : [span])));
  });
  const entering = document.querySelectorAll("main h2, main p:not(.error, .draft p), address, .pin, .facts > div, .nails li, .field, .draft, #apply-form > .button");
  const seen = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty("--order", i);
      e.target.classList.add("in");
      seen.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -6% 0px" });
  entering.forEach((el) => {
    el.classList.add("enter");
    seen.observe(el);
  });

  // Looping decorations rest while they are off screen
  const loops = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle("away", !e.isIntersecting)));
  document.querySelectorAll(".hero, .tools, .kanga").forEach((el) => loops.observe(el));

  const root = document.documentElement;
  const label = () => { $("motion").textContent = root.classList.contains("anim") ? "Pause animations" : "Play animations"; };
  $("motion").addEventListener("click", () => { root.classList.toggle("anim"); label(); });
  $("motion").hidden = false;
  label();
  root.classList.add("ready");
})();
