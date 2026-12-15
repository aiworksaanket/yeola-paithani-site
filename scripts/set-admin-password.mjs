// Set (or reset) the password an owner uses to sign in to /admin.
//
//   node --env-file=.env.local scripts/set-admin-password.mjs
//
// It asks for the email and the new password in the Terminal. What you type for the password is
// not shown and not saved anywhere on this Mac: it goes straight to Supabase, which stores only a
// scrambled copy. Only emails on the shop's owner list (the members table) can be given a password.
// Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local.
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env.local.");
  process.exit(1);
}
if (!process.stdin.isTTY) {
  console.error("Run this in a Terminal window, so the password can be typed without showing.");
  process.exit(1);
}

/** Ask a question. With hidden: true, typed characters are not echoed. */
function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    process.stdout.write(question);
    const stdin = process.stdin;
    let answer = "";
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    const onData = (chunk) => {
      for (const ch of chunk) {
        if (ch === "\r" || ch === "\n") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off("data", onData);
          process.stdout.write("\n");
          return resolve(answer);
        }
        if (ch === "\u0003") {
          process.stdout.write("\n");
          process.exit(130);
        }
        if (ch === "\u007f" || ch === "\b") {
          if (answer.length) {
            answer = answer.slice(0, -1);
            if (!hidden) process.stdout.write("\b \b");
          }
          continue;
        }
        answer += ch;
        if (!hidden) process.stdout.write(ch);
      }
    };
    stdin.on("data", onData);
  });
}

const db = createClient(url, key, { auth: { persistSession: false } });
const fallback = (process.env.ADMIN_EMAILS ?? "").split(",")[0]?.trim() ?? "";

const typed = (await ask(`Owner email${fallback ? ` [${fallback}]` : ""}: `)).trim().toLowerCase();
const email = typed || fallback.toLowerCase();
if (!email) {
  console.error("No email given.");
  process.exit(1);
}

const { data: member, error: memberError } = await db.from("members").select("email").ilike("email", email).limit(1);
if (memberError) {
  console.error(`Couldn't read the owner list: ${memberError.message}`);
  process.exit(1);
}
if (!member?.length) {
  console.error(`${email} is not on the shop's owner list. Add it to ADMIN_EMAILS and run scripts/db-seed.mjs first.`);
  process.exit(1);
}

const password = await ask("New password (at least 8 characters, not shown): ", { hidden: true });
if (password.length < 8) {
  console.error("Too short: use at least 8 characters. Nothing was changed.");
  process.exit(1);
}
if (password.length > 72) {
  console.error("Too long: use at most 72 characters. Nothing was changed.");
  process.exit(1);
}
const again = await ask("Same password again: ", { hidden: true });
if (again !== password) {
  console.error("The two passwords don't match. Nothing was changed.");
  process.exit(1);
}

// Find the sign-in account for this email (created by db-seed.mjs); create it if it is missing.
let userId;
for (let page = 1; !userId; page++) {
  const { data, error } = await db.auth.admin.listUsers({ page, perPage: 200 });
  if (error) {
    console.error(`Couldn't read the sign-in accounts: ${error.message}`);
    process.exit(1);
  }
  userId = data.users.find((u) => u.email?.toLowerCase() === email)?.id;
  if (data.users.length < 200) break;
}

const { error } = userId
  ? await db.auth.admin.updateUserById(userId, { password, email_confirm: true })
  : await db.auth.admin.createUser({ email, password, email_confirm: true });
if (error) {
  console.error(`Supabase refused the password: ${error.message}. Nothing was changed.`);
  process.exit(1);
}
console.log(`Done. ${email} can now sign in at /admin with this password.`);
