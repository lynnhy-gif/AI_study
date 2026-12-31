# T02 · MCP Architecture

MCP server đặt phòng chạy được, dùng dữ liệu giả lập. Code: [travel-mcp](travel-mcp).

## Prompt đã dùng

> Tiếp tục AI Travel Booking Assistant với 5 Tool Schemas đã thiết kế ở T01.
> Hãy dựng một MCP server đơn giản và một client gọi được server đó.
> Yêu cầu: dùng dữ liệu giả lập, không kết nối database của team. Server có đủ tools, resources và prompts. Đặt phòng phải có người dùng xác nhận.
> Giải thích vai trò Host, Client, Server. Phân biệt tools, resources, prompts. Khi nào dùng stdio, khi nào dùng Streamable HTTP.
> Chạy thử thật và đưa kết quả.

# AI response (đã review và chỉnh sửa)

## 1. Vai trò Host, Client, Server

```
Người dùng
   ↕  gõ y / n để xác nhận
HOST (host.js)      luật allow / ask / deny, hỏi người dùng, ghi trace
   └─ CLIENT        giữ kết nối với một Server
         ↕  JSON-RPC 2.0 qua stdio
SERVER (server.js)  5 tools, 1 resource, 1 prompt, kiểm tra dữ liệu và quyền
         ↕
DỮ LIỆU GIẢ LẬP     hotels.json và kho booking tạm
```

| Thành phần | Làm gì | Trong bài này |
|---|---|---|
| **Host** | Ứng dụng người dùng đang mở. Quyết định lời gọi nào được chạy | `host.js`, `host-t02.js` |
| **Client** | Nằm trong Host, mỗi Client nối với một Server | Đối tượng `Client` của MCP SDK |
| **Server** | Công bố khả năng, kiểm tra rồi thực hiện | `server.js` |

Kết nối gồm 3 bước: **khởi tạo** (hai bên báo mình hỗ trợ gì) → **khám phá** (Client hỏi danh sách tool) → **gọi tool**.

## 2. Tools, resources và prompts

| | Tools | Resources | Prompts |
|---|---|---|---|
| **Là gì** | Hành động có tham số | Tài liệu để đọc | Mẫu câu có chỗ điền |
| **Ai quyết định dùng** | Mô hình AI đề xuất | Ứng dụng (Host) | Người dùng chọn |
| **Có thể thay đổi dữ liệu** | Có | Không | Không |
| **Trong bài này** | `search_hotels`, `create_booking`… | `travel://policy/booking`: quy định giữ phòng 24 giờ | `tim_khach_san`: điểm đến, giá tối đa |

Cách nhớ: cần **làm** thì dùng tool, cần **đọc** thì dùng resource, cần **câu mẫu** thì dùng prompt.

## 3. Khi nào dùng stdio, khi nào dùng Streamable HTTP

| | stdio | Streamable HTTP |
|---|---|---|
| **Server chạy ở đâu** | Cùng máy với Host, do Host bật lên | Máy chủ riêng, có địa chỉ URL |
| **Số người dùng** | Một người trên một máy | Nhiều người, nhiều Client |
| **Đăng nhập** | Token truyền qua biến môi trường | OAuth 2.1, token chỉ dùng cho đúng Server đó |
| **Dùng khi** | Công cụ cá nhân, thử nghiệm, học tập | Dịch vụ dùng chung cho công ty hoặc khách hàng |

**Bài này dùng stdio** vì chạy thử trên một máy. Nếu đưa cho khách hàng dùng thật thì chuyển sang Streamable HTTP.

Lưu ý với stdio: `stdout` dành cho giao thức, nên log phải ghi ra `stderr`. In nhầm một dòng ra `stdout` có thể làm hỏng kết nối.

## 4. Kết quả chạy thử

![Client gọi MCP server](images/T02-ket-qua.png)

| Bước | Kết quả |
|---|---|
| Kết nối | Thấy đủ 5 tools, 1 resource, 1 prompt |
| Tìm Đà Lạt dưới 700.000đ | 3 khách sạn, không có khách sạn 1.500.000đ |
| Kiểm tra phòng | 2 khách sạn còn phòng. `HT-004` hết phòng nên không có offer để chọn |
| Đặt phòng | Server dừng lại hỏi người dùng. Đồng ý thì có booking `pending_payment`, từ chối thì không có booking nào |
| Hai lời đặt cùng tranh phòng cuối (chạy riêng, không có trong ảnh) | Một booking được tạo, lời gọi còn lại nhận `ROOM_SOLD_OUT` |

Trace đầy đủ: [t02-trace.jsonl](travel-mcp/logs/t02-trace.jsonl). Ảnh và trace là lần chạy tự động chọn đồng ý.

## 5. Giới hạn

- **Chưa gắn mô hình AI.** Thứ tự gọi tool được viết sẵn trong `host-t02.js`, nên bài chứng minh Client gọi được Server, chưa đo AI chọn tool đúng bao nhiêu phần trăm.
- Mới chạy bằng stdio, chưa chạy Streamable HTTP.
- Booking giả lập, chưa có thanh toán.
