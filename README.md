
## 📱 Cách chạy và test

### 1. Cài đặt dependencies:
```bash
npm install
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npm install @capacitor/local-notifications @capacitor/haptics @capacitor/dialog
```

### 2. Khởi tạo Capacitor:
```bash
npx cap init
# App name: Pomodoro Flow
# App ID: com.pomodoro.flow
```

### 3. Thêm platforms:
```bash
npx cap add android
# Hoặc iOS nếu trên macOS:
npx cap add ios
```

### 4. Build và sync:
```bash
npm run build
npx cap sync
```

### 5. Chạy trên Android:
```bash
npx cap open android
# Trong Android Studio: Run app
```

### 6. Test các chức năng:

#### Test Notifications (@capacitor/local-notifications):
1. ✅ Start timer
2. ✅ Đợi timer chạy hết (hoặc skip)
3. ✅ Xem notification xuất hiện
4. ✅ Kiểm tra notification có title + body đúng

#### Test Haptics (@capacitor/haptics):
1. ✅ Ấn Start → cảm nhận rung nhẹ
2. ✅ Ấn Pause → cảm nhận rung nhẹ
3. ✅ Timer hết → cảm nhận rung "success"
4. ✅ Complete task → cảm nhận rung "success"
5. ✅ Delete task → cảm nhận rung "warning"

#### Test Dialog (@capacitor/dialog):
1. ✅ Thử xóa một task
2. ✅ Xem confirmation dialog xuất hiện
3. ✅ Test cả "Confirm" và "Cancel"

#### Test Background Timer:
1. ✅ Start timer
2. ✅ Ấn Home button (minimize app)
3. ✅ Đợi timer hết
4. ✅ Kiểm tra notification xuất hiện ngay cả khi app ở background  