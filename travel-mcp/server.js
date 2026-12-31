// MCP SERVER: công bố 5 tool, 1 resource, 1 prompt. Mọi booking đều là giả lập.
// stdout dành riêng cho giao thức MCP, nên log phải ghi ra stderr (console.error).
import { createHash, randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema, GetPromptRequestSchema, ListPromptsRequestSchema,
  ListResourcesRequestSchema, ListToolsRequestSchema, ReadResourceRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { Ajv } from "ajv";
import addFormats from "ajv-formats";

const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
const TOOLS = read("./tools.json");
const HOTELS = read("./hotels.json");
const RULES = read("./permissions.json").server;
const HOLD_MS = 24 * 60 * 60 * 1000;
const OFFER_MS = 15 * 60 * 1000;

const ajv = new Ajv({ allErrors: true });
(addFormats.default ?? addFormats)(ajv);
const validators = Object.fromEntries(TOOLS.map((t) => [t.name, ajv.compile(t.input_schema)]));

// ---------- Phiên đăng nhập: token đi qua biến môi trường, chỉ so bằng mã băm ----------
const TOKEN = process.env.TRAVEL_TOKEN ?? "";
delete process.env.TRAVEL_TOKEN;
function loadSession() {
  const anonymous = { user: null, scopes: RULES.scope_khi_chua_dang_nhap };
  if (!TOKEN || !process.env.TRAVEL_SESSIONS) return anonymous;
  const sessions = JSON.parse(readFileSync(process.env.TRAVEL_SESSIONS, "utf8"));
  return sessions[createHash("sha256").update(TOKEN).digest("hex")] ?? anonymous;
}
const session = loadSession();

// ---------- Kho booking giả lập (một file JSON tạm) ----------
const DB = process.env.TRAVEL_DB;
let memory = { next: 1001, bookings: [] };
const load = () => (DB ? JSON.parse(readFileSync(DB, "utf8")) : memory);
const save = (db) => (DB ? writeFileSync(DB, JSON.stringify(db, null, 2)) : (memory = db));
const offers = new Map();
const cancelTokens = new Map();

class ToolError extends Error {
  constructor(code, message, extra = {}) {
    super(message);
    this.body = { is_error: true, code, message, retryable: false, ...extra };
  }
}

const plain = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().trim();
const vnd = (n) => n.toLocaleString("vi-VN") + "đ";
const todayVN = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
const isActive = (b) => b.status === "pending_payment" && Date.parse(b.hold_expires_at) > Date.now();
const findHotel = (id) => {
  const hotel = HOTELS.find((h) => h.hotel_id === id);
  if (!hotel) throw new ToolError("HOTEL_NOT_FOUND", `Không có khách sạn ${id}. Hãy gọi lại search_hotels, không đoán mã khác.`);
  return hotel;
};
function roomsLeft(hotel, checkIn, checkOut, db) {
  const used = db.bookings.filter((b) => b.hotel_id === hotel.hotel_id && isActive(b) && b.check_in < checkOut && checkIn < b.check_out);
  return hotel.rooms - used.length;
}

// Hỏi NGƯỜI DÙNG qua Host (MCP elicitation). AI không tự trả lời thay được.
async function requireConfirmation(message) {
  if (!server.getClientCapabilities()?.elicitation) {
    throw new ToolError("CONFIRMATION_REQUIRED", "Chưa có xác nhận của người dùng. Hãy hiện màn hình xác nhận, không tự đồng ý thay khách.");
  }
  const answer = await server.elicitInput({
    message,
    requestedSchema: { type: "object", properties: { dong_y: { type: "boolean", title: "Tôi đồng ý" } }, required: ["dong_y"] },
  }, { timeout: 10 * 60 * 1000 });
  if (answer.action !== "accept" || answer.content?.dong_y !== true) {
    throw new ToolError("USER_DECLINED", "Người dùng không đồng ý. Dừng lại, không gọi lại tool này.");
  }
}

// ---------- 5 tool ----------
const handlers = {
  search_hotels({ destination, min_price = 0, max_price = Infinity, amenities = [], limit = 5 }) {
    if (min_price > max_price) throw new ToolError("INVALID_INPUT", "min_price không được lớn hơn max_price.", { field: "min_price", retryable: true });
    const found = HOTELS.filter((h) => plain(h.city) === plain(destination) && h.price >= min_price && h.price <= max_price && amenities.every((a) => h.amenities.includes(a)));
    return {
      total: found.length,
      hotels: found.slice(0, limit).map((h) => ({ hotel_id: h.hotel_id, name: h.name, address: h.address, rating: h.rating, reference_price: h.price })),
    };
  },

  get_hotel_details({ hotel_id }) {
    const h = findHotel(hotel_id);
    return {
      hotel_id, name: h.name, address: h.address, description: h.description, amenities: h.amenities,
      check_in_time: "14:00", check_out_time: "12:00", room_types: [{ name: h.room_type, max_guests: h.max_guests }],
    };
  },

  check_availability({ hotel_ids, check_in, check_out, guests }) {
    const nights = Math.round((Date.parse(check_out) - Date.parse(check_in)) / 86400000);
    if (check_in < todayVN()) throw new ToolError("INVALID_DATE_RANGE", "check_in đang ở quá khứ. Hãy hỏi lại khách ngày nhận phòng.", { field: "check_in", retryable: true });
    if (nights < 1) throw new ToolError("INVALID_DATE_RANGE", "check_out phải sau check_in ít nhất 1 ngày. Hãy hỏi khách ngày trả phòng.", { field: "check_out", retryable: true });
    if (nights > 30) throw new ToolError("INVALID_DATE_RANGE", "Tối đa 30 đêm cho một booking.", { field: "check_out", retryable: true });
    const db = load();
    const result = { offers: [], unavailable_hotel_ids: [] };
    for (const h of hotel_ids.map(findHotel)) {
      if (guests > h.max_guests || roomsLeft(h, check_in, check_out, db) < 1) {
        result.unavailable_hotel_ids.push(h.hotel_id);
        continue;
      }
      const offer = {
        offer_id: "OFR-" + randomBytes(4).toString("hex").toUpperCase(), hotel_id: h.hotel_id, room_type: h.room_type,
        nights, total_price: h.price * nights, taxes_included: null, expires_at: new Date(Date.now() + OFFER_MS).toISOString(),
      };
      offers.set(offer.offer_id, { ...offer, check_in, check_out, guests });
      result.offers.push(offer);
    }
    return result;
  },

  async create_booking({ offer_id, guest_name, guest_email, special_requests }) {
    const usable = () => {
      const o = offers.get(offer_id);
      if (!o || Date.parse(o.expires_at) <= Date.now()) throw new ToolError("OFFER_EXPIRED", "Offer không tồn tại hoặc đã hết hạn. Hãy gọi lại check_availability rồi xin xác nhận lại.");
      return o;
    };
    const offer = usable();
    const hotel = findHotel(offer.hotel_id);
    await requireConfirmation(`Đặt ${hotel.name}, ${offer.room_type}, ${offer.check_in} đến ${offer.check_out}, ${offer.guests} khách, tổng ${vnd(offer.total_price)}. Hạn thanh toán: 24 giờ.`);
    usable(); // khách có thể xác nhận trễ, nên kiểm tra hạn thêm một lần
    const db = load();
    if (roomsLeft(hotel, offer.check_in, offer.check_out, db) < 1) throw new ToolError("ROOM_SOLD_OUT", "Phòng vừa hết. Hãy báo khách và gợi ý khách sạn khác.");
    const booking = {
      booking_id: `BK-${db.next++}`, owner: session.user, status: "pending_payment", hotel_id: hotel.hotel_id,
      check_in: offer.check_in, check_out: offer.check_out, guests: offer.guests, guest_name, guest_email, special_requests,
      total_price: offer.total_price, hold_expires_at: new Date(Date.now() + HOLD_MS).toISOString(),
    };
    db.bookings.push(booking);
    save(db);
    offers.delete(offer_id); // mỗi offer chỉ dùng một lần
    const { booking_id, status, total_price, hold_expires_at } = booking;
    return { booking_id, status, total_price, hold_expires_at };
  },

  async cancel_booking({ booking_id, cancellation_token }) {
    const find = () => {
      const db = load();
      const b = db.bookings.find((x) => x.booking_id === booking_id && x.owner === session.user);
      // Mã của người khác và mã không tồn tại trả về CÙNG một lỗi, để không lộ thông tin.
      if (!b) throw new ToolError("BOOKING_NOT_FOUND", "Không tìm thấy booking này trong tài khoản của khách. Hãy kiểm tra lại mã.");
      if (!isActive(b)) throw new ToolError("ALREADY_CANCELLED", "Booking này đã hủy hoặc đã hết hạn giữ phòng.");
      return [db, b];
    };
    find();
    if (!cancellation_token) {
      const token = "CXL-" + randomBytes(4).toString("hex").toUpperCase();
      cancelTokens.set(token, booking_id);
      return { booking_id, status: "awaiting_confirmation", cancellation_fee: 0, cancellation_token: token };
    }
    if (cancelTokens.get(cancellation_token) !== booking_id) throw new ToolError("TOKEN_INVALID_OR_EXPIRED", "Mã hủy không hợp lệ. Hãy làm lại bước 1 để xem phí.");
    cancelTokens.delete(cancellation_token);
    await requireConfirmation(`Hủy booking ${booking_id}. Phí hủy: 0đ (chưa thanh toán).`);
    const [db, b] = find();
    b.status = "cancelled";
    save(db);
    return { booking_id, status: "cancelled", cancellation_fee: 0, cancellation_token: null };
  },
};

// ---------- Cổng kiểm soát: mọi lời gọi đều đi qua đây trước khi chạm vào dữ liệu ----------
function authorize(name) {
  const scope = RULES.scope_can_co[name];
  if (!scope || !handlers[name]) throw new ToolError("UNKNOWN_TOOL", `Không có tool ${name}.`);
  if (session.scopes.includes(scope)) return;
  if (!session.user) throw new ToolError("UNAUTHENTICATED", "Cần đăng nhập để dùng tool này. Hãy mời khách đăng nhập.");
  throw new ToolError("INSUFFICIENT_SCOPE", `Phiên này không có quyền ${scope}. Không thử lại, không tìm đường vòng.`);
}
function validate(name, args) {
  const check = validators[name];
  if (check(args)) return;
  const e = check.errors[0];
  const field = e.params.missingProperty ?? e.params.additionalProperty ?? e.instancePath.split("/")[1] ?? "";
  throw new ToolError("INVALID_INPUT", `Tham số "${field}" sai: ${e.message}.`, { field, retryable: true });
}
// Nhật ký chỉ ghi tên tham số, không ghi giá trị, nên không lộ email hay token.
function audit(tool, args, result) {
  console.error(JSON.stringify({ time: new Date().toISOString(), layer: "server", user: session.user ?? "chua_dang_nhap", tool, args: Object.keys(args), result }));
}

const server = new Server({ name: "travel-booking", version: "1.0.0" }, { capabilities: { tools: {}, resources: {}, prompts: {} } });

server.setRequestHandler(ListToolsRequestSchema, () => ({
  tools: TOOLS.map((t) => ({
    name: t.name, description: t.description, inputSchema: t.input_schema,
    annotations: { readOnlyHint: !RULES.tool_phai_co_nguoi_xac_nhan.includes(t.name), destructiveHint: t.name === "cancel_booking" },
  })),
}));

server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
  const { name, arguments: args = {} } = params;
  try {
    authorize(name);
    validate(name, args);
    const data = await handlers[name](args);
    audit(name, args, "OK");
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  } catch (error) {
    const body = error instanceof ToolError ? error.body
      : { is_error: true, code: "SERVICE_UNAVAILABLE", message: "Hệ thống lỗi. Tool ghi: kiểm tra trạng thái, không tạo mới.", retryable: false };
    audit(name, args, body.code);
    return { isError: true, content: [{ type: "text", text: JSON.stringify(body) }] };
  }
});

const POLICY = "Booking mới ở trạng thái chờ thanh toán, giữ phòng 24 giờ. Quá 24 giờ chưa thanh toán thì hệ thống tự hủy và trả phòng. Hủy khi chưa thanh toán: phí 0đ.";
server.setRequestHandler(ListResourcesRequestSchema, () => ({
  resources: [{ uri: "travel://policy/booking", name: "Quy định đặt và hủy phòng", mimeType: "text/plain" }],
}));
server.setRequestHandler(ReadResourceRequestSchema, ({ params }) => {
  if (params.uri !== "travel://policy/booking") throw new Error("Không có resource này");
  return { contents: [{ uri: params.uri, mimeType: "text/plain", text: POLICY }] };
});

server.setRequestHandler(ListPromptsRequestSchema, () => ({
  prompts: [{ name: "tim_khach_san", description: "Mẫu câu tìm khách sạn", arguments: [{ name: "diem_den", required: true }, { name: "gia_toi_da", required: false }] }],
}));
server.setRequestHandler(GetPromptRequestSchema, ({ params }) => {
  if (params.name !== "tim_khach_san") throw new Error("Không có prompt này");
  const { diem_den = "", gia_toi_da } = params.arguments ?? {};
  return { messages: [{ role: "user", content: { type: "text", text: `Tìm khách sạn tại ${diem_den}${gia_toi_da ? ` dưới ${gia_toi_da} VND mỗi đêm` : ""}. Chưa đặt phòng khi tôi chưa xác nhận.` } }] };
});

await server.connect(new StdioServerTransport());
