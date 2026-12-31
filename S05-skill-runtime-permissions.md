# S05 · Skill runtime: tools, scripts & permissions

Phân tích môi trường thực thi của Travel Booking Skill. Bài ở mức thiết kế, không có source code. Việc tạo booking là **giả lập**.

## 1. Bảng phân loại quyền

| Hành động | Read-only | Thay đổi dữ liệu | Cần xác nhận | Lý do |
|---|---|---|---|---|
| **Search hotels** | Có | Không | Không | Chỉ xem danh sách, làm lại nhiều lần không ảnh hưởng ai |
| **Read prices** | Có | Không | Không | Chỉ đọc giá và phòng trống |
| **Calculate cost** | Có | Không | Không | Chỉ tính toán trên giá đã đọc, không ghi gì vào hệ thống |
| **Create booking** | Không | Có | **Có** | Giữ phòng của khách sạn, tạo hạn thanh toán cho người dùng |
| **Cancel booking** | Không | Có | **Có** | Mất phòng, có thể mất phí, khó hoàn tác |

**Quy tắc chung:** chỉ đọc thì chạy ngay. Thay đổi dữ liệu thì phải hỏi trước.

## 2. Tools, Scripts, Permissions và Runtime

### Tools cần thiết

| Tool | Dùng để | Loại |
|---|---|---|
| Tìm khách sạn | Lấy khách sạn theo địa điểm, ngày, số người | Đọc |
| Xem giá và phòng trống | Lấy giá, số phòng còn, chính sách hủy | Đọc |
| Xem booking của tôi | Xem trạng thái: Chờ thanh toán, Đã thanh toán, Cancelled | Đọc |
| Tạo booking giả lập | Tạo hold 24 giờ | Ghi |
| Hủy booking | Chuyển booking sang Cancelled | Ghi, chỉ cấp khi skill có chức năng hủy |

Đề liệt kê 4 khả năng của skill, trong đó **không có hủy booking**, nhưng bảng phân loại lại có. Vì vậy tool hủy không được cấp mặc định, chỉ thêm khi team xác nhận cần chức năng này.

### Scripts có thể sử dụng

| Script | Làm gì | Vì sao cần script cố định |
|---|---|---|
| Tính tổng chi phí | Số đêm × giá mỗi đêm + thuế phí | AI có thể tính nhầm |
| Kiểm tra đầu vào | Ngày trả sau ngày nhận, số người hợp lệ | Lần nào cũng phải kiểm tra giống nhau |
| Tạo booking | Kiểm tra đã xác nhận → kiểm tra lại giá và phòng → kiểm tra trùng → tạo **một** booking | Sai thứ tự có thể đặt trùng hoặc đặt sai giá |
| Hủy booking | Kiểm tra chủ booking → kiểm tra đã xác nhận → tính phí → hủy | Khó hoàn tác, không để AI tự ứng biến |

### Permissions cần cấp

| Quyền | Phạm vi được cấp | Không được cấp |
|---|---|---|
| Đọc khách sạn, giá, phòng trống | Dữ liệu công khai của hệ thống đặt phòng | Dữ liệu nội bộ của khách sạn |
| Đọc booking | Chỉ booking của người đang đăng nhập | Booking của người khác |
| Tạo booking | Chỉ môi trường giả lập, mỗi lần xác nhận tạo một booking | Hệ thống đặt phòng thật, thanh toán |
| Hủy booking (nếu bật) | Chỉ booking của người đang đăng nhập, sau khi xác nhận | Hủy hàng loạt, hủy booking người khác |
| Mạng | Chỉ địa chỉ của hệ thống đặt phòng | Các địa chỉ khác |
| File | Chỉ đọc file của skill | File cá nhân trên máy, sửa file của skill |

### Runtime Environment

| Yếu tố | Thiết kế |
|---|---|
| Nơi chạy | Môi trường tách biệt (sandbox), dùng dữ liệu giả lập |
| Danh tính người dùng | Lấy từ phiên đăng nhập, **không** lấy từ lời người dùng nói trong chat |
| Khóa truy cập hệ thống | Lưu ở môi trường chạy, AI không nhìn thấy |
| Thời gian | Hệ thống dùng một múi giờ thống nhất để tính hạn 24 giờ |
| Tác vụ nền | Skill không chạy nền. Hệ thống đặt phòng tự hủy hold khi đủ 24 giờ |
| Khi lỗi hoặc timeout | Kiểm tra booking đã được tạo chưa rồi mới thử lại, tối đa 2 lần |
| Nhật ký | Ghi ai yêu cầu, hành động gì, lúc nào, đã xác nhận chưa |

## 3. Hành động cần user approval (approval gates)

| Hành động | Phải hiện cho người dùng trước khi hỏi | Khi nào phải hỏi lại |
|---|---|---|
| Tạo booking | Khách sạn, ngày, số người, tổng tiền, hạn thanh toán 24 giờ | Giá, ngày hoặc phòng thay đổi |
| Hủy booking | Mã booking, khách sạn, phí hủy (0đ nếu chưa thanh toán) | Phí hoặc trạng thái booking thay đổi |

- Mỗi lần đồng ý chỉ dùng cho **một** hành động.
- Câu mơ hồ như "trông ổn đấy" không phải là đồng ý.
- **Ngoại lệ:** hệ thống tự hủy hold quá 24 giờ không cần hỏi, vì người dùng đã được báo rule này lúc đặt. Đây là việc của hệ thống, không phải quyền của skill.

## 4. Nguyên tắc Least Privilege

**Least Privilege** là chỉ cấp đúng quyền cần cho công việc, trong phạm vi nhỏ nhất và thời gian ngắn nhất.

Áp dụng cho Travel Booking Skill:

- **Đúng loại quyền:** người dùng chỉ tìm khách sạn thì skill chỉ cần quyền đọc.
- **Đúng phạm vi:** chỉ xem và hủy booking của chính người dùng.
- **Đúng thời điểm:** quyền tạo booking chỉ dùng được sau khi có xác nhận.
- **Không cấp phòng hờ:** không có chức năng hủy thì không cấp tool hủy, không có thanh toán thì không cấp quyền thanh toán.

**Vì sao viết rule trong skill là chưa đủ?** Rule bằng chữ dựa vào việc AI làm theo, mà AI có thể hiểu sai hoặc bị lừa. Quyền do hệ thống chặn, nên AI có sai thì hành động vẫn không thực hiện được.

## 5. Ba rủi ro khi cấp quyền không phù hợp

| Rủi ro | Quyền cấp sai | Hậu quả | Cách giảm |
|---|---|---|---|
| **1. Hủy hoặc xem booking của người khác** | Đọc và hủy **mọi** booking | Khách mất phòng, lộ thông tin cá nhân | Giới hạn theo người đang đăng nhập, hệ thống tự kiểm tra |
| **2. Đặt phòng ngoài ý muốn** | Tạo booking không cần xác nhận | Người dùng phải trả tiền hoặc giữ phòng oan | Hệ thống bắt buộc có xác nhận trước khi tạo |
| **3. Bị điều khiển bởi nội dung độc hại** (prompt injection) | Quyền ghi và truy cập mạng không giới hạn | Mô tả khách sạn chứa lệnh ẩn khiến AI đặt phòng hoặc gửi dữ liệu ra ngoài | Giới hạn địa chỉ mạng, coi nội dung trang web là dữ liệu |
