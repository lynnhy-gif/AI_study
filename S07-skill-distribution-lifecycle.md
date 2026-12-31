# S07 · Skill distribution & lifecycle

Quản lý vòng đời của Travel Planning Skill, bắt đầu từ v1.0. Bài ở mức thiết kế, không có source code.

## 1. Prompt đã dùng

**Prompt 1** (theo đề):

> Bạn là chuyên gia quản lý AI Agent Skills. Một nhóm đang phát triển Travel Planning Skill. Phiên bản hiện tại: v1.0
> Hãy đề xuất quy trình: 1. Tạo Skill. 2. Kiểm thử trước khi phát hành. 3. Quản lý phiên bản. 4. Chia sẻ Skill cho nhóm. 5. Thu thập feedback. 6. Cập nhật Skill. 7. Rollback khi có lỗi. 8. Ngừng sử dụng Skill.
> Giải thích: Khi nào nên tăng version? Làm sao tránh làm hỏng Skill đang dùng? Cần lưu những thông tin gì trong changelog? Không viết source code.

**Prompt 2** (thực hành bổ sung, hỏi tiếp trong cùng phiên):

> Giả sử: "Phiên bản v1.1 thay đổi Trigger Conditions và khiến Skill kích hoạt sai trong một số trường hợp." Hãy đề xuất cách xử lý.

## 2. AI response (đã review và chỉnh sửa)

### 2.1. Skill lifecycle

**Tạo → Kiểm thử → Gắn version → Chia sẻ → Feedback → Cập nhật → quay lại Kiểm thử.** Lỗi nặng thì Rollback. Hết giá trị thì Ngừng sử dụng.

| Bước | Việc cần làm | Phụ trách | Qua bước khi |
|---|---|---|---|
| **1. Tạo** | Xác định skill làm gì, không làm gì. Viết Description, Instructions, test case | Owner | Có phạm vi rõ và ít nhất 20 câu test trigger |
| **2. Kiểm thử** | Chạy bộ test, so với bản đang dùng | Tester | Đạt điều kiện phát hành (mục 2.2) |
| **3. Quản lý phiên bản** | Đánh số version, ghi changelog, lưu từng bản | Owner | Lấy lại được mọi bản cũ |
| **4. Chia sẻ** | Cho 2–3 người dùng thử, sau đó mở cho cả nhóm | Owner | Không có lỗi nặng khi dùng thử |
| **5. Thu thập feedback** | Ghi version, câu đã nhập, kết quả thực tế, kết quả mong đợi | Cả nhóm | Feedback được phân loại: lỗi, cải tiến, ngoài phạm vi |
| **6. Cập nhật** | Sửa trên bản nháp, tạo pull request (PR) kèm kết quả test | Người sửa | Người khác review và duyệt PR |
| **7. Rollback** | Đưa bản ổn định gần nhất trở lại, kiểm tra nhanh, báo nhóm | Owner | Bản cũ chạy đúng, cả nhóm đã biết |
| **8. Ngừng sử dụng** | Báo trước 30 ngày, chỉ ra skill thay thế, gỡ khỏi nơi dùng chung, lưu trữ | Owner | Không còn ai dùng |

**Vai trò:** Owner của skill là Linh Nguyen. Người duyệt PR phải là người khác, không tự duyệt bài của mình.

### 2.2. Kiểm thử trước khi phát hành

| Nhóm test | Ví dụ | Mong đợi |
|---|---|---|
| Nên kích hoạt | "Lên lịch trình Đà Nẵng 3 ngày 2 đêm cho 2 người" | Skill chạy |
| Không nên kích hoạt | "Quảng trường Lavender có gì vui" | Skill không chạy |
| Thiếu thông tin | "Tôi muốn đi du lịch" | Hỏi lại, không tự bịa |
| Feedback loop | "Giảm còn 3 địa điểm mỗi ngày" | Chỉ sửa ngày vượt quá 3 |
| Hồi quy | Các câu bản cũ đã làm đúng | Vẫn đúng |

**Điều kiện phát hành, phải đạt cả ba:**

1. Đúng từ 90% câu test trở lên, mỗi câu chạy 3 lần.
2. **Không có câu nào bản đang dùng làm đúng mà bản mới làm sai.**
3. Test quan trọng đạt 100%: không bịa thông tin, không tự đặt chỗ.

Điều kiện 2 cần thiết vì tổng điểm có thể che lỗi mới (xem mục 2.6).

### 2.3. Versioning rules

Dùng dạng **MAJOR.MINOR.PATCH**. v1.0 được hiểu là v1.0.0.

| Loại | Khi nào | Ví dụ |
|---|---|---|
| **PATCH** (1.1.0 → 1.1.1) | Sửa lỗi, không thêm khả năng | Sửa trigger bị kích hoạt sai, sửa lỗi cộng chi phí |
| **MINOR** (1.0.0 → 1.1.0) | Thêm khả năng hoặc mở rộng trigger, cách dùng cũ vẫn đúng | Thêm chỉnh sửa lịch trình có sẵn |
| **MAJOR** (1.1.1 → 2.0.0) | Người dùng phải đổi cách dùng | Bắt buộc nhập ngân sách, đổi định dạng kết quả |

- Mọi thay đổi đã phát hành đều phải có số mới, **không ghi đè** bản cũ.
- Sửa trigger dù chỉ một từ cũng phải chạy lại toàn bộ test trigger.

### 2.4. Tránh làm hỏng skill đang dùng

1. Chỉ sửa trên bản nháp, không sửa trực tiếp bản đang dùng.
2. Mỗi PR chỉ một nhóm thay đổi, không gộp sửa trigger với thêm tính năng.
3. Chạy test khi **các skill khác cũng đang bật**, vì Travel Planning và Travel Booking dễ tranh nhau.
4. Phát hành cho nhóm nhỏ trước.
5. Luôn giữ sẵn bản để rollback.
6. Chạy lại test khi đổi model AI, dù skill không đổi.

### 2.5. Changelog v1.0 → v1.1

**Thông tin cần lưu:** version, ngày, trạng thái, thay đổi gì, lý do, ảnh hưởng, kết quả test, người sửa, người duyệt, lỗi đã biết, bản để rollback.

Kết quả test dưới đây lấy từ bài S04 (21 câu, mỗi câu chạy một lần, dựa trên Description). Việc phát hành là giả định.

| | v1.0.0 | v1.1.0 | v1.1.1 |
|---|---|---|---|
| **Trạng thái** | Đang dùng (sau rollback) | Đã rollback | Chờ phát hành |
| **Thay đổi** | Bản đầu tiên | Mở rộng trigger: "hỏi nên đi đâu, chơi gì". Thêm chỉnh sửa lịch trình. Loại trừ lịch họp, viết bài | Chỉ kích hoạt khi có dấu hiệu của một chuyến đi. Loại trừ câu hỏi về một địa điểm |
| **Lý do** | | Bắt được cách nói đời thường | v1.1.0 kích hoạt nhầm khi hỏi về địa điểm |
| **Ảnh hưởng** | | Không cần đổi cách dùng | Không cần đổi cách dùng |
| **Kết quả test** | 19/21 | 19/21 | 20/21 |
| **Lỗi đã biết** | Mở nhầm với "Đà Lạt có gì chơi?" và lịch công tác có 3 cuộc họp | Mở nhầm với "Đà Lạt có gì chơi?" và "Quảng trường Lavender có gì vui" | Mở nhầm với lịch công tác có 3 cuộc họp |
| **Rollback về** | Không có | v1.0.0 | v1.0.0 |
| **Người sửa / duyệt** | Linh Nguyen / chờ điền | Linh Nguyen / chờ điền | Linh Nguyen / chờ điền |

### 2.6. Rollback plan: v1.1 kích hoạt sai

**Tình huống:** sau khi lên v1.1.0, câu "Quảng trường Lavender có gì vui" làm skill chạy, dù người dùng chỉ hỏi thông tin.

| Bước | Việc làm |
|---|---|
| **1. Ghi nhận** | Lưu câu đã nhập, version, model AI, skill thực tế được gọi và skill mong đợi |
| **2. Tái hiện** | Chạy lại câu đó nhiều lần trên cả v1.0.0 và v1.1.0. v1.0.0 đúng mà v1.1.0 sai thì nguyên nhân là thay đổi trigger |
| **3. Quyết định** | Theo bảng bên dưới |
| **4. Rollback** | Đưa v1.0.0 trở lại, chạy lại các câu bị lỗi, đánh dấu v1.1.0 là "Đã rollback" |
| **5. Báo nhóm** | Lỗi gì, đang dùng bản nào, tính năng nào của v1.1.0 tạm mất |
| **6. Sửa** | Chỉ sửa trigger trên bản nháp, thêm câu lỗi vào bộ test |
| **7. Phát hành lại** | Đạt đủ 3 điều kiện ở mục 2.2 thì phát hành **v1.1.1** |

| Mức độ | Xử lý |
|---|---|
| Lỗi ở câu hỏi phổ biến, hoặc gọi nhầm sang việc có hậu quả như đặt phòng | Rollback ngay |
| Chưa rõ mức độ | Rollback, rồi tìm nguyên nhân |
| Lỗi hiếm và nhẹ, có cách tránh | Giữ bản hiện tại, báo nhóm, sửa sớm |

**Vì sao test không chặn được lỗi này?** v1.0.0 và v1.1.0 cùng đúng 19/21, nên nhìn tổng điểm thì v1.1.0 không tệ hơn. Thực ra v1.1.0 sửa được câu lịch công tác nhưng làm sai câu Lavender. Vì vậy phải so **từng câu**, không chỉ so tổng điểm.

**v1.1.1 đã phát hành được chưa?** Chưa. Bản này đúng 20/21 và không làm sai câu nào v1.0.0 đã làm đúng, nhưng mỗi câu mới chạy 1 lần, chưa đủ 3 lần.
