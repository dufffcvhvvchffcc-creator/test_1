import { Hono } from "https://deno.land/x/hono@v4.4.7/mod.ts";
import { cors } from "https://deno.land/x/hono@v4.4.7/middleware.ts";

type Role = "admin" | "user";

type UserRecord = {
  id: string;
  role: Role;
  name: string;
  email: string;
  phone: string;
  city: string;
  registeredAt: string;
  lastViewedAt?: string | null;
  viewedCount: number;
  downloadsCount: number;
  downloadsByRegulation: Record<string, number>;
  password: string;
};

type Regulation = {
  id: string;
  fullName: string;
  shortName: string;
  date: string;
  city: string;
  file: {
    name: string;
    mimeType: string;
    dataUrl: string;
  };
  createdAt: string;
  updatedAt?: string | null;
};

type Notification = {
  id: string;
  userId: string;
  type: "info" | "promo" | "important";
  title: string;
  message: string;
  regulationId?: string | null;
  createdAt: string;
  read: boolean;
  readAt?: string | null;
  broadcastId?: string | null;
};

type BroadcastRecipient = {
  userId: string;
  name: string;
  email: string;
  phone: string;
  notificationId: string;
  deliveredAt: string;
  read: boolean;
  readAt?: string | null;
};

type Broadcast = {
  id: string;
  type: "info" | "promo" | "important";
  title: string;
  message: string;
  audience: string;
  regulationId?: string | null;
  createdAt: string;
  recipients: BroadcastRecipient[];
};

const kv = await Deno.openKv();
const app = new Hono();

app.use("*", cors());

const getList = async (key: string) => {
  const { value } = await kv.get<string[]>([key]);
  return value ?? [];
};

const setList = async (key: string, value: string[]) => {
  await kv.set([key], value);
};

const getUser = async (id: string) => {
  const { value } = await kv.get<UserRecord>([`user:${id}`]);
  return value ?? null;
};

const saveUser = async (user: UserRecord) => {
  await kv.set([`user:${user.id}`], user);
};

const requireAuth = async (c: any, next: () => Promise<void>) => {
  const auth = c.req.header("Authorization");
  if (!auth) return c.json({ error: "Unauthorized" }, 401);
  const token = auth.replace("Bearer ", "").trim();
  const user = await getUser(token);
  if (!user) return c.json({ error: "Unauthorized" }, 401);
  c.set("user", user);
  await next();
};

const requireAdmin = async (c: any, next: () => Promise<void>) => {
  const auth = c.req.header("Authorization");
  if (!auth) return c.json({ error: "Unauthorized" }, 401);
  const token = auth.replace("Bearer ", "").trim();
  const user = await getUser(token);
  if (!user) return c.json({ error: "Unauthorized" }, 401);
  if (user.role !== "admin") return c.json({ error: "Forbidden" }, 403);
  c.set("user", user);
  await next();
};

app.post("/init", async (c) => {
  const ids = await getList("users");
  const users: UserRecord[] = [];
  for (const id of ids) {
    const user = await getUser(id);
    if (user) users.push(user);
  }

  const ensureUser = async (payload: UserRecord) => {
    const existing = users.find((user) => user.email === payload.email);
    if (existing) return;
    const list = await getList("users");
    await kv.set([`user:${payload.id}`], payload);
    await setList("users", [...list, payload.id]);
  };

  await ensureUser({
    id: crypto.randomUUID(),
    role: "admin",
    name: "Администратор",
    email: "admin@levelup.ru",
    phone: "+7 (000) 000-00-00",
    city: "Москва",
    registeredAt: new Date().toISOString(),
    lastViewedAt: null,
    viewedCount: 0,
    downloadsCount: 0,
    downloadsByRegulation: {},
    password: "0000"
  });

  await ensureUser({
    id: crypto.randomUUID(),
    role: "user",
    name: "Сергей Шилоносов",
    email: "shilonosov97@mail.ru",
    phone: "+7 (900) 000-00-00",
    city: "Санкт-Петербург",
    registeredAt: new Date().toISOString(),
    lastViewedAt: null,
    viewedCount: 0,
    downloadsCount: 0,
    downloadsByRegulation: {},
    password: "0000"
  });

  return c.json({ status: "ok" });
});

app.post("/auth/login", async (c) => {
  const { email, password } = await c.req.json();
  const ids = await getList("users");
  for (const id of ids) {
    const user = await getUser(id);
    if (user && user.email === email && user.password === password) {
      return c.json({
        session: { userId: user.id, role: user.role, name: user.name, email: user.email }
      });
    }
  }
  return c.json({ error: "Неверные учетные данные" }, 401);
});

app.get("/user/me", requireAuth, async (c) => {
  const user = c.get("user") as UserRecord;
  return c.json({
    ...user,
    password: undefined
  });
});

app.patch("/user/me", requireAuth, async (c) => {
  const user = c.get("user") as UserRecord;
  const payload = await c.req.json();
  const updated: UserRecord = {
    ...user,
    name: payload.name ?? user.name,
    phone: payload.phone ?? user.phone,
    city: payload.city ?? user.city
  };
  await saveUser(updated);
  return c.json({ ...updated, password: undefined });
});

app.post("/track/viewed-regulations", requireAuth, async (c) => {
  const user = c.get("user") as UserRecord;
  const updated: UserRecord = {
    ...user,
    lastViewedAt: new Date().toISOString(),
    viewedCount: user.viewedCount + 1
  };
  await saveUser(updated);
  return c.json({ ...updated, password: undefined });
});

app.post("/track/download/:regulationId", requireAuth, async (c) => {
  const user = c.get("user") as UserRecord;
  const regulationId = c.req.param("regulationId");
  const downloadsByRegulation = { ...user.downloadsByRegulation };
  downloadsByRegulation[regulationId] = (downloadsByRegulation[regulationId] ?? 0) + 1;
  const updated: UserRecord = {
    ...user,
    downloadsCount: user.downloadsCount + 1,
    downloadsByRegulation
  };
  await saveUser(updated);
  return c.json({ ...updated, password: undefined });
});

app.get("/notifications", requireAuth, async (c) => {
  const user = c.get("user") as UserRecord;
  const ids = await getList(`notifications:${user.id}`);
  const notifications: Notification[] = [];
  for (const id of ids) {
    const { value } = await kv.get<Notification>([`notification:${id}`]);
    if (value) notifications.push(value);
  }
  notifications.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return c.json(notifications);
});

app.post("/notifications/:id/read", requireAuth, async (c) => {
  const user = c.get("user") as UserRecord;
  const id = c.req.param("id");
  const { value } = await kv.get<Notification>([`notification:${id}`]);
  if (!value || value.userId !== user.id) return c.json({ error: "Not found" }, 404);
  const updated: Notification = { ...value, read: true, readAt: new Date().toISOString() };
  await kv.set([`notification:${id}`], updated);

  if (updated.broadcastId) {
    const { value: broadcast } = await kv.get<Broadcast>([`broadcast:${updated.broadcastId}`]);
    if (broadcast) {
      const recipients = broadcast.recipients.map((recipient) =>
        recipient.notificationId === updated.id
          ? { ...recipient, read: true, readAt: updated.readAt }
          : recipient
      );
      await kv.set([`broadcast:${updated.broadcastId}`], { ...broadcast, recipients });
    }
  }

  return c.json(updated);
});

app.get("/admin/users", requireAdmin, async (c) => {
  const ids = await getList("users");
  const users: UserRecord[] = [];
  for (const id of ids) {
    const user = await getUser(id);
    if (user) users.push(user);
  }
  return c.json(users.map((user) => ({ ...user, password: undefined })));
});

app.get("/admin/regulations", requireAuth, async (c) => {
  const ids = await getList("regulations");
  const regs: Regulation[] = [];
  for (const id of ids) {
    const { value } = await kv.get<Regulation>([`regulation:${id}`]);
    if (value) regs.push(value);
  }
  regs.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return c.json(regs);
});

app.post("/admin/regulations", requireAdmin, async (c) => {
  const payload = await c.req.json();
  const regulation: Regulation = {
    id: crypto.randomUUID(),
    fullName: payload.fullName,
    shortName: payload.shortName,
    date: payload.date,
    city: payload.city,
    file: payload.file,
    createdAt: new Date().toISOString(),
    updatedAt: null
  };
  await kv.set([`regulation:${regulation.id}`], regulation);
  const list = await getList("regulations");
  await setList("regulations", [...list, regulation.id]);
  return c.json(regulation);
});

app.put("/admin/regulations/:id", requireAdmin, async (c) => {
  const id = c.req.param("id");
  const { value } = await kv.get<Regulation>([`regulation:${id}`]);
  if (!value) return c.json({ error: "Not found" }, 404);
  const payload = await c.req.json();
  const updated: Regulation = {
    ...value,
    fullName: payload.fullName ?? value.fullName,
    shortName: payload.shortName ?? value.shortName,
    date: payload.date ?? value.date,
    city: payload.city ?? value.city,
    file: payload.file ?? value.file,
    updatedAt: new Date().toISOString()
  };
  await kv.set([`regulation:${id}`], updated);
  return c.json(updated);
});

app.delete("/admin/regulations/:id", requireAdmin, async (c) => {
  const id = c.req.param("id");
  await kv.delete([`regulation:${id}`]);
  const list = await getList("regulations");
  await setList(
    "regulations",
    list.filter((item) => item !== id)
  );
  return c.json({ status: "deleted" });
});

const resolveAudience = (audience: string, users: UserRecord[], regulationId?: string | null) => {
  const now = Date.now();
  const sevenDays = 7 * 24 * 60 * 60 * 1000;
  const userList = users.filter((user) => user.role === "user");

  switch (audience) {
    case "Зарегистрировались":
    case "Все пользователи":
      return userList;
    case "Смотрели положения":
      return userList.filter((user) => user.lastViewedAt);
    case "Скачивали хоть раз":
      return userList.filter((user) => user.downloadsCount > 0);
    case "Не скачивали":
      return userList.filter((user) => user.downloadsCount === 0);
    case "Скачивали конкретное положение":
      if (!regulationId) return [];
      return userList.filter((user) => (user.downloadsByRegulation[regulationId] ?? 0) > 0);
    case "Новые за 7 дней":
      return userList.filter((user) => now - new Date(user.registeredAt).getTime() <= sevenDays);
    case "Активные":
      return userList.filter((user) => user.downloadsCount >= 3);
    default:
      return userList;
  }
};

app.post("/admin/broadcast", requireAdmin, async (c) => {
  const payload = await c.req.json();
  const ids = await getList("users");
  const users: UserRecord[] = [];
  for (const id of ids) {
    const user = await getUser(id);
    if (user) users.push(user);
  }

  const recipientsUsers = resolveAudience(payload.audience, users, payload.regulationId ?? null);
  const broadcastId = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const recipients: BroadcastRecipient[] = [];

  for (const user of recipientsUsers) {
    const notificationId = crypto.randomUUID();
    const notification: Notification = {
      id: notificationId,
      userId: user.id,
      type: payload.type,
      title: payload.title,
      message: payload.message,
      regulationId: payload.regulationId ?? null,
      createdAt,
      read: false,
      readAt: null,
      broadcastId
    };
    await kv.set([`notification:${notificationId}`], notification);
    const list = await getList(`notifications:${user.id}`);
    await setList(`notifications:${user.id}`, [...list, notificationId]);

    recipients.push({
      userId: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      notificationId,
      deliveredAt: createdAt,
      read: false,
      readAt: null
    });
  }

  const broadcast: Broadcast = {
    id: broadcastId,
    type: payload.type,
    title: payload.title,
    message: payload.message,
    audience: payload.audience,
    regulationId: payload.regulationId ?? null,
    createdAt,
    recipients
  };

  await kv.set([`broadcast:${broadcastId}`], broadcast);
  const list = await getList("broadcasts");
  await setList("broadcasts", [...list, broadcastId]);

  return c.json(broadcast);
});

app.get("/admin/broadcasts", requireAdmin, async (c) => {
  const ids = await getList("broadcasts");
  const broadcasts: Broadcast[] = [];
  for (const id of ids) {
    const { value } = await kv.get<Broadcast>([`broadcast:${id}`]);
    if (value) broadcasts.push(value);
  }
  broadcasts.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return c.json(broadcasts);
});

app.get("/admin/broadcasts/:id", requireAdmin, async (c) => {
  const id = c.req.param("id");
  const { value } = await kv.get<Broadcast>([`broadcast:${id}`]);
  if (!value) return c.json({ error: "Not found" }, 404);
  return c.json(value);
});

Deno.serve(app.fetch);
