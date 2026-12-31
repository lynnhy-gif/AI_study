# travel-mcp

MCP server đặt phòng **giả lập** cho bài T02 và T03. Dữ liệu nằm trong `hotels.json`, không kết nối database nào.

## Chạy trên Windows

Cần Node.js 20 trở lên. Bấm đúp vào file, lần đầu cần có mạng để tải thư viện:

| File | Kết quả |
|---|---|
| `chay-T02.bat` | Client kết nối Server, tìm phòng, hỏi xác nhận (gõ `y` hoặc `n`), rồi đặt phòng |
| `chay-T03.bat` | 13 ca kiểm tra quyền |

Máy khác Windows: `npm install`, rồi `npm run t02` hoặc `npm run t03`.

## Các file

| File | Vai trò |
|---|---|
| `server.js` | MCP Server: 5 tool, 1 resource, 1 prompt, kiểm tra quyền |
| `host.js` | Host và Client: luật allow / ask / deny, hỏi người dùng, ghi trace |
| `host-t02.js`, `host-t03.js` | Kịch bản chạy của từng bài |
| `tools.json` | 5 Tool Schemas, lấy nguyên từ bài T01 |
| `permissions.json` | Cấu hình quyền của Server và Host |
| `logs/` | Trace JSON-RPC và nhật ký của lần chạy gần nhất |

Token được tạo ngẫu nhiên mỗi lần chạy, chỉ lưu tạm ngoài repo và xóa khi chạy xong.
