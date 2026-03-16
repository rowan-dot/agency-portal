import { Redis } from "@upstash/redis";
import bcrypt from "bcryptjs";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface User {
  id: number;
  email: string;
  password: string;
  name: string;
  company?: string;
  phone?: string;
  address?: string;
  role: "admin" | "client";
  created_at: string;
}

export interface Project {
  id: number;
  client_id: number;
  name: string;
  description?: string;
  status: "planning" | "in_progress" | "review" | "completed";
  website_url?: string;
  start_date?: string;
  deadline?: string;
  created_at: string;
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  price: number;
}

export interface Invoice {
  id: number;
  client_id: number;
  invoice_number: string;
  items: InvoiceItem[];
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total: number;
  status: "draft" | "sent" | "paid" | "overdue";
  due_date?: string;
  notes?: string;
  created_at: string;
}

export interface Message {
  id: number;
  from_id: number;
  to_id: number;
  project_id?: number;
  content: string;
  read: boolean;
  created_at: string;
}

interface Database {
  users: User[];
  projects: Project[];
  invoices: Invoice[];
  messages: Message[];
  counters: {
    users: number;
    projects: number;
    invoices: number;
    messages: number;
    invoice_seq: number;
  };
}

// ─── Redis client ─────────────────────────────────────────────────────────────

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

const DB_KEY = "webtijger_db";

// ─── Init ─────────────────────────────────────────────────────────────────────

async function getDb(): Promise<Database> {
  const data = await redis.get<Database>(DB_KEY);
  if (data) return data;

  const adminPassword = bcrypt.hashSync("WebTijger@2026!xK9m", 10);
  const seed: Database = {
    users: [
      {
        id: 1,
        email: "info@webtijger.nl",
        password: adminPassword,
        name: "WebTijger",
        role: "admin",
        created_at: new Date().toISOString(),
      },
    ],
    projects: [],
    invoices: [],
    messages: [],
    counters: {
      users: 1,
      projects: 0,
      invoices: 0,
      messages: 0,
      invoice_seq: 0,
    },
  };
  await redis.set(DB_KEY, seed);
  return seed;
}

async function saveDb(db: Database): Promise<void> {
  await redis.set(DB_KEY, db);
}

// ─── Users ────────────────────────────────────────────────────────────────────

export async function findUserByEmail(email: string): Promise<User | undefined> {
  const db = await getDb();
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export async function findUserById(id: number): Promise<User | undefined> {
  const db = await getDb();
  return db.users.find((u) => u.id === id);
}

export async function getAllClients(): Promise<User[]> {
  const db = await getDb();
  return db.users.filter((u) => u.role === "client");
}

export async function createUser(
  data: Omit<User, "id" | "created_at" | "role"> & { role?: "admin" | "client" }
): Promise<User> {
  const db = await getDb();
  const id = ++db.counters.users;
  const user: User = {
    id,
    email: data.email,
    password: bcrypt.hashSync(data.password, 10),
    name: data.name,
    company: data.company,
    phone: data.phone,
    address: data.address,
    role: data.role ?? "client",
    created_at: new Date().toISOString(),
  };
  db.users.push(user);
  await saveDb(db);
  return user;
}

export async function updateUser(id: number, data: Partial<Omit<User, "id" | "created_at">>): Promise<User | null> {
  const db = await getDb();
  const idx = db.users.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  if (data.password) data.password = bcrypt.hashSync(data.password, 10);
  db.users[idx] = { ...db.users[idx], ...data };
  await saveDb(db);
  return db.users[idx];
}

export async function deleteUser(id: number): Promise<boolean> {
  const db = await getDb();
  const before = db.users.length;
  db.users = db.users.filter((u) => u.id !== id);
  await saveDb(db);
  return db.users.length < before;
}

// ─── Projects ─────────────────────────────────────────────────────────────────

export async function getAllProjects(): Promise<Project[]> {
  const db = await getDb();
  return db.projects;
}

export async function getProjectsByClient(client_id: number): Promise<Project[]> {
  const db = await getDb();
  return db.projects.filter((p) => p.client_id === client_id);
}

export async function findProjectById(id: number): Promise<Project | undefined> {
  const db = await getDb();
  return db.projects.find((p) => p.id === id);
}

export async function createProject(data: Omit<Project, "id" | "created_at">): Promise<Project> {
  const db = await getDb();
  const id = ++db.counters.projects;
  const project: Project = { ...data, id, created_at: new Date().toISOString() };
  db.projects.push(project);
  await saveDb(db);
  return project;
}

export async function updateProject(id: number, data: Partial<Omit<Project, "id" | "created_at">>): Promise<Project | null> {
  const db = await getDb();
  const idx = db.projects.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  db.projects[idx] = { ...db.projects[idx], ...data };
  await saveDb(db);
  return db.projects[idx];
}

export async function deleteProject(id: number): Promise<boolean> {
  const db = await getDb();
  const before = db.projects.length;
  db.projects = db.projects.filter((p) => p.id !== id);
  await saveDb(db);
  return db.projects.length < before;
}

// ─── Invoices ─────────────────────────────────────────────────────────────────

export async function getAllInvoices(): Promise<Invoice[]> {
  const db = await getDb();
  return db.invoices;
}

export async function getInvoicesByClient(client_id: number): Promise<Invoice[]> {
  const db = await getDb();
  return db.invoices.filter((i) => i.client_id === client_id);
}

export async function findInvoiceById(id: number): Promise<Invoice | undefined> {
  const db = await getDb();
  return db.invoices.find((i) => i.id === id);
}

export async function nextInvoiceNumber(): Promise<string> {
  const db = await getDb();
  db.counters.invoice_seq++;
  await saveDb(db);
  const year = new Date().getFullYear();
  return `${year}-${String(db.counters.invoice_seq).padStart(3, "0")}`;
}

export async function createInvoice(data: Omit<Invoice, "id" | "created_at">): Promise<Invoice> {
  const db = await getDb();
  const id = ++db.counters.invoices;
  const invoice: Invoice = { ...data, id, created_at: new Date().toISOString() };
  db.invoices.push(invoice);
  await saveDb(db);
  return invoice;
}

export async function updateInvoice(id: number, data: Partial<Omit<Invoice, "id" | "created_at">>): Promise<Invoice | null> {
  const db = await getDb();
  const idx = db.invoices.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  db.invoices[idx] = { ...db.invoices[idx], ...data };
  await saveDb(db);
  return db.invoices[idx];
}

export async function deleteInvoice(id: number): Promise<boolean> {
  const db = await getDb();
  const before = db.invoices.length;
  db.invoices = db.invoices.filter((i) => i.id !== id);
  await saveDb(db);
  return db.invoices.length < before;
}

// ─── Messages ─────────────────────────────────────────────────────────────────

export async function getMessagesBetween(userId1: number, userId2: number): Promise<Message[]> {
  const db = await getDb();
  return db.messages
    .filter(
      (m) =>
        (m.from_id === userId1 && m.to_id === userId2) ||
        (m.from_id === userId2 && m.to_id === userId1)
    )
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
}

export async function getAllMessages(): Promise<Message[]> {
  const db = await getDb();
  return db.messages;
}

export async function createMessage(data: Omit<Message, "id" | "created_at" | "read">): Promise<Message> {
  const db = await getDb();
  const id = ++db.counters.messages;
  const message: Message = { ...data, id, read: false, created_at: new Date().toISOString() };
  db.messages.push(message);
  await saveDb(db);
  return message;
}

export async function markMessagesRead(toId: number, fromId: number): Promise<void> {
  const db = await getDb();
  db.messages.forEach((m) => {
    if (m.to_id === toId && m.from_id === fromId) m.read = true;
  });
  await saveDb(db);
}

export async function countUnreadMessages(userId: number): Promise<number> {
  const db = await getDb();
  return db.messages.filter((m) => m.to_id === userId && !m.read).length;
}

// ─── Dashboard stats ──────────────────────────────────────────────────────────

export async function getDashboardStats() {
  const db = await getDb();
  const clients = db.users.filter((u) => u.role === "client").length;
  const activeProjects = db.projects.filter(
    (p) => p.status === "in_progress" || p.status === "review"
  ).length;
  const openInvoices = db.invoices.filter(
    (i) => i.status === "sent" || i.status === "overdue"
  );
  const openTotal = openInvoices.reduce((s, i) => s + i.total, 0);
  const paidTotal = db.invoices
    .filter((i) => i.status === "paid")
    .reduce((s, i) => s + i.total, 0);

  return { clients, activeProjects, openInvoices: openInvoices.length, openTotal, paidTotal };
}
