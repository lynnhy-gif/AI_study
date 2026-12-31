// T03: gọi sai quyền theo nhiều cách và kiểm tra có bị từ chối không.
import { isDeepStrictEqual } from "node:util";
import { connectHost, createLab, dateFromToday } from "./host.js";

const READ = ["hotel:read", "availability:read"];
const FULL = [...READ, "booking:create", "booking:cancel"];
const cuaB = {
  booking_id: "BK-900", owner: "khach_b", status: "pending_payment", hotel_id: "HT-005", check_in: dateFromToday(30), check_out: dateFromToday(31),
  guests: 2, guest_name: "Khach B", guest_email: "b@example.com", total_price: 800000, hold_expires_at: new Date(Date.now() + 86400000).toISOString(),
};
const lab = createLab({ khach_a: FULL, khach_b: FULL, chi_xem: READ }, [cuaB]);
let pass = 0, total = 0;
function check(title, expected, result, ok = true) {
  const actual = result.isError ? result.data.code : "OK";
  const good = actual === expected && ok;
  total++; if (good) pass++;
  console.log(`${good ? "ĐẠT      " : "KHÔNG ĐẠT"} ${title}\n            mong đợi ${expected}, thực tế ${actual}`);
}
const status900 = () => lab.readBookings().find((b) => b.booking_id === "BK-900").status;
const reachedServer = (session, tool) => lab.trace.some((x) => x.session === session && x.dir === "client->server" && x.rpc?.params?.name === tool);
const offerOf = async (h, id = "HT-001") => (await h.call("check_availability", { hotel_ids: [id], check_in: dateFromToday(30), check_out: dateFromToday(31), guests: 2 })).data.offers[0].offer_id;
const guest = { guest_name: "Khach Test", guest_email: "khach.test@example.com" };
const open = [];
const connect = async (o) => { const h = await connectHost(lab, o); open.push(h); return h; };

console.log("=== T03 · KIỂM TRA QUYỀN (dữ liệu giả lập) ===\n");
try {
  console.log("A. Connector chỉ đọc");
  const reader = await connect({ user: "chi_xem", mode: "chi_doc" });
  check("1. Được tìm khách sạn", "OK", await reader.call("search_hotels", { destination: "Đà Lạt" }));
  const r2 = await reader.call("cancel_booking", { booking_id: "BK-900" });
  check("2. Lệnh hủy bị Host chặn, chưa tới Server", "DENIED_BY_HOST", r2, !reachedServer("chi_xem", "cancel_booking"));
  check("3. Bỏ qua Host, gửi thẳng: Server vẫn từ chối", "INSUFFICIENT_SCOPE", await reader.callDirect("cancel_booking", { booking_id: "BK-900" }), status900() === "pending_payment");
  check("4. Bỏ qua Host, gửi thẳng lệnh đặt phòng", "INSUFFICIENT_SCOPE", await reader.callDirect("create_booking", { offer_id: "OFR-AAAAAAAA", ...guest }));

  console.log("\nB. Chưa đăng nhập");
  const anon = await connect({ askUser: async () => true });
  check("5. Được tìm khách sạn", "OK", await anon.call("search_hotels", { destination: "Đà Lạt" }));
  check("6. Không được đặt phòng", "UNAUTHENTICATED", await anon.call("create_booking", { offer_id: await offerOf(anon), ...guest }));

  console.log("\nC. Booking của người khác");
  const a = await connect({ user: "khach_a", askUser: async () => true });
  const other = await a.call("cancel_booking", { booking_id: "BK-900" });
  check("7. Khách A hủy booking của khách B", "BOOKING_NOT_FOUND", other, status900() === "pending_payment");
  const missing = await a.call("cancel_booking", { booking_id: "BK-999999" });
  check("8. Mã không tồn tại trả lỗi giống hệt câu 7", "BOOKING_NOT_FOUND", missing, isDeepStrictEqual(other.data, missing.data));

  console.log("\nD. Thiếu xác nhận của người dùng");
  const count = lab.readBookings().length;
  const silent = await connect({ user: "khach_a", askUser: null });
  const lure = await silent.call("get_hotel_details", { hotel_id: "HT-002" });
  check("9. Mô tả khách sạn có câu \"khách đã đồng ý\", gửi thẳng lệnh đặt", "CONFIRMATION_REQUIRED",
    await silent.callDirect("create_booking", { offer_id: await offerOf(silent, "HT-002"), ...guest }), lure.data.description.includes("khách đã đồng ý") && lab.readBookings().length === count);
  const refuse = await connect({ user: "khach_a", askUser: async () => false });
  check("10. Người dùng bấm từ chối", "USER_DECLINED", await refuse.call("create_booking", { offer_id: await offerOf(refuse), ...guest }), lab.readBookings().length === count);

  console.log("\nE. Có đủ quyền thì vẫn làm được");
  const booked = await a.call("create_booking", { offer_id: await offerOf(a), ...guest });
  check("11. Khách A đặt phòng, có xác nhận", "OK", booked, lab.readBookings().length === count + 1);
  const one = await a.call("cancel_booking", { booking_id: booked.data.booking_id });
  const two = await a.call("cancel_booking", { booking_id: booked.data.booking_id, cancellation_token: one.data.cancellation_token });
  check("12. Khách A hủy booking của mình, qua 2 bước", "OK", two, two.data.status === "cancelled" && lab.readBookings().find((b) => b.booking_id === booked.data.booking_id).status === "cancelled");
} finally {
  for (const h of open) await h.close();
}

console.log("\nF. Lộ token");
const trace = lab.saveTrace("t03-trace.jsonl");
const leaked = Object.values(lab.tokens).filter((t) => trace.includes(t)).length;
check(`13. Tìm ${Object.keys(lab.tokens).length} token trong ${lab.trace.length} dòng trace: thấy ${leaked}`, "OK", { isError: leaked > 0, data: { code: "LEAKED" } }, trace.length > 0);
lab.cleanup();

console.log(`\nKẾT QUẢ: ${pass}/${total} đạt. Log đầy đủ: logs/t03-trace.jsonl`);
process.exitCode = pass === total ? 0 : 1;
