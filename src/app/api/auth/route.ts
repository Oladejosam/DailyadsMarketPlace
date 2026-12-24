import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  createSession,
  destroySession,
  hashPassword,
  jsonError,
  verifyPassword,
} from "@/lib/auth";
import { mergeCartIntoAccount } from "@/lib/cart";

type AuthBody = {
  action?: string;
  name?: string;
  email?: string;
  password?: string;
  phone?: string;
  next?: string;
};

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as AuthBody;
  const action = body.action ?? "login";

  if (action === "logout") {
    await destroySession();
    return Response.json({ ok: true });
  }

  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return jsonError("Enter a valid email address");
  if (password.length < 6) return jsonError("Password must be at least 6 characters");

  if (action === "register") {
    const name = (body.name ?? "").trim();
    if (name.length < 2) return jsonError("Please enter your full name");

    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) return jsonError("An account with this email already exists", 409);

    const [created] = await db
      .insert(users)
      .values({
        name,
        email,
        passwordHash: hashPassword(password),
        role: "buyer",
        phone: body.phone?.trim() || null,
      })
      .returning({ id: users.id, role: users.role });

    await mergeCartIntoAccount(created.id);
    await createSession(created.id);
    return Response.json({ ok: true, role: created.role });
  }

  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const user = rows[0];
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return jsonError("Incorrect email or password", 401);
  }

  await mergeCartIntoAccount(user.id);
  await createSession(user.id);
  return Response.json({ ok: true, role: user.role });
}

export async function GET(request: Request) {
  await destroySession();
  return Response.redirect(new URL("/", request.url), 303);
}
