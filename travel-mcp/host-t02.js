// T02: Client kết nối Server, xem Server có gì, rồi chạy trọn luồng tìm và đặt phòng.
// Bài này KHÔNG gọi mô hình AI: thứ tự gọi tool được viết sẵn, thay cho phần AI đề xuất.
import { askInTerminal, connectHost, createLab, dateFromToday } from "./host.js";

const auto = process.argv.includes("--auto");
const ask = auto ? async (m) => { console.log(`\n   >>> XÁC NHẬN: ${m}\n   >>> (chạy tự động: chọn đồng ý)`); return true; } : askInTerminal;
const lab = createLab({ khach_a: ["hotel:read", "availability:read", "booking:create", "booking:cancel"] });
const host = await connectHost(lab, { user: "khach_a", askUser: ask });
const vnd = (n) => n.toLocaleString("vi-VN") + "đ";
const step = (n, text) => console.log(`\n[${n}] ${text}`);
const must = (r) => { if (r.isError) { console.log(`   Lỗi ${r.data.code}: ${r.data.message}`); } return r; };

try {
  console.log("=== T02 · CLIENT GỌI MCP SERVER (dữ liệu giả lập) ===");
  step(1, "Kết nối và hỏi Server có gì");
  const info = host.client.getServerVersion();
  console.log(`   Đã kết nối: ${info.name} v${info.version}, đường truyền stdio`);
  console.log(`   Tools:     ${(await host.client.listTools()).tools.map((t) => t.name).join(", ")}`);
  console.log(`   Resources: ${(await host.client.listResources()).resources.map((r) => r.uri).join(", ")}`);
  console.log(`   Prompts:   ${(await host.client.listPrompts()).prompts.map((p) => p.name).join(", ")}`);

  step(2, "Đọc resource: quy định đặt và hủy phòng");
  console.log(`   ${(await host.client.readResource({ uri: "travel://policy/booking" })).contents[0].text}`);

  step(3, "Lấy prompt mẫu: tim_khach_san");
  const p = await host.client.getPrompt({ name: "tim_khach_san", arguments: { diem_den: "Đà Lạt", gia_toi_da: "700000" } });
  console.log(`   ${p.messages[0].content.text}`);

  step(4, "Tool search_hotels (Đà Lạt, tối đa 700.000đ)");
  const found = must(await host.call("search_hotels", { destination: "Đà Lạt", max_price: 700000 })).data;
  for (const h of found.hotels) console.log(`   ${h.hotel_id}  ${h.name}  ${vnd(h.reference_price)}/đêm`);

  const check_in = dateFromToday(30), check_out = dateFromToday(32);
  step(5, `Tool check_availability (${check_in} đến ${check_out}, 2 khách)`);
  const rooms = must(await host.call("check_availability", { hotel_ids: found.hotels.map((h) => h.hotel_id), check_in, check_out, guests: 2 })).data;
  for (const o of rooms.offers) console.log(`   Còn phòng: ${o.hotel_id}  ${o.room_type}  ${o.nights} đêm  ${vnd(o.total_price)}`);
  console.log(`   Hết phòng: ${rooms.unavailable_hotel_ids.join(", ") || "không có"}`);

  step(6, "Tool create_booking: Server dừng lại, hỏi người dùng qua Host");
  const booked = must(await host.call("create_booking", { offer_id: rooms.offers[0].offer_id, guest_name: "Khach Test", guest_email: "khach.test@example.com" }));
  if (!booked.isError) console.log(`   Đã tạo ${booked.data.booking_id}, trạng thái ${booked.data.status}, ${vnd(booked.data.total_price)}, giữ phòng tới ${new Date(booked.data.hold_expires_at).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}`);
  console.log(`   Số booking trong kho: ${lab.readBookings().length}`);
} finally {
  await host.close();
  lab.saveTrace("t02-trace.jsonl");
  lab.cleanup();
}
console.log("\nXong. Toàn bộ thông điệp JSON-RPC nằm ở logs/t02-trace.jsonl");
