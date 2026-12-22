const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const E = require("../site/enquiry.js");
const details = require("../site/details.js");

test("application message includes what was filled in", () => {
  assert.equal(
    E.applyMessage({ name: " Test Student ", phone: "0700 000 000", intake: "January", questions: "Is the kit included?" }),
    "Hello Ufanisi Beauty College, I'd like to apply.\n\nName: Test Student\nPhone: 0700 000 000\nPreferred intake: January\nQuestions: Is the kit included?"
  );
});

test("application message leaves out blank optional answers", () => {
  assert.equal(
    E.applyMessage({ name: "Test", phone: "0700000000", intake: " ", questions: "" }),
    "Hello Ufanisi Beauty College, I'd like to apply.\n\nName: Test\nPhone: 0700000000"
  );
});

test("form needs a name and a usable phone number", () => {
  assert.deepEqual(Object.keys(E.checkForm({ name: "  ", phone: "" })), ["name", "phone"]);
  for (const phone of ["0700 000 000", "+254 700 000 000", "0700-000-000", "(0700) 000000"])
    assert.deepEqual(E.checkForm({ name: "Test", phone }), {}, phone);
  for (const phone of ["call me", "0700", "0700 000 00x", "1234567890123456"])
    assert.ok(E.checkForm({ name: "Test", phone }).phone, phone);
});

test("numbers convert to international form", () => {
  assert.equal(E.international("0728 549 922"), "254728549922");
  assert.equal(E.international("+254 728 549 922"), "254728549922");
});

test("WhatsApp link keeps special characters intact", () => {
  const message = "Fees & kit?\n100% <b> 💅";
  const url = new URL(E.whatsappLink("0728 549 922", message));
  assert.equal(url.origin + url.pathname, "https://wa.me/254728549922");
  assert.equal(url.searchParams.get("text"), message);
});

test("search engines are blocked in demo mode and only then", () => {
  const html = fs.readFileSync(path.join(__dirname, "../site/index.html"), "utf8");
  assert.equal(
    /<meta name="robots" content="noindex/.test(html), details.demo,
    details.demo ? "Demo needs the robots line in index.html" : "Going live: delete the robots line in index.html"
  );
});
