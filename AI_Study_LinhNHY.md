# AI Study – P01: Thiết kế instruction và context

**Người thực hiện:** LinhNHY
**Ngày chạy:** 26/12/2026

## 1. Cách thực hiện

- Mỗi prompt được chạy trong một phiên mới, không thấy nội dung của các phiên khác.
- Cả 3 phiên dùng cùng model Claude Opus 5.6, chạy dưới dạng agent có công cụ tìm kiếm web.
- Prompt viết bằng tiếng Việt. Mỗi phiên chỉ nhận đúng một prompt, và output bên dưới là câu trả lời đầu tiên, giữ nguyên văn.
- Phần bối cảnh ở Session 3 có thêm chi tiết thật so với đề: đi T7 và CN, xuất phát từ Nha Trang, phòng gần chợ Đà Lạt giá 550k/đêm.
- Mỗi prompt chỉ chạy một lần, nên nhận xét là quan sát trên một mẫu, chưa phải kết luận chắc chắn.

## 2. Prompt và output

### Session 1: Prompt cơ bản

**Prompt**

```text
Lên kế hoạch cho một chuyến đi Đà Lạt.
```

**Output**

````markdown
Bạn chưa cho biết ngày đi, số người và nơi xuất phát, nên đây là bản mẫu **3 ngày 2 đêm cho 2 người, đi từ TP.HCM, mức chi trung bình**. Giá và thời gian di chuyển là ước tính của tôi, chưa đối chiếu bảng giá hiện hành.

## Nên đi lúc nào
- **Từ nay đến 3/1/2027:** đang có Festival Hoa. Đêm 31/12 là lễ bế mạc kết hợp đón năm mới, và một số khu trưng bày hoa còn mở tới 3/1 ([Báo Văn Hóa](https://baovanhoa.vn/da-lat-vao-mua-le-hoi-hoa-hon-40-su-kien-them-nhieu-trai-nghiem-moi.html)). Đổi lại sẽ đông và phòng đắt.
- **Giữa tháng 1, ngày thường:** tôi nghiêng về lựa chọn này. Trời khô, vắng hơn, và có cơ hội gặp mai anh đào nở (tùy năm).
- **Nên tránh nếu ngại đông:** Tết Nguyên đán, mùng 1 rơi vào 6/2/2027.

## Di chuyển
- **Máy bay:** khoảng 50 phút, cộng 45 phút từ sân bay về trung tâm. Sân bay Liên Khương đóng để nâng cấp và [đã mở lại từ tháng 8](https://vtcnews.vn/dien-mao-moi-san-bay-lien-khuong-sau-5-thang-nang-cap-ar1035134.html). Theo [VOH](https://voh.com.vn/giao-thong/san-bay-lien-khuong-khai-thac-tro-lai-tu-198-661344.html), kế hoạch khi mở lại có đường bay từ TP.HCM, Hà Nội, Đà Nẵng, Vinh, Cần Thơ và Hải Phòng.
- **Xe giường nằm:** 7-8 tiếng, đi đêm để tiết kiệm một đêm phòng.
- **Đường đèo:** Prenn, Mimosa và D'Ran từng sạt lở. Tôi không tìm được tin cập nhật cho tuần này, nên hãy hỏi nhà xe trước khi đi.
- **Trong thành phố:** thuê xe máy nếu quen chạy đèo. Nếu không, dùng taxi hoặc xe công nghệ.

## Lịch trình

| | Sáng | Chiều | Tối |
|---|---|---|---|
| **Ngày 1: trung tâm** | Đến nơi, gửi đồ, ăn bánh mì xíu mại | Ga Đà Lạt, chùa Linh Phước (Trại Mát), hồ Xuân Hương, Quảng trường Lâm Viên | Lẩu gà lá é, chợ đêm |
| **Ngày 2: thiên nhiên** | Săn mây Cầu Đất (đi từ 4h30), đồi chè | Nghỉ trưa, thác Datanla (máng trượt), hồ Tuyền Lâm, Thiền viện Trúc Lâm | Nướng hoặc lẩu bò, cà phê nhạc acoustic |
| **Ngày 3: nhẹ nhàng** | Langbiang (đi xe jeep), làng hoa Vạn Thành | Dinh Bảo Đại hoặc cà phê, mua quà, ra sân bay | |

- **Săn mây** phụ thuộc thời tiết. Nếu dự báo mưa hoặc gió lớn, cứ ngủ thêm rồi lên đồi chè sau.
- **Đi cùng trẻ nhỏ hoặc người lớn tuổi:** bỏ săn mây và giảm còn hai điểm mỗi ngày.

## Chi phí ước tính mỗi người

| Khoản | Đi xe khách | Đi máy bay |
|---|---|---|
| Vé khứ hồi | 0,6-0,9 triệu | 1,5-3 triệu |
| Phòng 2 đêm (chia đôi) | 0,5-1 triệu | 0,5-1 triệu |
| Ăn uống, cà phê | 0,9-1,3 triệu | 0,9-1,3 triệu |
| Đi lại, vé tham quan | 0,7-1,1 triệu | 0,7-1,1 triệu |
| **Tổng** | **2,7-4,3 triệu** | **3,6-6,4 triệu** |

Dịp lễ, vé và phòng có thể cao hơn nhiều.

## Chuẩn bị
- **Đặt trước:** vé và phòng. Nên ở gần hồ Xuân Hương hoặc chợ nếu không thuê xe. Chọn nơi có đánh giá thật và cẩn thận với fanpage giả đòi chuyển cọc.
- **Mang theo:** áo ấm (đêm có thể khoảng 10-13°C), giày bám tốt, áo mưa mỏng, kem chống nắng, thuốc say xe.

## Để chỉnh cho đúng chuyến của bạn
1. Bạn đi ngày nào, mấy ngày, xuất phát từ đâu?
2. Đi mấy người, có trẻ nhỏ hay người lớn tuổi không?
3. Ngân sách khoảng bao nhiêu, và thích nghỉ dưỡng, chụp ảnh, ăn uống hay trekking?
````

### Session 2: Thêm instruction

**Prompt**

```text
Lên kế hoạch cho một chuyến đi Đà Lạt.

Yêu cầu:
- Trình bày lịch trình dạng bảng, mỗi ngày một dòng, gồm các cột: Ngày, Sáng, Chiều, Tối.
- Liệt kê các giả định của bạn trong một mục riêng.
- Không tự bịa giá. Nếu không chắc về giá, ghi "cần kiểm tra" thay cho con số.
```

**Output**

````markdown
# Kế hoạch Đà Lạt 3 ngày 2 đêm

## Lịch trình

| Ngày | Sáng | Chiều | Tối |
|---|---|---|---|
| **Ngày 1: Trung tâm** | Đến Đà Lạt, gửi hành lý, ăn bánh mì xíu mại hoặc mì Quảng | Ga Đà Lạt, Nhà thờ Con Gà, cà phê ven hồ Xuân Hương | Lẩu gà lá é, dạo chợ đêm |
| **Ngày 2: Phía bắc** | Đi sớm lên Langbiang, sau đó ghé Thung lũng Vàng nếu còn thời gian | Ăn trưa, nghỉ ngắn, thăm Đồi chè Cầu Đất hoặc nghỉ ở quán cà phê ngắm đồi | Đồ nướng, sữa đậu nành nóng, nghe nhạc acoustic |
| **Ngày 3: Phía nam** | Thiền viện Trúc Lâm, hồ Tuyền Lâm, thác Datanla | Ăn trưa, mua đặc sản (mứt, trà, atisô), trả phòng và ra sân bay hoặc bến xe | Về nhà; nếu đi chuyến khuya thì ăn tối nhẹ ở trung tâm |

**Lưu ý:** Langbiang ở phía bắc, còn Cầu Đất ở phía đông nam và khá xa. Nếu muốn đi thong thả, hãy bỏ Cầu Đất. Nếu mưa, thay điểm ngoài trời bằng Dinh Bảo Đại, bảo tàng hoặc quán cà phê.

## Giả định

- Bạn đi 3 ngày 2 đêm, nhóm 2–4 người lớn, sức khỏe bình thường.
- Bạn đến vào buổi sáng ngày 1 và về vào chiều hoặc tối ngày 3.
- Bạn ở gần trung tâm, đi lại bằng taxi, xe công nghệ hoặc xe máy thuê (cần bằng lái phù hợp).
- Bạn thích kết hợp cảnh đẹp, ẩm thực và cà phê, không cần lịch quá dày.
- Bạn chưa cho biết ngày đi, nơi xuất phát và ngân sách, nên lịch này chưa tính theo mùa hoặc dịp lễ.

## Chi phí

| Khoản | Giá |
|---|---|
| Vé máy bay hoặc xe khách | cần kiểm tra |
| Khách sạn, 2 đêm | cần kiểm tra |
| Taxi hoặc thuê xe máy | cần kiểm tra |
| Vé tham quan, xe jeep Langbiang, máng trượt Datanla | cần kiểm tra |
| Ăn uống | cần kiểm tra |

## Kiểm tra trước khi đi

- **Máy bay:** Sân bay Liên Khương đã [khai thác lại từ 19/8/2026](https://news.laodong.vn/xa-hoi/chinh-thuc-tu-0h01-ngay-198-san-bay-lien-khuong-khai-thac-tro-lai-1752240.ldo) sau đợt nâng cấp. Hãy xem lịch bay của hãng.
- **Đường bộ:** Đèo [Prenn](https://vnexpress.net/sat-lo-deo-prenn-4964821.html) và [Mimosa](https://vnexpress.net/sat-lo-deo-mimosa-da-lat-4965999.html) từng bị sạt lở. Tôi chưa xác nhận được tình trạng hiện tại, nên hãy hỏi nhà xe hoặc xem tin địa phương sát ngày đi.
- **Điểm tham quan:** Xác nhận giờ mở cửa, nhất là Langbiang, Thung lũng Vàng và Datanla.
- **Dịp lễ:** Nếu đi Tết Dương lịch hoặc Tết Nguyên đán, nên đặt phòng và vé càng sớm càng tốt.
- **Hành lý:** Áo ấm, áo mưa mỏng và giày bám tốt.

Bạn cho tôi biết ngày đi, nơi xuất phát, số người và ngân sách, tôi sẽ chỉnh lịch cho sát hơn.
````

### Session 3: Thêm context

**Prompt**

```text
Lên kế hoạch cho một chuyến đi Đà Lạt.

Yêu cầu:
- Trình bày lịch trình dạng bảng, mỗi ngày một dòng, gồm các cột: Ngày, Sáng, Chiều, Tối.
- Liệt kê các giả định của bạn trong một mục riêng.
- Không tự bịa giá. Nếu không chắc về giá, ghi "cần kiểm tra" thay cho con số.

Bối cảnh:
- Thời lượng: 2 ngày (T7,CN)
- Số người: 2 người
- Ngân sách: 3 triệu VND
- Phương tiện di chuyển: xe máy từ Nha Trang lên Đà Lạt
- Sở thích: thiên nhiên và cà phê
- Chỗ ở: đã đặt phòng gần chợ đà lạt 550k/đêm
```

**Output**

````markdown
# Kế hoạch Đà Lạt 2 ngày (T7 - CN), 2 người, xe máy từ Nha Trang

**Lưu ý trước khi đi: đèo Khánh Lê (QL27C).** Chiều 21/12/2026 đá lớn lại rơi xuống đường. [Tuổi Trẻ](https://tuoitre.vn/troi-khong-mua-nhung-dat-da-van-roi-xuong-deo-khanh-le-co-tang-kich-thuoc-rat-lon-100261221171634968.htm) cho biết đá đã được dọn, và đèo đang cấm xe từ 18h đến 5h sáng. Lệnh cấm này có thể đã thay đổi, nên hãy kiểm tra lại. Cuối tháng 11, [mặt đường còn nhiều ổ gà](https://tuoitre.vn/quoc-lo-27c.html).

Vì vậy, lịch dưới đây chỉ qua đèo vào ban ngày.

## Lịch trình

| Ngày | Sáng | Chiều | Tối |
|---|---|---|---|
| **T7** | 5:30 đổ đầy xăng, ăn sáng, rời Nha Trang theo QL27C. Nghỉ ở Khánh Vĩnh trước khi lên đèo. Khoảng 10:30-11:00 tới Đà Lạt, gửi đồ, ăn trưa. | 13:30 thác Datanla. 15:30 hồ Tuyền Lâm, ngắm rừng thông và uống cà phê ven hồ. 17:30 về phòng. | Ăn tối và dạo chợ Đà Lạt, hồ Xuân Hương. Uống cà phê ở Cà phê Tùng (khu Hòa Bình). Ngủ sớm. |
| **CN** | 6:00 dạo hồ Xuân Hương, ăn sáng. 8:00 cà phê rang xay ở Là Việt. 9:30 đồi thông, vườn hoa quanh Thái Phiên. 11:00 trả phòng, ăn trưa. | **12:00, muộn nhất 12:30, rời Đà Lạt.** Qua hết đèo trước khi trời tối. | Khoảng 17:00-17:30 về tới Nha Trang, ăn tối và nghỉ. |

**Phương án thay thế**
- **Mưa hoặc sương mù ở Đà Lạt:** bỏ thác, ngồi cà phê trong phố.
- **Muốn đi đồi chè Cầu Đất:** thay toàn bộ sáng CN và đi từ khoảng 5:30, vì điểm này cách trung tâm hơn 20 km.
- **Đèo bị cấm hoặc mưa lớn:** nên dời chuyến. Đường vòng qua Phan Rang và đèo Ngoạn Mục dài hơn, cũng cần kiểm tra sạt lở.

## Ngân sách (3.000.000 VND)

| Khoản | Chi phí |
|---|---|
| Phòng, 1 đêm | 550.000 |
| Xăng khứ hồi | cần kiểm tra |
| Ăn uống | cần kiểm tra |
| Cà phê | cần kiểm tra |
| Vé Datanla (máng trượt tính riêng nếu chơi) | cần kiểm tra |
| Gửi xe, phát sinh | cần kiểm tra |
| **Còn lại sau tiền phòng** | **2.450.000** |

Nên giữ riêng khoảng 300.000 cho sự cố xe. Đây là mức tôi đề xuất, không phải giá. Khi đó còn khoảng 2.150.000 cho các khoản khác, tức khoảng 1.075.000/người.

## Giả định

- Ở 1 đêm (tối T7), và 550k là giá cả phòng.
- 3 triệu là tổng cho 2 người, đã gồm tiền phòng.
- Hai bạn đi chung một xe máy, có bằng lái phù hợp và quen đường đèo.
- Quãng đường khoảng 140 km mỗi chiều, đi 4,5-5,5 giờ tính cả nghỉ. Đây là ước tính của tôi và chưa tính thời gian dừng chờ thi công.
- Khách sạn cho gửi đồ trước giờ nhận phòng.
- Các quán và điểm tham quan mở cửa bình thường. Tôi chưa xác minh giờ mở cửa.

## Việc cần làm trước khi đi

1. Tối T6 và sáng T7: xem tin về đèo, giờ cấm xe và dự báo mưa ở Khánh Vĩnh, Đà Lạt.
2. Kiểm tra phanh, lốp, đèn. Mang áo mưa, áo ấm, găng tay và đồ vá lốp.
3. Gọi khách sạn hỏi chỗ để xe, gửi đồ và giờ trả phòng.
4. Nếu đi dịp Tết Dương lịch: hỏi trước về phụ thu và dự trù đường đông.
````

## 3. So sánh 3 output

| Tiêu chí | Session 1: Cơ bản | Session 2: + Instruction | Session 3: + Context |
|---|---|---|---|
| Định dạng lịch trình | AI tự chọn bảng, còn trống ô tối Ngày 3 | Bảng đủ sáng/chiều/tối | Bảng đủ sáng/chiều/tối, có mốc giờ cụ thể |
| Thời lượng | AI tự chọn 3 ngày 2 đêm | AI tự chọn 3 ngày 2 đêm | Đúng 2 ngày T7 và CN, ở 1 đêm |
| Giả định | Gộp trong đoạn mở đầu | Mục riêng, 5 ý | Mục riêng, 6 ý, bám vào dữ kiện đã cho |
| Giá | Nhiều con số, AI nói rõ là ước tính chưa đối chiếu | Không có con số nào, tất cả ghi "cần kiểm tra" | Chỉ dùng giá phòng 550k đã cho, các khoản khác ghi "cần kiểm tra" |
| Ngân sách | AI ước tính 2,7–6,4 triệu/người tùy phương tiện | Không có | Trừ tiền phòng, còn 2.450.000 VND cho hai người |
| Di chuyển | Giả định đi từ TP.HCM bằng máy bay hoặc xe khách | Chưa rõ nơi xuất phát | Xe máy từ Nha Trang, tính cả giờ qua đèo |
| Cảnh báo an toàn | Nhắc chung về các đèo từng sạt lở | Nhắc chung về đèo Prenn và Mimosa | Nêu đúng đèo trên tuyến (Khánh Lê), tin đá rơi 21/12 và giờ cấm xe |

## 4. Nhận xét

1. **Prompt cơ bản buộc AI tự đoán.** AI tự chọn số ngày, số người, nơi xuất phát (TP.HCM) và mức chi. Kế hoạch đọc hợp lý nhưng không khớp chuyến đi thật từ Nha Trang.
2. **Instruction làm output dễ kiểm hơn.** Khác biệt rõ nhất ở Session 2 là mục giả định riêng và không còn giá ước tính. Định dạng bảng thì ít khác biệt, vì Session 1 cũng tự dùng bảng dù không được yêu cầu.
3. **Context thay đổi nội dung nhiều nhất.** Biết đi xe máy từ Nha Trang, AI tìm đúng tuyến đèo, phát hiện giờ cấm xe và xếp lịch chỉ qua đèo vào ban ngày. Hai session trước không thể làm điều này.
4. **"Không bịa giá" được tuân thủ nhưng có mặt trái.** Session 2 không đưa giá nào. Session 3 chỉ tính với con số người dùng đã cho, nên trung thực nhưng chưa trả lời được 3 triệu có đủ không.
5. **Session 3 vẫn có điểm yếu.** Phần lớn sáng T7 và chiều CN dành cho đi đường, nên thời gian chơi ở Đà Lạt khá ngắn. AI cũng không nói thẳng rằng 2 ngày là gấp với quãng đường này.

**Kết luận:** trong bài này, instruction giúp output *rõ ràng và dễ kiểm*, còn context quyết định output *có đúng nhu cầu và dùng được hay không*. Cần cả hai để có kế hoạch vừa dễ kiểm vừa sát thực tế.

**Giới hạn:** Session 3 có thêm dữ kiện ngoài đề, nên khác biệt so với Session 2 đến từ cả bối cảnh của đề lẫn các chi tiết bổ sung. Giá, giờ giấc và link trong output chưa được kiểm chứng độc lập.
