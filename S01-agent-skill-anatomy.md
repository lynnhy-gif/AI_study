# S01 · Agent Skill anatomy: Travel Planning Skill

Thiết kế ở mức mô tả, không có source code.

## 1. Bảng 7 thành phần

| Thành phần | Vai trò | Ví dụ cho Travel Planning Skill | Bắt buộc? |
|---|---|---|---|
| **Name** | Định danh duy nhất của skill. Chỉ dùng chữ thường, số và dấu gạch nối, trùng tên thư mục. | `travel-planning` (thư mục `travel-planning/`) | Bắt buộc |
| **Description** | Cho agent biết skill làm gì và dùng khi nào. Agent dựa vào đây để quyết định có mở skill hay không. | "Lập kế hoạch du lịch: lịch trình theo ngày, địa điểm tham quan, ước tính ngân sách, gợi ý phương tiện. Dùng khi người dùng muốn lên kế hoạch cho một chuyến đi. Không dùng để đặt vé, đặt phòng hoặc thanh toán." | Bắt buộc |
| **Trigger Conditions** | Xác định tình huống nên và không nên kích hoạt skill. | Nên: "Lên lịch Đà Nẵng 3 ngày cho 2 người, 6 triệu". Không nên: "Đặt giúp tôi vé máy bay đi Đà Nẵng". | Cần có, nhưng không phải trường riêng: viết trong Description |
| **Instructions** | Hướng dẫn agent từng bước sau khi skill được mở. Đây là phần thân của SKILL.md. | 1. Hỏi điểm đến, số ngày, số người, ngân sách nếu còn thiếu. 2. Chọn địa điểm. 3. Xếp lịch theo ngày. 4. Gợi ý phương tiện. 5. Tính chi phí. 6. Nếu vượt ngân sách thì điều chỉnh rồi mới trả kết quả. | Cần có trên thực tế: thiếu phần này skill không hướng dẫn được gì |
| **Tools** | Khả năng agent gọi để lấy thông tin hoặc hành động bên ngoài. | Tìm kiếm web để xem giờ mở cửa, giá vé; bản đồ để ước tính quãng đường. | Tùy chọn |
| **Scripts** | Chương trình viết sẵn cho việc cần kết quả chính xác, lặp lại giống nhau. | Script cộng chi phí đi lại, ăn ở, vé tham quan rồi so với ngân sách. | Tùy chọn |
| **Resources** | Tài liệu và mẫu đi kèm, chỉ đọc khi cần. | Mẫu lịch trình theo ngày; bảng chi phí tham khảo theo vùng, có ghi ngày cập nhật. | Tùy chọn |

## 2. Cấu trúc thư mục minh họa

```
travel-planning/
├── SKILL.md        Name, Description (gồm trigger), Instructions
├── scripts/        Script tính ngân sách
├── references/     Resources (để đọc): bảng chi phí tham khảo theo vùng
└── assets/         Resources (để dùng làm mẫu): mẫu lịch trình theo ngày
```

**Resources không phải tên một thư mục.** Đây là tên gọi chung cho tài liệu đi kèm, thường chia vào hai thư mục:

- `references/`: tài liệu agent **đọc** để lấy thông tin.
- `assets/`: file mẫu agent **dùng** để tạo kết quả.

Tools không nằm trong thư mục, vì chúng do môi trường chạy agent cung cấp.

## 3. Phân biệt Instructions, Tools và Scripts

| | Instructions | Tools | Scripts |
|---|---|---|---|
| Trả lời câu hỏi | Làm **như thế nào**, theo thứ tự nào? | Agent **có thể gọi** gì? | Phần nào phải **chạy cố định**? |
| Bản chất | Văn bản hướng dẫn | Khả năng do môi trường cung cấp | File chương trình đi kèm skill |
| Độ linh hoạt | Agent diễn giải theo ngữ cảnh | Agent chọn lúc gọi và tham số | Cùng đầu vào, cùng logic xử lý |
| Ví dụ | "Tính chi phí trước khi trả lịch trình" | Tìm giá vé tham quan trên web | Cộng các khoản và so với ngân sách |

**Scripts và Resources cũng dễ nhầm** vì đều là file đi kèm skill: Scripts được **chạy**, còn Resources được **đọc hoặc dùng làm mẫu**.

Ba phần phối hợp trong một bước: **Instructions** yêu cầu kiểm tra ngân sách, **Tool** lấy giá vé, **Script** cộng tổng.

## 4. Vì sao Skill cần Description và Trigger Conditions?

- **Agent chọn skill trước khi đọc nội dung.** Ban đầu agent chỉ thấy Name và Description. Instructions chỉ được nạp sau khi skill được chọn.
- **Thiếu hoặc mơ hồ thì có hai kiểu lỗi:**
  - Không kích hoạt khi cần: người dùng nhờ lên lịch trình nhưng skill bị bỏ qua.
  - Kích hoạt nhầm: người dùng chỉ hỏi thời tiết nhưng skill lại lập cả lịch trình.
- **Trigger phải nằm trong Description.** Nếu chỉ ghi trong phần thân, agent sẽ không thấy nó vào lúc cần quyết định.

## 5. Tóm tắt

Name và Description giúp skill **được tìm thấy**, Trigger Conditions giúp skill **được dùng đúng lúc**, Instructions giúp agent **làm đúng cách**. Tools, Scripts và Resources được thêm khi công việc cần đến.
