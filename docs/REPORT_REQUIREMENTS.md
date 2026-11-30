# Yêu cầu Báo cáo & Nộp Đồ án

## 1. Quy cách gói nộp bài (Online)

- **File 1:** Tập tin Word (`.docx`) — Báo cáo đồ án.
- **File 2:** Tập tin PowerPoint (`.pptx`) — Slide "khoe" sản phẩm *(không bắt buộc)*.
- **File 3:** Thư mục mã nguồn dự án *(đã loại bỏ `node_modules`, `.git`, cache để đảm bảo dung lượng)*.
- **Đóng gói:** Nén tất cả thành 1 file `MSSV1_MSSV2_MSSV3.zip` (**không quá 50MB**).

## 2. Quy cách hình thức file Báo cáo Word

- Phải sử dụng **mẫu báo cáo chuẩn của trường**:
  - Đầy đủ trang bìa, logo trường.
  - Đúng chuẩn cỡ chữ, font chữ, căn lề, đánh số trang.
- Bản nộp cuối cùng (Tuần 13 – 14): **Bản in hoàn chỉnh, có ký tên** để giảng viên lưu hồ sơ và nộp về Khoa.

## 3. Các mục bắt buộc trong Báo cáo

1. **Phát biểu bài toán**
   - Tính cấp thiết, bối cảnh bài toán.
   - Input / Output của hệ thống.
   - *Nguồn tham khảo sẵn có:* `README.md`, `docs/PRESENTATION_SUMMARY.md`.

2. **Khám phá / Khảo sát dữ liệu (EDA)**
   - Phân tích cấu trúc tập dữ liệu (`WA_Fn-UseC_-Telco-Customer-Churn.csv`), mất cân bằng lớp, tương quan đặc trưng.
   - *Nguồn tham khảo sẵn có:* `docs/FIGURES_ANALYSIS.md`, `docs/images/01_churn_distribution.png`, `docs/images/02_eda_features_vs_churn.png`.

3. **Tiền xử lý dữ liệu**
   - Làm sạch dữ liệu (`TotalCharges`), mã hóa biến định danh, chuẩn hóa (`StandardScaler`), chia tập train/test, xử lý mất cân bằng lớp.
   - *Nguồn tham khảo sẵn có:* `docs/ML_WORKFLOW.md`, `docs/images/03_standard_scaler_comparison.png`, `src/preprocessing.py`.

4. **Danh sách các thử nghiệm thực hiện**
   - So sánh các mô hình (Logistic Regression, Random Forest, XGBoost, LightGBM), tinh chỉnh siêu tham số, tối ưu ngưỡng quyết định (threshold tuning), phân tích SHAP.
   - *Nguồn tham khảo sẵn có:* `docs/EXPERIMENTS.md`, `docs/MODEL_REPORT.md`, `docs/model_benchmark.json`, `docs/images/04_roc_curves_comparison.png` → `07_shap_waterfall.png`.

5. **Kết luận chọn thử nghiệm / mô hình, Demo API & Bảng % đóng góp thành viên**
   - Lý do chọn mô hình/thử nghiệm tốt nhất.
   - Trình bày & ảnh chụp Demo API (FastAPI + Swagger UI) và giao diện Web Dashboard.
   - **Bảng % đóng góp thành viên** (có cột ký tên nếu nộp bản in).
   - *Nguồn tham khảo sẵn có:* `docs/API_SPEC.md`, `docs/API_TEST_SCENARIOS.md`.

## 4. Mốc thời gian nộp bài

- **Tuần 12:** Báo cáo và demo sản phẩm (API). Chưa cần in hay hoàn thiện file báo cáo, tập trung toàn lực hoàn thiện sản phẩm trước.
- **Tuần 13 – 14:** Nộp file báo cáo hoàn chỉnh (**bản in, có ký tên**) để giảng viên lưu hồ sơ và nộp về Khoa.

