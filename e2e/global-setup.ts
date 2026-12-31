import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const TEST_EMAIL = "e2e-test@habittracker.test";
const TEST_PASSWORD = "E2eTest1234!";

export default async function globalSetup() {
  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY env vars for E2E setup"
    );
  }

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Clean up any previous test user
  const { data: existing } = await supabase.auth.admin.listUsers();
  const prev = existing?.users?.find((u) => u.email === TEST_EMAIL);
  if (prev) {
    await supabase.auth.admin.deleteUser(prev.id);
  }

  // Create a fresh confirmed test user
  const { data, error } = await supabase.auth.admin.createUser({
    email: TEST_EMAIL,
    password: TEST_PASSWORD,
    email_confirm: true,
  });

  if (error) {
    throw new Error(`Failed to create test user: ${error.message}`);
  }

  // Mark onboarding as complete so tests don't get redirected to it on every run
  const { error: profileErr } = await supabase
    .from("profiles")
    .update({ onboarding_completed: true })
    .eq("id", data.user.id);

  if (profileErr) {
    console.warn(`⚠ Could not complete onboarding in DB: ${profileErr.message}`);
  }

  const credPath = path.join(__dirname, ".test-credentials.json");
  fs.writeFileSync(
    credPath,
    JSON.stringify({ email: TEST_EMAIL, password: TEST_PASSWORD, userId: data.user.id })
  );

  console.log(`\n✅ Test user created: ${TEST_EMAIL} (${data.user.id})`);
}
