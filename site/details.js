// Everything about the college lives here. Change a value, save, reload.
// null means "not known yet": the page shows "To be confirmed".
const UFANISI_DETAILS = {
  // true:  proposal banner on, WhatsApp and calling switched off.
  // false: the real site. Also delete the "robots" line in index.html.
  demo: true,

  name: "Ufanisi Beauty College",

  // From the college's Facebook page, date unknown. Confirm before launch.
  address: ["Mirema Junction Mall", "2nd floor, Wing B", "Zimmerman, Nairobi"],
  mapSearch: "Mirema Junction Mall, Zimmerman, Nairobi",
  phones: ["0728 549 922", "0731 813 080"],
  whatsapp: "0728 549 922", // our guess: ask which number should get enquiries

  hours: null,
  email: null,

  course: {
    content: null,
    length: null,
    entry: null,
    examiner: null,
    registration: null, // TVETA registration
  },

  fees: {
    tuition: null,
    kit: null,
    uniform: null,
    products: null,
    exams: null,
  },
  nextIntake: null,

  // Real student work only, e.g. { src: "photos/braids.jpg", alt: "Knotless braids" }
  gallery: [],
};

if (typeof module !== "undefined") module.exports = UFANISI_DETAILS;
