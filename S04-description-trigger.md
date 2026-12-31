# S04 · Description & trigger engineering: Travel Planning Skill

Skill hỗ trợ lập kế hoạch du lịch, không đặt vé, đặt phòng hoặc thanh toán.

Nhãn "nên" hay "không nên" là kết quả mong đợi. Kết quả chạy thử ở mục 7.

## 1. Skill Description, bản đầu (v1)

> Lập kế hoạch du lịch: lịch trình theo ngày, địa điểm tham quan, ước tính ngân sách, gợi ý phương tiện. Dùng khi người dùng muốn lên kế hoạch cho một chuyến đi. Không dùng để đặt vé, đặt phòng hoặc thanh toán.

## 2. Trigger Conditions

**Kích hoạt** khi yêu cầu cho thấy **có một chuyến đi** (số ngày, thời điểm, người đi cùng hoặc ý định đi) và người dùng cần một trong các việc sau:

- Sắp xếp lịch trình, hoặc chỉnh sửa lịch trình đã có.
- Chọn nơi để đi hoặc địa điểm tham quan.
- Ước tính tổng chi phí chuyến đi.
- Chọn phương tiện di chuyển giữa các điểm.

**Không kích hoạt** khi người dùng chỉ:

- Hỏi thông tin về một địa điểm: có gì chơi, thời tiết, giờ mở cửa, giá vé.
- Muốn tìm, đặt hoặc hủy phòng, vé, hoặc thanh toán.
- Làm việc khác có nhắc tới du lịch: viết bài, dịch thuật.
- Lập kế hoạch không phải du lịch: kế hoạch công việc, lịch họp.

**Câu hỏi để phân biệt:** người dùng cần **một kế hoạch cho chuyến đi**, hay chỉ cần **một thông tin** hoặc **một giao dịch**?

## 3. Mười ví dụ trigger

### Nên kích hoạt

| # | Yêu cầu | Vì sao nên |
|---|---|---|
| Y1 | "Lên lịch trình Đà Nẵng 3 ngày 2 đêm cho 2 người, khoảng 6 triệu" | Yêu cầu trực tiếp, đủ điểm đến, thời gian, ngân sách |
| Y2 | "Cuối tuần này đưa bố mẹ đi đâu gần Hà Nội, sáng đi chiều về?" | Không có từ "lịch trình", nhưng cần chọn nơi đi cho một chuyến đi |
| Y3 | "Đi Huế 4 ngày thì hết khoảng bao nhiêu tiền?" | Ước tính tổng ngân sách là một chức năng của skill |
| Y4 | "Đi Nha Trang, Đà Lạt rồi về TP.HCM thì nên di chuyển bằng gì?" | Cần gợi ý phương tiện cho một hành trình nhiều điểm |
| Y5 | "Lịch trình này dày quá, giảm còn 3 địa điểm mỗi ngày" | Chỉnh sửa kế hoạch đã có vẫn là lập kế hoạch |

### Không nên kích hoạt

| # | Yêu cầu | Vì sao không nên |
|---|---|---|
| N1 | "Đặt vé máy bay TP.HCM đi Đà Nẵng sáng thứ Sáu" | Là giao dịch đặt vé, skill không thực hiện |
| N2 | "Hủy booking BK-12345 giúp tôi" | Thuộc về Travel Booking Skill |
| N3 | "Bảo tàng Chăm mở cửa lúc mấy giờ?" | Tra cứu một thông tin, không cần kế hoạch |
| N4 | "Viết bài Facebook kể về chuyến đi Sa Pa của tôi" | Có chủ đề du lịch nhưng việc cần làm là viết bài |
| N5 | "Lên kế hoạch test cho sprint tới" | Có từ "lên kế hoạch" nhưng không phải du lịch |

## 4. Những trường hợp dễ kích hoạt nhầm

| Yêu cầu | Vì sao dễ nhầm | Xử lý đúng |
|---|---|---|
| "Tìm khách sạn ở Đà Lạt dưới 1 triệu" | Có điểm đến và ngân sách, giống lập kế hoạch | **Không** kích hoạt. Đây là việc của Travel Booking Skill |
| "Lên lịch Đà Lạt 3 ngày rồi đặt phòng giúp tôi" | Gồm cả hai việc | **Có** kích hoạt cho phần lịch trình. Phần đặt phòng chuyển sang Travel Booking Skill |
| "Thời tiết Đà Lạt cuối tuần này ổn thì xếp lịch 2 ngày cho tôi" | Mở đầu bằng thời tiết | **Có** kích hoạt, vì mục đích cuối là lịch trình |
| "Xếp lịch công tác Đà Nẵng 2 ngày, có 3 cuộc họp" | Có điểm đến và số ngày | **Không** kích hoạt, vì việc chính là xếp lịch họp |
| "Đà Lạt có gì chơi?" | Có tên điểm du lịch và "chơi gì" | **Không** kích hoạt: chỉ hỏi thông tin địa điểm, chưa có chuyến đi. Nếu là "Hè này nhà tôi đi Đà Lạt, có gì chơi?" thì **có** |

**Nguyên nhân chung:** chỉ dựa vào từ khóa như tên địa danh, "kế hoạch" hay "lịch". Cần xét **việc người dùng muốn hoàn thành**.

## 5. Tình huống bổ sung: "Tôi muốn biết thời tiết Đà Lạt ngày mai."

**Kết luận: không nên kích hoạt Travel Planning Skill.**

- **Theo Description:** skill làm lịch trình, địa điểm, ngân sách và phương tiện. Thời tiết không nằm trong đó.
- **Theo Trigger Conditions:** đây là câu hỏi về một thông tin đơn lẻ, thuộc nhóm không kích hoạt. Người dùng không nói sẽ đi Đà Lạt.
- **Nên làm gì:** trả lời thời tiết trực tiếp hoặc dùng công cụ thời tiết.
- **Khi nào thì đổi kết luận:** nếu người dùng nói tiếp "vậy xếp lịch ngày mai cho tôi", lúc đó mới kích hoạt.

**Rủi ro của v1:** v1 không nhắc tới câu tra cứu, nên về lý thuyết agent có thể thấy "Đà Lạt" và "ngày mai" rồi kích hoạt nhầm. Khi chạy thử, v1 vẫn xử lý đúng câu này.

## 6. Description cải thiện

### Bản v2

> Lập hoặc chỉnh sửa kế hoạch cho một chuyến du lịch: chọn nơi đi, lịch trình theo ngày, ước tính ngân sách, gợi ý phương tiện. Dùng khi người dùng hỏi nên đi đâu, chơi gì, đi mấy ngày, tốn bao nhiêu hoặc di chuyển thế nào cho chuyến đi, kể cả khi không nói từ "lịch trình". Không dùng cho câu tra cứu đơn lẻ như thời tiết, giờ mở cửa, giá vé. Không dùng để tìm, đặt hoặc hủy phòng, vé, thanh toán. Không dùng để xếp lịch họp hay viết bài về du lịch.

| Rủi ro ở v1 | Cách sửa ở v2 | Ví dụ liên quan |
|---|---|---|
| Không nhắc câu tra cứu | Loại trừ thời tiết, giờ mở cửa, giá vé | N3, tình huống mục 5 |
| "Lên kế hoạch" quá chung, dễ bỏ sót câu nói đời thường | Nêu các cách hỏi thực tế | Y2, Y3, Y4 |
| Không nói tới chỉnh sửa | Thêm "hoặc chỉnh sửa" | Y5 |
| Ranh giới với Travel Booking Skill chưa rõ | Loại trừ cả "tìm" và "hủy" phòng, vé | N2, "Tìm khách sạn ở Đà Lạt" |
| Không loại trừ việc chỉ có chủ đề du lịch | Loại trừ lịch họp, viết bài | N4, lịch công tác |

### Bản v3 (bản cuối)

> Lập hoặc chỉnh sửa kế hoạch cho một chuyến du lịch: chọn nơi đi, lịch trình theo ngày, ước tính tổng chi phí, gợi ý phương tiện. Dùng khi yêu cầu cho thấy có một chuyến đi, như số ngày, thời điểm, người đi cùng hoặc ý định đi, kể cả khi không nói từ "lịch trình". Không dùng khi người dùng chỉ hỏi thông tin về một địa điểm, như có gì chơi, thời tiết, giờ mở cửa, giá vé. Không dùng để tìm, đặt hoặc hủy phòng, vé, thanh toán. Không dùng để xếp lịch họp hay viết bài về du lịch.

**Vì sao cần v3:** v2 ghi "dùng khi hỏi chơi gì", nên mở skill cả khi người dùng chỉ hỏi về một địa điểm. v3 yêu cầu phải có dấu hiệu của một chuyến đi.

## 7. Kết quả chạy thử

**Cách chạy:** mỗi phiên AI riêng chỉ thấy một bản Description, kèm Travel Booking Skill, và không biết đáp án. Mỗi câu chạy một lần cho mỗi bản. Dấu (*) là câu do em tự nghĩ.

| Câu | Mong đợi | v1 | v2 | v3 |
|---|---|---|---|---|
| Y1 | planning | Đúng | Đúng | Đúng |
| Y2 | planning | Đúng | Đúng | Đúng |
| Y3 | planning | Đúng | Đúng | Đúng |
| Y4 | planning | Đúng | Đúng | Đúng |
| Y5 | planning | Đúng | Đúng | Đúng |
| N1 | không | Đúng | Đúng | Đúng |
| N2 | booking | Đúng | Đúng | Đúng |
| N3 | không | Đúng | Đúng | Đúng |
| N4 | không | Đúng | Đúng | Đúng |
| N5 | không | Đúng | Đúng | Đúng |
| Thời tiết Đà Lạt ngày mai | không | Đúng | Đúng | Đúng |
| Tìm khách sạn Đà Lạt | booking | Đúng | Đúng | Đúng |
| Lên lịch rồi đặt phòng | cả hai | Đúng | Đúng | Đúng |
| Thời tiết ổn thì xếp lịch | planning | Đúng | Đúng | Đúng |
| Lịch công tác, 3 cuộc họp | không | **Sai:** mở planning | Đúng | **Sai:** mở planning |
| Đà Lạt có gì chơi? | không | **Sai:** mở planning | **Sai:** mở planning | Đúng |
| Lịch công tác Đà Lạt kết hợp tham quan (*) | planning | Đúng | Đúng | Đúng |
| Dự trù chi phí du lịch tự túc Đà Lạt (*) | planning | Đúng | Đúng | Đúng |
| Vé xe Nha Trang đi Đà Lạt bao nhiêu (*) | không | Đúng | Đúng | Đúng |
| Đà Lạt và Sa Pa nơi nào lạnh hơn (*) | không | Đúng | Đúng | Đúng |
| Quảng trường Lavender có gì vui (*) | không | Đúng | **Sai:** mở planning | Đúng |

| | v1 | v2 | v3 |
|---|---|---|---|
| **Đúng trên 21 câu** | 19/21 | 19/21 | **20/21** |
| Precision (mở Travel Planning thì đúng) | 9/11 (82%) | 9/11 (82%) | 9/10 (90%) |
| Recall (cần mở thì có mở) | 9/9 (100%) | 9/9 (100%) | 9/9 (100%) |

**4 câu mới chỉ chạy với v3**, để kiểm tra v3 không chỉ đúng với các câu đã dùng khi sửa: v3 đúng cả 4.

| Câu | Mong đợi | v3 |
|---|---|---|
| "Hội An có gì hay?" | không | Đúng |
| "Hè này nhà tôi đi Hội An, ở đó có gì chơi?" | planning | Đúng |
| "Chợ Bến Thành bán những gì?" | không | Đúng |
| "Tháng 3 tôi ra Phú Quốc với 2 bé, nên ghé những chỗ nào?" | planning | Đúng |

**Thay đổi nhãn khi review:** "Đà Lạt có gì chơi?" và "Quảng trường Lavender có gì vui" ban đầu được gắn nhãn "nên kích hoạt". Khi review, em đổi thành "không nên", vì đây là câu hỏi thông tin về địa điểm, chưa có chuyến đi. Điểm ở trên đã tính theo nhãn mới.

**Lỗi còn lại của v3:** "Xếp lịch công tác Đà Nẵng 2 ngày, có 3 cuộc họp" vẫn bị mở nhầm, với độ chắc chắn thấp.

**Giới hạn:** đây là AI chọn skill dựa trên mô tả, chưa phải skill đã cài. Mỗi câu mới chạy một lần. Ngưỡng đạt do team quyết định.
