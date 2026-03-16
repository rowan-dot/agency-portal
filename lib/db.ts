import fs from "fs";
import path from "path";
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

// ─── File path ────────────────────────────────────────────────────────────────

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

// ─── Init ─────────────────────────────────────────────────────────────────────

function initDb(): Database {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

  if (!fs.existsSync(DB_FILE)) {
    const adminPassword = bcrypt.hashSync("admin123", 10);
    const seed: Database = {
      users: [
        {
          id: 1,
          email: "admin@bureau.nl",
          password: adminPassword,
          name: "Beheerder",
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
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2));
    return seed;
  }

  return JSON.parse(fs.readFileSync(DB_FILE, "utf-8")) as Database;
}

function saveDb(db: Database): void {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function getDb(): Database {
  return initDb();
}

// ─── Users ────────────────────────────────────────────────────────────────────

export function findUserByEmail(email: string): User | undefined {
  const db = getDb();
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function findUserById(id: number): User | undefined {
  const db = getDb();
  return db.users.find((u) => u.id === id);
}

export function getAllClients(): User[] {
  const db = getDb();
  return db.users.filter((u) => u.role === "client");
}

export function createUser(
  data: Omit<User, "id" | "created_at" | "role"> & { role?: "admin" | "client" }
): User {
  const db = getDb();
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
  saveDb(db);
  return user;
}

export function updateUser(id: number, data: Partial<Omit<User, "id" | "created_at">>): User | null {
  const db = getDb();
  const idx = db.users.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  if (data.password) data.password = bcrypt.hashSync(data.password, 10);
  db.users[idx] = { ...db.users[idx], ...data };
  saveDb(db);
  return db.users[idx];
}

export function deleteUser(id: number): boolean {
  const db = getDb();
  const before = db.users.length;
  db.users = db.users.filter((u) => u.id !== id);
  saveDb(db);
  return db.users.length < before;
}

// ─── Projects ─────────────────────────────────────────────────────────────────

export function getAllProjects(): Project[] {
  const db = getDb();
  return db.projects;
}

export function getProjectsByClient(client_id: number): Project[] {
  const db = getDb();
  return db.projects.filter((p) => p.client_id === client_id);
}

export function findProjectById(id: number): Project | undefined {
  const db = getDb();
  return db.projects.find((p) => p.id === id);
}

export function createProject(data: Omit<Project, "id" | "created_at">): Project {
  const db = getDb();
  const id = ++db.counters.projects;
  const project: Project = { ...data, id, created_at: new Date().toISOString() };
  db.projects.push(project);
  saveDb(db);
  return project;
}

export function updateProject(id: number, data: Partial<Omit<Project, "id" | "created_at">>): Project | null {
  const db = getDb();
  const idx = db.projects.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  db.projects[idx] = { ...db.projects[idx], ...data };
  saveDb(db);
  return db.projects[idx];
}

export function deleteProject(id: number): boolean {
  const db = getDb();
  const before = db.projects.length;
  db.projects = db.projects.filter((p) => p.id !== id);
  saveDb(db);
  return db.projects.length < before;
}

// ─── Invoices ─────────────────────────────────────────────────────────────────

export function getAllInvoices(): Invoice[] {
  const db = getDb();
  return db.invoices;
}

export function getInvoicesByClient(client_id: number): Invoice[] {
  const db = getDb();
  return db.invoices.filter((i) => i.client_id === client_id);
}

export function findInvoiceById(id: number): Invoice | undefined {
  const db = getDb();
  return db.invoices.find((i) => i.id === id);
}

export function nextInvoiceNumber(): string {
  const db = getDb();
  db.counters.invoice_seq++;
  saveDb(db);
  const year = new Date().getFullYear();
  return `${year}-${String(db.counters.invoice_seq).padStart(3, "0")}`;
}

export function createInvoice(data: Omit<Invoice, "id" | "created_at">): Invoice {
  const db = getDb();
  const id = ++db.counters.invoices;
  const invoice: Invoice = { ...data, id, created_at: new Date().toISOString() };
  db.invoices.push(invoice);
  saveDb(db);
  return invoice;
}

export function updateInvoice(id: number, data: Partial<Omit<Invoice, "id" | "created_at">>): Invoice | null {
  const db = getDb();
  const idx = db.invoices.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  db.invoices[idx] = { ...db.invoices[idx], ...data };
  saveDb(db);
  return db.invoices[idx];
}

export function deleteInvoice(id: number): boolean {
  const db = getDb();
  const before = db.invoices.length;
  db.invoices = db.invoices.filter((i) => i.id !== id);
  saveDb(db);
  return db.invoices.length < before;
}

// ─── Messages ─────────────────────────────────────────────────────────────────

export function getMessagesBetween(userId1: number, userId2: number): Message[] {
  const db = getDb();
  return db.messages
    .filter(
      (m) =>
        (m.from_id === userId1 && m.to_id === userId2) ||
        (m.from_id === userId2 && m.to_id === userId1)
    )
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
}

export function getAllMessages(): Message[] {
  const db = getDb();
  return db.messages;
}

export function createMessage(data: Omit<Message, "id" | "created_at" | "read">): Message {
  const db = getDb();
  const id = ++db.counters.messages;
  const message: Message = { ...data, id, read: false, created_at: new Date().toISOString() };
  db.messages.push(message);
  saveDb(db);
  return message;
}

export function markMessagesRead(toId: number, fromId: number): void {
  const db = getDb();
  db.messages.forEach((m) => {
    if (m.to_id === toId && m.from_id === fromId) m.read = true;
  });
  saveDb(db);
}

export function countUnreadMessages(userId: number): number {
  const db = getDb();
  return db.messages.filter((m) => m.to_id === userId && !m.read).length;
}

// ─── Dashboard stats ──────────────────────────────────────────────────────────

export function getDashboardStats() {
  const db = getDb();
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
