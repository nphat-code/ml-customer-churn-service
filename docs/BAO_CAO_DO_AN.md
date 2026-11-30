# BÁO CÁO ĐỒ ÁN MÔN HỌC MACHINE LEARNING
## Đề tài: Xây dựng Hệ thống Dự đoán Khách hàng Rời bỏ (Customer Churn Prediction)

---

# 1. PHÁT BIỂU BÀI TOÁN

## 1.1. Bối cảnh và Tính cấp thiết
Trong lĩnh vực viễn thông, thị trường ngày càng cạnh tranh gay gắt khiến khách hàng có thể dễ dàng chuyển đổi sang nhà cung cấp khác khi cảm thấy không hài lòng về cước phí, chất lượng mạng hoặc dịch vụ hỗ trợ. Hiện tượng khách hàng chấm dứt sử dụng dịch vụ được gọi là **Customer Churn (Rời bỏ dịch vụ)**.

Theo các nghiên cứu thực tế trong ngành quản trị quan hệ khách hàng (CRM), chi phí để thu hút một khách hàng mới thường cao gấp **5 đến 7 lần** so với chi phí duy trì và chăm sóc một khách hàng hiện hữu. Nếu doanh nghiệp chỉ phát hiện khách hàng rời đi sau khi họ đã hủy hợp đồng, mọi nỗ lực giữ chân đều quá muộn.

Do đó, việc ứng dụng **Machine Learning (Học máy)** để dự đoán sớm nguy cơ rời bỏ của từng khách hàng, kết hợp với **Explainable AI (SHAP)** nhằm giải thích rõ nguyên nhân đằng sau mỗi dự đoán là vô cùng cấp thiết. Hệ thống giúp đội ngũ Chăm sóc khách hàng (CSKH) chuyển từ thế *phản ứng bị động* sang *can thiệp chủ động*, tập trung nguồn lực ưu đãi đúng đối tượng và đúng thời điểm.

## 1.2. Mục tiêu đề tài
- Xây dựng quy trình Machine Learning hoàn chỉnh (End-to-End Pipeline) từ khám phá dữ liệu, tiền xử lý, huấn luyện đến so sánh đa mô hình trên tập dữ liệu viễn thông thực tế.
- Tích hợp kỹ thuật giải thích mô hình **TreeSHAP** để chỉ rõ các yếu tố làm tăng/giảm nguy cơ rời bỏ cho từng khách hàng cụ thể.
- Đóng gói mô hình tốt nhất và triển khai thành hệ thống **REST API (FastAPI)** kết hợp **giao diện Web Dashboard (React + TypeScript)** phục vụ tra cứu đơn lẻ và phân tích hàng loạt theo tệp CSV.

## 1.3. Đặc tả Đầu vào (Input) và Đầu ra (Output)
Bài toán được mô hình hóa dưới dạng **Học có giám sát — Phân loại nhị phân (Supervised Binary Classification)**:

- **Đầu vào (Input):** Hồ sơ của một khách hàng (hoặc danh sách nhiều khách hàng) gồm **19 đặc trưng** chia làm 3 nhóm:
  1. *Nhân khẩu học (4 đặc trưng):* Giới tính (`gender`), Người cao tuổi (`SeniorCitizen`), Có bạn đời (`Partner`), Có người phụ thuộc (`Dependents`).
  2. *Thông tin dịch vụ sử dụng (10 đặc trưng):* Số tháng gắn bó (`tenure`), Dịch vụ điện thoại (`PhoneService`), Đa đường dây (`MultipleLines`), Loại Internet (`InternetService`: DSL / Fiber optic / No), Bảo mật trực tuyến (`OnlineSecurity`), Sao lưu trực tuyến (`OnlineBackup`), Bảo vệ thiết bị (`DeviceProtection`), Hỗ trợ kỹ thuật (`TechSupport`), Xem TV trực tuyến (`StreamingTV`), Xem phim trực tuyến (`StreamingMovies`).
  3. *Hợp đồng và thanh toán (5 đặc trưng):* Loại hợp đồng (`Contract`: Month-to-month / One year / Two year), Hóa đơn điện tử (`PaperlessBilling`), Phương thức thanh toán (`PaymentMethod`), Cước phí hàng tháng (`MonthlyCharges`), Tổng cước phí tích lũy (`TotalCharges`).

- **Đầu ra (Output):**
  - Nhãn dự đoán (`churn_prediction`): `Churn` (y = 1, có nguy cơ rời bỏ) hoặc `Retain` (y = 0, tiếp tục gắn bó).
  - Xác suất rời bỏ (`churn_probability`): Giá trị liên tục trong khoảng `[0.0, 1.0]`.
  - Mức độ rủi ro (`risk_level`): Phân tầng thành 3 mức `Low`, `Medium`, `High`.
  - Giải thích mô hình (`top_factors`): Danh sách các yếu tố tác động mạnh nhất (tính bằng TreeSHAP) làm tăng hoặc giảm nguy cơ rời bỏ.
  - Khuyến nghị hành động (`recommendation`): Gợi ý chính sách giữ chân cụ thể cho nhân viên CSKH.

## 1.4. Lựa chọn độ đo đánh giá (Evaluation Metrics)
Do tập dữ liệu bị mất cân bằng lớp (~73.5% ở lại so với ~26.5% rời bỏ), chỉ số **Accuracy** đơn thuần không phản ánh đúng chất lượng mô hình (một mô hình luôn đoán "Không rời bỏ" vẫn đạt 73.5% Accuracy nhưng hoàn toàn vô dụng). Vì vậy, đề tài ưu tiên các độ đo sau:
- **Recall (Class 1 — Churn):** Chỉ số quan trọng hàng đầu về mặt nghiệp vụ. Bỏ sót khách hàng sắp rời đi (False Negative) gây thiệt hại doanh thu lớn hơn nhiều so với việc gọi điện chăm sóc nhầm khách hàng trung thành (False Positive).
- **ROC-AUC:** Đánh giá khả năng phân tách tổng thể giữa hai lớp trên mọi ngưỡng xác suất.
- **F1-Score & Precision:** Đảm bảo sự cân bằng giữa độ phủ (Recall) và độ chính xác dự báo (Precision), tránh tình trạng báo động giả quá mức làm tốn chi phí vận hành.

---

# 2. KHÁM PHÁ / KHẢO SÁT DỮ LIỆU (EDA)

## 2.1. Tổng quan tập dữ liệu
Đề tài sử dụng bộ dữ liệu chuẩn **Telco Customer Churn** từ Kaggle (`WA_Fn-UseC_-Telco-Customer-Churn.csv`):
- **Số lượng mẫu:** 7,043 khách hàng.
- **Số lượng cột:** 21 cột gồm 1 cột định danh (`customerID`), 19 đặc trưng đầu vào (3 biến số liên tục và 16 biến phân loại) và 1 biến mục tiêu nhị phân (`Churn`).

| Nhóm đặc trưng | Số lượng | Các cột tiêu biểu | Kiểu dữ liệu |
| :--- | :---: | :--- | :--- |
| Định danh | 1 | `customerID` | Chuỗi (loại bỏ khi train) |
| Biến số liên tục | 3 | `tenure`, `MonthlyCharges`, `TotalCharges` | Số nguyên / Số thực |
| Biến phân loại | 16 | `Contract`, `InternetService`, `OnlineSecurity`, `PaymentMethod`, ... | Định danh (Categorical) |
| Biến mục tiêu | 1 | `Churn` (`Yes` / `No`) | Nhị phân |

## 2.2. Khảo sát chất lượng dữ liệu & Giá trị thiếu
Quá trình kiểm tra kiểu dữ liệu và giá trị ngoại lai phát hiện hai điểm cần xử lý:
- Cột `TotalCharges` bị lưu dưới dạng chuỗi ký tự (`object`) thay vì kiểu số thực (`float`), do tồn tại **11 bản ghi** chứa chuỗi khoảng trắng (`" "`).
- Kiểm tra sâu hơn cho thấy cả 11 khách hàng này đều có `tenure = 0` (khách hàng vừa đăng ký trong tháng đầu tiên nên chưa phát sinh tổng hóa đơn tích lũy). Không có giá trị thiếu (`NaN`) ở các cột còn lại và không có bản ghi trùng lặp.

## 2.3. Phân tích phân phối biến mục tiêu (`Churn`)

![Hình 2.1: Phân phối biến mục tiêu Churn](images/01_churn_distribution.png)
*Hình 2.1: Phân phối biến mục tiêu Churn trên tập dữ liệu Telco Customer Churn.*

- Trong tổng số **7,043** khách hàng:
  - **5,174 khách hàng ở lại (`No`)**, chiếm **73.5%**.
  - **1,869 khách hàng rời bỏ (`Yes`)**, chiếm **26.5%**.
- Tỷ lệ mất cân bằng giữa lớp âm và lớp dương xấp xỉ **2.77 : 1**. Kết quả này khẳng định bắt buộc phải áp dụng chia tập phân tầng (*Stratified Split*) và cơ chế trọng số lớp khi huấn luyện.

## 2.4. Phân tích mối quan hệ giữa các đặc trưng với `Churn`

![Hình 2.2: Mối quan hệ giữa tenure, MonthlyCharges, Contract với Churn](images/02_eda_features_vs_churn.png)
*Hình 2.2: Mối quan hệ giữa thời gian gắn bó (`tenure`), cước hàng tháng (`MonthlyCharges`) và loại hợp đồng (`Contract`) với tỷ lệ rời bỏ.*

Từ biểu đồ trực quan hóa các đặc trưng chính so với nhãn `Churn`, rút ra 3 phát hiện cốt lõi:
1. **Thời gian gắn bó (`tenure`):** Nhóm khách hàng rời bỏ có trung vị thời gian sử dụng chỉ **10 tháng**, thấp hơn gần 4 lần so với nhóm ở lại (**38 tháng**). Rủi ro rời bỏ tập trung dày đặc trong 12 tháng đầu tiên.
2. **Cước phí hàng tháng (`MonthlyCharges`):** Nhóm khách hàng rời bỏ chịu mức cước trung vị là **79.65 USD/tháng**, cao hơn đáng kể so với **64.43 USD/tháng** của nhóm ở lại. Áp lực chi phí cao là động lực lớn thúc đẩy khách hàng tìm sang nhà mạng khác.
3. **Loại hợp đồng (`Contract`):** Đây là yếu tố phân tách mạnh nhất trong toàn bộ tập dữ liệu:
   - Hợp đồng theo tháng (`Month-to-month`): Tỷ lệ rời bỏ lên tới **42.7%**.
   - Hợp đồng 1 năm (`One year`): Giảm mạnh xuống còn **11.3%**.
   - Hợp đồng 2 năm (`Two year`): Chỉ còn **2.8%**.

---

# 3. TIỀN XỬ LÝ DỮ LIỆU

Toàn bộ quy trình tiền xử lý được chuẩn hóa thành mã nguồn tái sử dụng trong `src/data_loader.py` và `src/pipeline.py` nhằm đảm bảo tính nhất quán tuyệt đối giữa giai đoạn huấn luyện (training) và suy luận thực tế (serving).

## 3.1. Làm sạch dữ liệu
1. **Loại bỏ cột định danh:** Xóa cột `customerID` vì không mang thông tin tổng quát hóa cho mô hình.
2. **Xử lý cột `TotalCharges`:** Loại bỏ khoảng trắng thừa, ép kiểu sang số thực (`pd.to_numeric(..., errors="coerce")`) và điền giá trị **`0.0`** cho 11 khách hàng mới có `tenure = 0`. Cách điền `0.0` chính xác về mặt nghiệp vụ hơn việc điền trung vị (median), tránh gán sai lịch sử chi tiêu cho khách hàng vừa đăng ký.
3. **Mã hóa biến mục tiêu:** Ánh xạ `Churn` từ `{"No": 0, "Yes": 1}`.

## 3.2. Phân chia tập dữ liệu (Stratified Train/Test Split)
Dữ liệu sau làm sạch được chia theo tỷ lệ **80% Huấn luyện / 20% Kiểm thử** với `random_state = 42` và tham số **`stratify = y`**:
- **Tập Train:** 5,634 mẫu (4,139 Retain / 1,495 Churn — tỷ lệ 26.54%).
- **Tập Test:** 1,409 mẫu (1,035 Retain / 374 Churn — tỷ lệ 26.54%).

Việc phân tầng đảm bảo phân phối nhãn trên tập kiểm thử phản ánh trung thực tập dữ liệu gốc.

## 3.3. Biến đổi đặc trưng và chống rò rỉ dữ liệu (Data Leakage Prevention)
Thay vì biến đổi toàn bộ tập dữ liệu trước khi chia, hệ thống sử dụng `ColumnTransformer` đóng gói chung với mô hình trong một `sklearn.pipeline.Pipeline` duy nhất (chỉ `.fit()` trên tập Train và `.transform()` trên tập Test):
- **Nhánh biến số liên tục** (`tenure`, `MonthlyCharges`, `TotalCharges`): Áp dụng **`StandardScaler`** đưa về phân phối chuẩn hóa $z = \frac{x - \mu}{\sigma}$ với trung bình 0 và độ lệch chuẩn 1.
- **Nhánh biến phân loại** (16 cột): Áp dụng **`OneHotEncoder(handle_unknown="ignore", sparse_output=False)`** chuyển đổi sang các cột nhị phân, đồng thời tự động xử lý an toàn nếu dữ liệu thực tế xuất hiện giá trị mới chưa gặp khi huấn luyện.

![Hình 3.1: So sánh phân phối các biến số trước và sau StandardScaler](images/03_standard_scaler_comparison.png)
*Hình 3.1: So sánh phân phối các biến số liên tục trước và sau khi áp dụng StandardScaler.*

Như thể hiện ở Hình 3.1, trước khi chuẩn hóa, `TotalCharges` có biên độ lên tới ~9,000 USD làm lu mờ hoàn toàn `tenure` (0–72) và `MonthlyCharges` (18–118). Sau `StandardScaler`, cả 3 đặc trưng được đưa về cùng thang đo quanh khoảng `[-2, +3]` nhưng vẫn bảo toàn nguyên vẹn hình dạng phân phối ban đầu.

## 3.4. Chiến lược xử lý mất cân bằng lớp
Để mô hình không bị thiên lệch về lớp đa số (`Retain`), đề tài áp dụng cơ chế phạt trọng số trực tiếp vào hàm mất mát thay vì sinh dữ liệu nhân tạo (SMOTE dễ gây nhiễu trên không gian One-Hot nhiều chiều):
- Với **Logistic Regression, Random Forest, LightGBM**: Sử dụng `class_weight = "balanced"`.
- Với **XGBoost**: Thiết lập `scale_pos_weight` theo tỷ lệ lớp trên tập Train:
  $$\text{scale\_pos\_weight} = \frac{N_{\text{neg}}}{N_{\text{pos}}} = \frac{4139}{1495} \approx 2.7686$$

---

# 4. DANH SÁCH CÁC THỬ NGHIỆM THỰC HIỆN

Nhóm đã tiến hành **4 thử nghiệm có đối chứng** đại diện cho 4 họ thuật toán phổ biến từ mô hình tuyến tính cơ sở đến các mô hình ensemble nâng cao (Bagging & Gradient Boosting), trên cùng một Pipeline tiền xử lý và cùng một tập Test 1,409 mẫu.

## 4.1. Bảng tổng hợp kết quả thử nghiệm

| Mã TN | Thuật toán | Cấu hình cốt lõi & Xử lý mất cân bằng | Accuracy | Precision (Class 1) | Recall (Class 1) | F1-Score | ROC-AUC | Đánh giá |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **EXP-01** | **Logistic Regression** | `class_weight="balanced"`, `solver="lbfgs"`, `C=1.0`, `max_iter=1000` | 0.7381 | 0.5043 | 0.7834 | 0.6136 | 0.8415 | Baseline chuẩn |
| **EXP-02** | **Random Forest** | `class_weight="balanced"`, `n_estimators=150`, `max_depth=8`, `gini` | **0.7601** | **0.5331** | 0.7754 | 0.6318 | 0.8414 | Recall thấp nhất |
| **EXP-03** | **LightGBM** | `class_weight="balanced"`, `learning_rate=0.05`, `n_estimators=100` | 0.7580 | 0.5299 | 0.7807 | 0.6314 | 0.8414 | Huấn luyện nhanh |
| **EXP-04** | **XGBoost (Best)** | `scale_pos_weight=2.7686`, `learning_rate=0.05`, `n_estimators=100`, `max_depth=4` | 0.7580 | 0.5291 | **0.8021** | **0.6376** | **0.8435** | **ĐƯỢC CHỌN** |

## 4.2. Phân tích chi tiết từng thử nghiệm

### Thử nghiệm 1 (EXP-01): Logistic Regression — Mô hình cơ sở (Baseline)
- **Giả thuyết:** Kiểm chứng mức hiệu năng chuẩn của mô hình tuyến tính trên dữ liệu đã chuẩn hóa $z$-score và mã hóa One-Hot.
- **Kết quả Confusion Matrix:** `TN = 747`, `FP = 288`, `FN = 81`, `TP = 293`.
- **Nhận xét:** Bắt được 293/374 khách hàng rời bỏ (Recall = 78.34%, ROC-AUC = 0.8415). Tốc độ huấn luyện và suy luận rất nhanh, nhưng do bản chất tuyến tính nên không tự động nắm bắt được các tương tác phi tuyến giữa các gói dịch vụ (ví dụ: hợp đồng theo tháng kết hợp dùng cáp quang và không có hỗ trợ kỹ thuật).

### Thử nghiệm 2 (EXP-02): Random Forest Classifier (Bagging Ensemble)
- **Giả thuyết:** Kết hợp 150 cây quyết định độc lập và giới hạn độ sâu `max_depth = 8` nhằm giảm phương sai (variance) và chống overfitting.
- **Kết quả Confusion Matrix:** `TN = 781`, `FP = 254`, `FN = 84`, `TP = 290`.
- **Nhận xét:** Đạt Accuracy (76.01%) và Precision (53.31%) cao nhất trong 4 mô hình, tuy nhiên lại có **Recall thấp nhất (77.54%)**, bỏ sót tới 84 khách hàng rời bỏ. Không tối ưu cho mục tiêu giữ chân khách hàng.

### Thử nghiệm 3 (EXP-03): LightGBM Classifier
- **Giả thuyết:** Đánh giá khả năng tối ưu tốc độ và hiệu năng của thuật toán tăng cường độ dốc (Gradient Boosting) với cơ chế lấy mẫu GOSS và gom nhóm đặc trưng EFB trên dữ liệu thưa sau One-Hot.
- **Kết quả Confusion Matrix:** `TN = 776`, `FP = 259`, `FN = 82`, `TP = 292`.
- **Nhận xét:** Thời gian huấn luyện nhanh nhất trong nhóm Boosting, các chỉ số khá cân bằng (F1 = 0.6314, ROC-AUC = 0.8414), nhưng Recall (78.07%) vẫn chưa vượt qua được XGBoost.

### Thử nghiệm 4 (EXP-04): XGBoost Classifier — Mô hình tốt nhất
- **Giả thuyết:** Sử dụng thuật toán Gradient Boosting bậc hai (tận dụng cả đạo hàm bậc 1 và bậc 2 — Hessian) kết hợp phạt chính quy hóa, độ sâu cây vừa phải (`max_depth = 4`), tốc độ học chậm (`learning_rate = 0.05`) và trọng số `scale_pos_weight = 2.7686` để tối ưu độ nhạy phát hiện lớp Churn.
- **Kết quả Confusion Matrix:** `TN = 768`, `FP = 267`, `FN = 74`, `TP = 300`.
- **Nhận xét:** Đạt kết quả dẫn đầu đồng thời ở cả 3 chỉ số quan trọng nhất: **ROC-AUC = 0.8435**, **Recall = 80.21%** (mô hình duy nhất vượt mốc 80%, phát hiện đúng 300/374 khách hàng rời bỏ, giảm số ca bỏ sót xuống thấp nhất là 74 ca) và **F1-Score = 0.6376**.

## 4.3. So sánh trực quan ROC và Feature Importance

![Hình 4.1: Đường cong ROC so sánh 4 mô hình](images/04_roc_curves_comparison.png)
*Hình 4.1: So sánh đường cong ROC-AUC giữa 4 mô hình thử nghiệm trên tập Test.*

Cả 4 mô hình đều có đường cong ROC vươn cao về góc trên bên trái, vượt xa đường đoán ngẫu nhiên (`AUC = 0.50`), trong đó đường cong của **XGBoost** đạt diện tích dưới đường cong cao nhất (`0.8435`).

![Hình 4.2: Ma trận nhầm lẫn & Top 15 Feature Importances của XGBoost](images/05_confusion_matrix_feature_importance.png)
*Hình 4.2: Ma trận nhầm lẫn và Top 15 đặc trưng quan trọng nhất của mô hình XGBoost.*

Phân tích độ quan trọng đặc trưng của XGBoost cho thấy sự nhất quán cao với kết quả EDA:
1. `Contract_Month-to-month` (~**52.5%**) — tín hiệu rủi ro áp đảo nhất.
2. `InternetService_Fiber optic` (~**9.9%**).
3. `OnlineSecurity_No` (~**4.6%**).
4. `TechSupport_No` (~**3.7%**).
5. `InternetService_DSL` (~**3.0%**).

## 4.4. Giải thích mô hình với Explainable AI (SHAP)
Để khắc phục tính "hộp đen" của mô hình Gradient Boosting, đề tài áp dụng **TreeSHAP** nhằm định lượng mức đóng góp của từng đặc trưng ở cả cấp độ toàn cục và cá nhân:

![Hình 4.3: Biểu đồ SHAP Summary (Beeswarm) giải thích toàn cục](images/06_shap_beeswarm.png)
*Hình 4.3: Biểu đồ SHAP Summary (Beeswarm) giải thích tác động toàn cục của các đặc trưng.*

- **Giải thích toàn cục (Beeswarm Plot):** Top đặc trưng có trung bình `|SHAP|` lớn nhất lần lượt là `Contract_Month-to-month` (`0.7642`), `tenure` (`0.4496`), `MonthlyCharges` (`0.2679`), `OnlineSecurity_No` (`0.2550`), `InternetService_Fiber optic` (`0.1792`), `PaymentMethod_Electronic check` (`0.1759`) và `TechSupport_No` (`0.1752`). Khách hàng dùng hợp đồng tháng, thời gian gắn bó thấp, cước cao và thiếu dịch vụ bảo mật/hỗ trợ kỹ thuật bị đẩy mạnh về phía xác suất Churn dương.

![Hình 4.4: Biểu đồ SHAP Waterfall giải thích cục bộ cho khách hàng Index 1090](images/07_shap_waterfall.png)
*Hình 4.4: Biểu đồ SHAP Waterfall giải thích cục bộ cho khách hàng có rủi ro rời bỏ cao nhất (Index 1090).*

- **Giải thích cục bộ (Waterfall Plot — Khách hàng Index 1090):** Với khách hàng có xác suất rời bỏ cao nhất trên tập Test (**97.00%**, nhãn thực tế là `Churn`), biểu đồ Waterfall bóc tách rõ từng lực đẩy từ giá trị cơ sở ($E[f(x)] = -0.0027$ log-odds): mới sử dụng `tenure = 1` tháng (`+0.9212`), hợp đồng `Month-to-month` (`+0.6986`), cước cao `95.10 USD` (`+0.3614`), thiếu `OnlineSecurity` (`+0.2044`) và thiếu `TechSupport` (`+0.1913`). Cơ chế này được tích hợp trực tiếp vào Backend API để hiển thị lý do rủi ro theo thời gian thực.

---

# 5. KẾT LUẬN, DEMO API VÀ BẢNG ĐÓNG GÓP THÀNH VIÊN

## 5.1. Kết luận lựa chọn mô hình
Dựa trên kết quả thực nghiệm khách quan và mục tiêu nghiệp vụ ưu tiên phát hiện sớm khách hàng có ý định rời bỏ, nhóm chính thức lựa chọn **Thử nghiệm EXP-04 (XGBoost Classifier)**:
- **Hiệu năng dẫn đầu:** Đạt đồng thời **ROC-AUC = 0.8435**, **Recall = 80.21%** và **F1-Score = 0.6376** trên tập Test độc lập.
- **Tối ưu triển khai thực tế:** Toàn bộ `Pipeline(ColumnTransformer + XGBoost)` được đóng gói thành một tệp duy nhất `models/best_churn_pipeline.joblib` (dung lượng gọn nhẹ ~0.24 MB), đảm bảo không sai lệch bước tiền xử lý khi đưa vào vận hành.
- **Hỗ trợ giải thích theo thời gian thực:** Tận dụng `pred_contribs=True` (TreeSHAP native của XGBoost) giúp tính toán đóng góp đặc trưng cho từng request API chỉ trong vài mili-giây.

## 5.2. Kiến trúc hệ thống & Demo Sản phẩm (REST API + Web UI)

### 5.2.1. Kiến trúc triển khai
Hệ thống được thiết kế theo mô hình Client–Server tách biệt và có thể khởi chạy nhanh qua `docker-compose`:
- **Backend REST API (`app/`):** Xây dựng bằng **FastAPI** + **Pydantic** (tự động kiểm tra hợp lệ dữ liệu đầu vào, trả về HTTP `422` nếu sai định dạng) và sinh tài liệu tương tác **Swagger UI** tại `http://localhost:8000/docs`.
- **Frontend Dashboard (`frontend/`):** Xây dựng bằng **React + Vite + TypeScript + Tailwind CSS + Recharts**, phục vụ nhân viên CSKH với 2 chế độ: đánh giá rủi ro đơn lẻ (kèm hồ sơ mẫu & biểu đồ yếu tố tác động) và phân tích hàng loạt qua tệp CSV.
- **Kiểm thử tự động (`tests/test_api.py`):** Sử dụng `pytest` kiểm tra toàn bộ các endpoint (`/`, `/health`, `/api/v1/predict`, `/api/v1/predict/batch`) và các trường hợp dữ liệu không hợp lệ.

### 5.2.2. Danh sách Endpoints chính

| Phương thức | Endpoint | Chức năng |
| :---: | :--- | :--- |
| `GET` | `/health` | Kiểm tra trạng thái dịch vụ và xác nhận mô hình đã nạp vào RAM |
| `POST` | `/api/v1/predict` | Dự đoán xác suất rời bỏ, phân tầng rủi ro, Top yếu tố SHAP & khuyến nghị cho 1 khách hàng |
| `POST` | `/api/v1/predict/batch` | Dự đoán hàng loạt cho danh sách nhiều khách hàng cùng lúc |

### 5.2.3. Ví dụ Demo gọi API `POST /api/v1/predict` trên Postman

**Request Body (JSON):**
```json
{
  "gender": "Female",
  "SeniorCitizen": 0,
  "Partner": "No",
  "Dependents": "No",
  "tenure": 2,
  "PhoneService": "Yes",
  "MultipleLines": "No",
  "InternetService": "Fiber optic",
  "OnlineSecurity": "No",
  "OnlineBackup": "No",
  "DeviceProtection": "No",
  "TechSupport": "No",
  "StreamingTV": "Yes",
  "StreamingMovies": "Yes",
  "Contract": "Month-to-month",
  "PaperlessBilling": "Yes",
  "PaymentMethod": "Electronic check",
  "MonthlyCharges": 95.5,
  "TotalCharges": 191.0
}
```

**Response (`200 OK`, thời gian phản hồi ~92 ms):**
```json
{
  "churn_prediction": "Churn",
  "churn_probability": 0.9009,
  "risk_level": "High",
  "recommendation": "Đề xuất gói hợp đồng 1 năm hoặc 2 năm kèm ưu đãi giảm giá cước 10-15%; Tặng miễn phí 3 tháng gói Hỗ trợ Kỹ thuật 24/7 (Tech Support); Tư vấn tích hợp gói Bảo mật Trực tuyến (Online Security); Khuyến khích chuyển sang phương thức thanh toán tự động (Credit Card / Bank Transfer); Khách hàng mới: Cần nhân viên CSKH liên hệ chủ động lắng nghe trải nghiệm dịch vụ.",
  "model_version": "Best Churn Pipeline v1.0.0",
  "top_factors": [
    { "feature": "Contract", "value": "Month-to-month", "impact": 0.6315, "direction": "increase" },
    { "feature": "tenure", "value": "2", "impact": 0.5217, "direction": "increase" },
    { "feature": "MonthlyCharges", "value": "95.5", "impact": 0.3169, "direction": "increase" }
  ]
}
```

![Hình 5.1: Demo gọi API dự đoán khách hàng rời bỏ trên Postman](images/08_postman_api_demo.png)
*Hình 5.1: Kết quả gọi API `POST http://localhost:8000/api/v1/predict` trên Postman trả về mã `200 OK` (92 ms) với đầy đủ xác suất rời bỏ (`0.9009`), khuyến nghị giữ chân và các yếu tố SHAP (`top_factors`).*

![Hình 5.2: Giao diện Web Dashboard — Phân tích khách hàng đơn lẻ](images/09_web_single_predictor.png)
*Hình 5.2: Giao diện Web Dashboard (tab Phân tích khách hàng) hiển thị đồng hồ nguy cơ rời bỏ (`90.1%`), kế hoạch giữ chân đề xuất và 6 yếu tố ảnh hưởng chính.*

![Hình 5.3: Giao diện Web Dashboard — Phân tích tập khách hàng hàng loạt (CSV)](images/10_web_batch_dashboard.png)
*Hình 5.3: Giao diện Web Dashboard (tab Phân tích hàng loạt CSV) hiển thị tổng quan doanh thu rủi ro, biểu đồ phân bố tầng rủi ro và danh sách khách hàng ưu tiên chăm sóc.*

## 5.3. Hạn chế và Hướng phát triển
- **Hạn chế:** Tập dữ liệu hiện tại mang tính tĩnh tại một thời điểm (snapshot), chưa phản ánh chuỗi hành vi theo thời gian (như số lần gọi tổng đài khiếu nại, lưu lượng sử dụng giảm dần theo tuần).
- **Hướng phát triển:**
  - Áp dụng **Threshold Tuning** (điều chỉnh ngưỡng quyết định theo chi phí chiến dịch CSKH thực tế) và **Hyperparameter Optimization** (Optuna / Stratified K-Fold CV).
  - Bổ sung theo dõi **Data Drift** và tự động tái huấn luyện định kỳ (MLOps pipeline) khi dữ liệu hành vi khách hàng thay đổi.

## 5.4. Bảng tỷ lệ (%) đóng góp thành viên

| STT | Họ và tên | MSSV | Nhiệm vụ đảm nhận | Tỷ lệ đóng góp | Ký tên |
| :---: | :--- | :---: | :--- | :---: | :---: |
| 1 | Nguyễn Tấn Phát | 3124410265 | EDA, tiền xử lý, huấn luyện & so sánh 4 mô hình, tích hợp SHAP, xây dựng FastAPI Backend, React Frontend, kiểm thử & viết báo cáo | 100% | |

*(Lưu ý: Nếu nhóm có thêm thành viên, bổ sung thêm các dòng tương ứng và điều chỉnh cột tỷ lệ sao cho tổng bằng **100%**).*

---

# TÀI LIỆU THAM KHẢO

1. IBM Sample Data Sets / Kaggle — *Telco Customer Churn Dataset*. https://www.kaggle.com/datasets/blastchar/telco-customer-churn
2. Chen, T., & Guestrin, C. (2016). *XGBoost: A Scalable Tree Boosting System*. Proceedings of the 22nd ACM SIGKDD International Conference on Knowledge Discovery and Data Mining.
3. Lundberg, S. M., & Lee, S. I. (2017). *A Unified Approach to Interpreting Model Predictions (SHAP)*. Advances in Neural Information Processing Systems (NeurIPS).
4. Pedregosa, F. et al. (2011). *Scikit-learn: Machine Learning in Python*. Journal of Machine Learning Research.
5. FastAPI Official Documentation. https://fastapi.tiangolo.com/

