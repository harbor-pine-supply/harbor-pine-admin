import { test } from "node:test";
import assert from "node:assert/strict";
import { customersCsv, csvCell, toCsv, COLUMNS } from "../src/export.js";
import { customerList } from "../src/dashboard.js";
import { loadCustomers } from "../src/customers.js";

const admin = { role: "admin" };
const lines = (csv) => csv.trimEnd().split("\r\n");

test("an admin gets the header plus one row per customer", () => {
  const out = lines(customersCsv(admin));
  assert.equal(out.length, 1 + 5);
  assert.equal(out[0], "id,name,contact,email,city,since");
});

test("the CSV has the same customers and columns as the dashboard list", () => {
  const list = customerList(admin);
  assert.deepEqual(COLUMNS, Object.keys(list[0]));
  assert.equal(customersCsv(admin), toCsv(list));
  assert.equal(lines(customersCsv(admin))[1], 'C-1001,Juniper Trail Outfitters,Ava Lindqvist,ava@juniper-trail.example,Portland,"Mar 14, 2024"');
});

test("support, viewer and signed-out users get a 403", () => {
  for (const user of [{ role: "support" }, { role: "viewer" }, null, undefined]) {
    assert.throws(() => customersCsv(user), (err) => err.message === "forbidden" && err.status === 403);
  }
});

test("the file contains no payment notes", () => {
  const csv = customersCsv(admin);
  assert.ok(!/paymentNotes/i.test(csv));
  for (const c of loadCustomers()) assert.ok(!csv.includes(c.paymentNotes), `leaked notes for ${c.id}`);
});

test("cells with commas, quotes or line breaks are quoted", () => {
  assert.equal(csvCell("plain"), "plain");
  assert.equal(csvCell("Mar 14, 2024"), '"Mar 14, 2024"');
  assert.equal(csvCell('say "hi"'), '"say ""hi"""');
  assert.equal(csvCell("two\nlines"), '"two\nlines"');
  assert.equal(csvCell("cr\rhere"), '"cr\rhere"');
  assert.equal(csvCell(null), "");
  assert.equal(csvCell(undefined), "");
});

test("values starting with = + - @ are guarded against formulas", () => {
  assert.equal(csvCell("=SUM(A1:A2)"), "'=SUM(A1:A2)");
  assert.equal(csvCell("+1 555"), "'+1 555");
  assert.equal(csvCell("-5"), "'-5");
  assert.equal(csvCell("@cmd"), "'@cmd");
  assert.equal(csvCell('=HYPERLINK("x","y")'), `"'=HYPERLINK(""x"",""y"")"`);
  assert.equal(csvCell("a=b"), "a=b");
  assert.equal(csvCell("C-1001"), "C-1001");
});
