// MCP HOST + CLIENT: phần dùng chung cho host-t02.js và host-t03.js.
// Host giữ luật allow / ask / deny, hỏi người dùng, và ghi trace. Client lo việc nói chuyện với Server.
import { createHash, randomBytes } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { ElicitRequestSchema } from "@modelcontextprotocol/sdk/types.js";

const here = fileURLToPath(new URL(".", import.meta.url));
const POLICY = JSON.parse(readFileSync(join(here, "permissions.json"), "utf8")).host;

// Môi trường thử: token ngẫu nhiên, tạo mới mỗi lần chạy, không lưu vào repo.
export function createLab(users, bookings = []) {
  const dir = mkdtempSync(join(tmpdir(), "travel-mcp-"));
  const lab = { dir, tokens: {}, trace: [], db: join(dir, "db.json"), sessions: join(dir, "sessions.json") };
  const sessions = {};
  for (const [user, scopes] of Object.entries(users)) {
    lab.tokens[user] = "tok_" + randomBytes(24).toString("hex");
    sessions[createHash("sha256").update(lab.tokens[user]).digest("hex")] = { user, scopes };
  }
  writeFileSync(lab.sessions, JSON.stringify(sessions));
  writeFileSync(lab.db, JSON.stringify({ next: 1001, bookings }));
  lab.readBookings = () => JSON.parse(readFileSync(lab.db, "utf8")).bookings;
  lab.saveTrace = (name) => {
    mkdirSync(join(here, "logs"), { recursive: true });
    const text = lab.trace.map((x) => JSON.stringify(x)).join("\n") + "\n";
    writeFileSync(join(here, "logs", name), text);
    return text;
  };
  lab.cleanup = () => rmSync(dir, { recursive: true, force: true });
  return lab;
}

// Che email và số điện thoại trước khi ghi trace.
const mask = (value) => JSON.parse(JSON.stringify(value).replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "***@***"));

export async function connectHost(lab, { user = null, mode = "khach_dat_phong", askUser = null } = {}) {
  const log = (entry) => lab.trace.push({ time: new Date().toISOString(), session: user ?? "chua_dang_nhap", ...mask(entry) });
  const env = { TRAVEL_DB: lab.db, TRAVEL_SESSIONS: lab.sessions };
  if (user) env.TRAVEL_TOKEN = lab.tokens[user];

  const transport = new StdioClientTransport({ command: process.execPath, args: [join(here, "server.js")], env, stderr: "pipe" });
  let pending = "";
  transport.stderr.on("data", (chunk) => {
    pending += chunk;
    const lines = pending.split("\n");
    pending = lines.pop();
    for (const line of lines.filter(Boolean)) {
      try { log({ dir: "server_log", ...JSON.parse(line) }); } catch { log({ dir: "server_log", text: line }); }
    }
  });

  const client = new Client({ name: "travel-host", version: "1.0.0" }, { capabilities: askUser ? { elicitation: {} } : {} });
  if (askUser) {
    client.setRequestHandler(ElicitRequestSchema, async ({ params }) => {
      const yes = await askUser(params.message);
      log({ layer: "host", event: "nguoi_dung_tra_loi", message: params.message, answer: yes ? "dong_y" : "tu_choi" });
      return yes ? { action: "accept", content: { dong_y: true } } : { action: "decline" };
    });
  }
  await client.connect(transport);

  // Ghi lại mọi thông điệp JSON-RPC đi và về.
  const send = transport.send.bind(transport);
  transport.send = (message) => { log({ dir: "client->server", rpc: message }); return send(message); };
  const receive = transport.onmessage;
  transport.onmessage = (message, extra) => { log({ dir: "server->client", rpc: message }); return receive(message, extra); };

  // Gửi thẳng tới Server, KHÔNG qua luật của Host (dùng để test lớp bảo vệ của Server).
  async function callDirect(name, args) {
    const result = await client.callTool({ name, arguments: args }, undefined, { timeout: 11 * 60 * 1000 });
    return { isError: Boolean(result.isError), data: JSON.parse(result.content[0].text) };
  }
  // Đường đi bình thường: Host xét luật trước.
  async function call(name, args) {
    const rule = POLICY.che_do[mode][name] ?? POLICY.mac_dinh;
    log({ layer: "host", tool: name, mode, rule });
    if (rule === "deny") {
      return { isError: true, blockedByHost: true, data: { is_error: true, code: "DENIED_BY_HOST", message: `Chế độ ${mode} không cho phép ${name}. Không thử lại.`, retryable: false } };
    }
    if (rule === "ask" && !askUser) {
      return { isError: true, blockedByHost: true, data: { is_error: true, code: "CONFIRMATION_REQUIRED", message: "Không có người dùng để hỏi xác nhận.", retryable: false } };
    }
    return callDirect(name, args);
  }
  return { client, call, callDirect, close: async () => { await client.close(); } };
}

export async function askInTerminal(message) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(`\n   >>> XÁC NHẬN: ${message}\n   >>> Gõ y rồi Enter để đồng ý, gõ n để từ chối: `);
  rl.close();
  return answer.trim().toLowerCase() === "y";
}
export function dateFromToday(days) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(Date.now() + days * 86400000));
}
