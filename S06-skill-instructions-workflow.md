# S06 · Skill instructions: workflows & feedback loops

Thiết kế Instructions cho Travel Planning Skill. Bài ở mức thiết kế, không có source code, chưa chạy thử với yêu cầu thật.

## 1. Prompt đã dùng

**Prompt 1** (theo đề):

> Bạn là chuyên gia thiết kế AI Skills. Hãy thiết kế Instructions cho một Travel Planning Skill.
> Quy trình mong muốn: 1. Tiếp nhận yêu cầu du lịch. 2. Kiểm tra thông tin đầu vào. 3. Xác định thông tin còn thiếu. 4. Tìm thông tin phù hợp. 5. Đề xuất lịch trình. 6. Kiểm tra ngân sách. 7. Nhận phản hồi người dùng. 8. Điều chỉnh lịch trình nếu cần.
> Yêu cầu: Có điều kiện chuyển giữa các bước. Có cách xử lý khi thiếu thông tin. Có validation trước khi trả kết quả. Có feedback loop. Có cách xử lý khi một bước thất bại. Không viết source code.

**Prompt 2** (thực hành bổ sung, hỏi tiếp trong cùng phiên):

> Giả sử người dùng phản hồi: "Lịch trình quá nhiều địa điểm, tôi muốn giảm xuống còn 3 địa điểm mỗi ngày." Hãy giải thích Skill sẽ xử lý phản hồi này như thế nào.

## 2. AI response (đã review và chỉnh sửa)

### 2.1. Workflow 8 bước

| Bước | Việc cần làm | Đi tiếp khi | Nếu không đạt |
|---|---|---|---|
| **1. Tiếp nhận** | Ghi lại điểm đến, thời gian, số người, ngân sách, sở thích | Yêu cầu là lập hoặc sửa kế hoạch du lịch | Ngoài phạm vi: nói rõ. Muốn sửa nhưng chưa có lịch trình: yêu cầu gửi lịch trình |
| **2. Kiểm tra đầu vào** | Ngày về không trước ngày đi, ngày đi không ở quá khứ, số người từ 1, ngân sách lớn hơn 0 | Không có thông tin sai hoặc mâu thuẫn | Nêu chỗ sai và hỏi lại, không tự sửa |
| **3. Tìm thông tin thiếu** | So với danh sách thông tin cần có (mục 2.2) | Đủ thông tin bắt buộc | Hỏi tối đa 3 câu mỗi lượt, tối đa 2 lượt |
| **4. Tìm thông tin** | Địa điểm, giờ mở cửa, di chuyển, chi phí | Đủ địa điểm cho số ngày, mỗi nhóm chi phí có giá hoặc ước tính | Xử lý theo mục 2.5 |
| **5. Đề xuất lịch trình** | Chia theo ngày và buổi, gom điểm gần nhau, có giờ nghỉ | Ngày nào cũng có kế hoạch, đủ yêu cầu bắt buộc | Thiếu dữ liệu: về Bước 4. Yêu cầu mâu thuẫn: hỏi ưu tiên |
| **6. Kiểm tra ngân sách** | Cộng chi phí, thêm 10% dự phòng | Trong ngân sách, hoặc người dùng không đặt ngân sách | Vượt đến 10%: tự tối ưu **một lần** và nói đã đổi gì. Vượt hơn: đưa 2–3 lựa chọn, chờ người dùng chọn |
| **Validation** | Kiểm tra 7 điều kiện (mục 2.3) | Đạt tất cả | Về bước liên quan, tối đa 2 lần sửa |
| **7. Nhận phản hồi** | Gửi lịch trình, hỏi muốn giữ hay đổi gì | Đồng ý: kết thúc. Muốn đổi: sang Bước 8 | Mơ hồ: hỏi một câu kèm lựa chọn |
| **8. Điều chỉnh** | Quay về đúng bước bị ảnh hưởng (mục 2.4) | Sửa xong: qua lại Bước 6 và Validation | Không sửa được: giữ bản hợp lệ gần nhất và nói lý do |

### 2.2. Xử lý khi thiếu thông tin

| Nhóm | Thông tin | Khi thiếu |
|---|---|---|
| **Bắt buộc** | Điểm đến, số ngày, số người | Phải hỏi. Sau 2 lượt vẫn thiếu thì dừng, chỉ đưa gợi ý chung |
| **Quan trọng** | Ngày đi, nơi xuất phát, ngân sách | Hỏi một lần. Không có thì dùng ước tính và ghi rõ là giả định |
| **Tùy chọn** | Sở thích, nhịp độ, loại chỗ ở | Không hỏi bắt buộc, dùng mức trung bình |

### 2.3. Điều kiện validation

| # | Phải đạt trước khi trả kết quả | Không đạt thì |
|---|---|---|
| 1 | Đúng điểm đến, số ngày, số người | Về Bước 5 |
| 2 | Đủ yêu cầu bắt buộc, gồm cả yêu cầu từ phản hồi trước | Về Bước 5 |
| 3 | Không trùng giờ, đủ thời gian di chuyển | Về Bước 5 |
| 4 | Địa điểm mở cửa, hoặc ghi "cần kiểm tra lại" | Về Bước 4 |
| 5 | Các khoản cộng đúng bằng tổng, so đúng với ngân sách | Về Bước 6 |
| 6 | Giả định và ước tính được ghi rõ | Sửa cách trình bày |
| 7 | Không có câu nào khiến người dùng tưởng đã đặt chỗ | Sửa cách trình bày |

Sau 2 lần sửa vẫn không đạt: gửi dưới tên "bản nháp" và nêu mục chưa đạt. Riêng mục 1, 2 và 7 bắt buộc phải đạt, nếu không thì dừng và hỏi người dùng.

### 2.4. Feedback loop

**Bước 7 → Bước 8 → bước bị ảnh hưởng → Bước 6 → Validation → Bước 7**

| Người dùng muốn đổi | Quay về |
|---|---|
| Điểm đến, ngày, số người | Bước 2 |
| Sở thích, cần địa điểm mới | Bước 4 |
| Thứ tự, nhịp độ, bớt địa điểm | Bước 5 |
| Ngân sách | Bước 6 |

Quy tắc của vòng lặp:

- Yêu cầu vừa nhận trở thành yêu cầu bắt buộc cho các vòng sau.
- Phần người dùng không nhắc tới thì giữ nguyên.
- Khi phải bớt địa điểm: giữ nơi người dùng yêu cầu đích danh, bỏ nơi xa tuyến hoặc ít hợp sở thích, và liệt kê nơi đã bỏ.
- **Tối đa 3 vòng.** Sau đó dừng tự điều chỉnh, tóm tắt phần đã thống nhất và hỏi người dùng điều quan trọng nhất còn vướng.

### 2.5. Error-handling scenario

**Tình huống:** ở Bước 4, công cụ tìm kiếm bị lỗi khi tra giờ mở cửa và giá vé.

1. Thử lại **một lần**.
2. Vẫn lỗi: dùng kiến thức sẵn có để lập lịch trình, ghi "chưa xác minh" ở giờ mở cửa và giá.
3. Khoản nào không ước tính được thì ghi "chưa rõ", **không tính là 0đ**, và nói tổng chi phí chưa đầy đủ.
4. Ở cuối, liệt kê những điều người dùng cần tự kiểm tra trước khi đi.

### 2.6. Kết quả điều chỉnh theo phản hồi

**Phản hồi:** "Lịch trình quá nhiều địa điểm, tôi muốn giảm xuống còn 3 địa điểm mỗi ngày."

| Bước | Skill xử lý |
|---|---|
| 7 | Yêu cầu đã rõ, không cần hỏi lại |
| 8 | Là thay đổi nhịp độ, quay về Bước 5 |
| 5 | Ngày có trên 3 địa điểm thì bớt, ngày có 3 trở xuống thì giữ nguyên |
| 6 | Tính lại chi phí và dự phòng |
| Validation | Kiểm tra không ngày nào quá 3 địa điểm, giờ và tổng tiền đúng |
| 7 | Nói đã bỏ gì, vì sao, chi phí đổi bao nhiêu, rồi hỏi lại |

**Ví dụ lịch trình Đà Lạt 3 ngày** (số liệu minh họa):

| Ngày | Trước | Sau | Thay đổi |
|---|---|---|---|
| 1 | Ga Đà Lạt, chùa Linh Phước, hồ Xuân Hương | Không đổi | Đã có 3 địa điểm |
| 2 | Thiền viện Trúc Lâm, hồ Tuyền Lâm, thác Datanla, Langbiang, vườn dâu | Thiền viện Trúc Lâm, hồ Tuyền Lâm, thác Datanla | Bỏ Langbiang và vườn dâu vì xa tuyến |
| 3 | Vườn hoa thành phố, chợ Đà Lạt | Không đổi | Có 2 địa điểm, không thêm |

| Chi phí ngày 2 | Trước | Sau |
|---|---|---|
| Tham quan và di chuyển | 1.000.000đ | 700.000đ |
| Dự phòng 10% | 100.000đ | 70.000đ |
| **Tổng** | **1.100.000đ** | **770.000đ** (giảm 330.000đ) |

**Skill trả lời:** "Mình đã giảm còn tối đa 3 địa điểm mỗi ngày. Ngày 2 bỏ Langbiang và vườn dâu vì xa tuyến, chi phí giảm khoảng 330.000đ. Ngày 1 và ngày 3 giữ nguyên. Mình không tính bữa ăn và khách sạn là địa điểm. Bạn có muốn giữ lại nơi nào vừa bỏ không?"
