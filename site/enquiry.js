// Message wording, form checks and link building. No page access in here.
const Enquiry = {
  generalMessage() {
    return "Hello Ufanisi Beauty College, I'd like to know more about the cosmetology course.";
  },

  questionMessage(question) {
    return `Hello Ufanisi Beauty College, I have a question: ${question}`;
  },

  applyMessage({ name, phone, intake, questions }) {
    const lines = [
      ["Name", name],
      ["Phone", phone],
      ["Preferred intake", intake],
      ["Questions", questions],
    ]
      .map(([label, value]) => [label, (value || "").trim()])
      .filter(([, value]) => value)
      .map(([label, value]) => `${label}: ${value}`);
    return ["Hello Ufanisi Beauty College, I'd like to apply.", "", ...lines].join("\n");
  },

  // Returns a message for each field that needs fixing.
  checkForm({ name, phone }) {
    const errors = {};
    if (!name.trim()) errors.name = "Enter your name.";
    const digits = phone.replace(/\D/g, "");
    if (!phone.trim()) errors.phone = "Enter your phone number.";
    else if (!/^[\d\s()+-]+$/.test(phone) || digits.length < 9 || digits.length > 15)
      errors.phone = "Enter a full phone number, like 0700 000 000.";
    return errors;
  },

  international(phone) {
    return phone.replace(/\D/g, "").replace(/^0/, "254");
  },

  whatsappLink(phone, message) {
    return `https://wa.me/${Enquiry.international(phone)}?text=${encodeURIComponent(message)}`;
  },
};

if (typeof module !== "undefined") module.exports = Enquiry;
