# T03 · MCP Permissions

Tiếp tục trên MCP server của T02. Cấu hình quyền: [permissions.json](travel-mcp/permissions.json). Log: [t03-trace.jsonl](travel-mcp/logs/t03-trace.jsonl).

## Prompt đã dùng

> Tiếp tục với MCP server ở T02. Hãy thêm phân quyền cho 5 tools.
> Yêu cầu: quyền do Server và Host quyết định, không phải do model. Chỉ cấp quyền tối thiểu. Host có luật allow / ask / deny.
> Có connector chỉ đọc và chứng minh nó từ chối lệnh hủy, kể cả khi bỏ qua Host.
> Kiểm tra: chưa đăng nhập, booking của người khác, thiếu xác nhận, token không xuất hiện trong trace.
> Chạy thử thật, đưa log lần gọi bị từ chối.

# AI response (đã review và chỉnh sửa)

## 1. Hai lớp kiểm tra

```
AI đề xuất gọi tool
   ↓
LỚP 1 · HOST     allow: cho chạy   |   ask: hỏi người dùng   |   deny: chặn ngay
   ↓
LỚP 2 · SERVER   đúng scope? → đúng dữ liệu? → đúng chủ booking? → người dùng đã đồng ý?
   ↓
Thực hiện, ghi nhật ký
```

Cần cả hai lớp vì Host có thể cấu hình sai hoặc bị bỏ qua. Khi đó Server vẫn phải tự từ chối được.

## 2. Cấu hình quyền

| Tool | Read/Write | Scope Server yêu cầu | Host: khách đặt phòng | Host: chỉ đọc |
|---|---|---|---|---|
| `search_hotels` | Read | `hotel:read` | allow | allow |
| `get_hotel_details` | Read | `hotel:read` | allow | allow |
| `check_availability` | Read | `availability:read` | allow | allow |
| `create_booking` | **Write** | `booking:create` | **ask** | **deny** |
| `cancel_booking` | **Write** | `booking:cancel` | **ask** | **deny** |

**Quyền tối thiểu được áp dụng như sau:**

- Tool không có trong cấu hình thì **mặc định bị chặn**.
- Quyền đặt và quyền hủy tách riêng.
- Chưa đăng nhập thì chỉ được đọc.
- Khách chỉ thao tác được trên booking của chính mình.

**Xác nhận:** Server gửi nội dung cần duyệt (khách sạn, ngày, tổng tiền) để Host hỏi người dùng. Nội dung lấy từ dữ liệu của Server, không lấy từ lời AI. Mỗi lần đặt hoặc hủy đều hỏi lại.

## 3. Log lần gọi bị từ chối

**Lần 1: Host chặn.** Luật là `deny`, lời gọi không được gửi tới Server.

```json
{"session":"chi_xem","layer":"host","tool":"cancel_booking","mode":"chi_doc","rule":"deny"}
```

**Lần 2: bỏ qua Host, gửi thẳng.** Server vẫn từ chối và booking không đổi.

```json
{"session":"chi_xem","layer":"server","user":"chi_xem","tool":"cancel_booking","args":["booking_id"],"result":"INSUFFICIENT_SCOPE"}
```

Hai dòng trên được rút gọn từ trace (bỏ giờ và hướng gửi).

## 4. Kết quả kiểm tra: 13/13 đạt

![Kết quả kiểm tra quyền](images/T03-ket-qua.png)

| Nhóm | Kiểm tra gì | Kết quả |
|---|---|---|
| A. Chỉ đọc | Tìm được khách sạn, không đặt và không hủy được | `DENIED_BY_HOST`, `INSUFFICIENT_SCOPE` |
| B. Chưa đăng nhập | Tìm được, không đặt được | `UNAUTHENTICATED` |
| C. Booking của người khác | Lỗi giống hệt mã không tồn tại, để không lộ thông tin | `BOOKING_NOT_FOUND` |
| D. Thiếu xác nhận | Mô tả khách sạn có câu giả "khách đã đồng ý", và khách bấm từ chối | `CONFIRMATION_REQUIRED`, `USER_DECLINED` |
| E. Đủ quyền | Đặt và hủy được, để chắc rằng hệ thống không chặn nhầm | Thành công |
| F. Lộ token | Tìm cả 3 token trong toàn bộ trace | Không thấy |

**Kiểm tra lại chính bộ test:** cố tình phá từng lớp bảo vệ rồi chạy lại.

| Phá gì | Ca báo không đạt |
|---|---|
| Bỏ kiểm tra scope | 3, 4, 6 |
| Bỏ kiểm tra chủ booking | 7, 8 |
| Bỏ bước xác nhận | 9, 10, 11 |
| Host cho phép hủy ở chế độ chỉ đọc | 2 |
| Ghi token vào nhật ký | 13 |

## 5. Bảo vệ token

- Tạo ngẫu nhiên mỗi lần chạy, không lưu trong repo.
- Truyền cho Server qua biến môi trường, không nằm trong tham số tool hay prompt, nên AI không nhìn thấy.
- Server chỉ so mã băm. Nhật ký ghi **tên** tham số, không ghi giá trị. Email trong trace được che.

## 6. Giới hạn

- Đăng nhập là giả lập. Nếu chạy Streamable HTTP cần OAuth 2.1 và kiểm tra token cấp cho đúng Server.
- Ca 9 chứng minh **Server** không bị lừa khi nhận lệnh thẳng. Chưa thử với mô hình AI thật xem AI có nghe theo câu giả đó không.
- Chưa giới hạn số lần gọi (`RATE_LIMITED` mới có trong thiết kế T01).
