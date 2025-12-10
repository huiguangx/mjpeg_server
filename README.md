# 双目MJPEG图片流服务器

这是一个基于 Node.js 和 Express 的双目 MJPEG 图片流服务器，可以为前端提供左右眼的实时图片流。

## 功能特点

- 提供两个独立的 MJPEG 流端点（左眼和右眼）
- 支持跨域访问（CORS）
- 内置测试图片生成功能
- 实时动态彩色图片流
- 自带测试页面

## 安装依赖

```bash
npm install
```

## 运行服务器

### 普通模式
```bash
npm start
```

### 开发模式（自动重启）
```bash
npm run dev
```

服务器将在 `http://localhost:8080` 启动

## API 端点

### 左眼图片流
```
GET http://localhost:8080/left
```

### 右眼图片流
```
GET http://localhost:8080/right
```

## 使用示例

### 在 HTML 中使用
```html
<img src="http://localhost:8080/left" alt="Left Eye">
<img src="http://localhost:8080/right" alt="Right Eye">
```

### 在 Unity/C# 中使用
```csharp
public string leftEyeUrl = "http://localhost:8080/left";
public string rightEyeUrl = "http://localhost:8080/right";
```

### 测试页面
访问 `http://localhost:8080` 可以看到内置的测试页面，展示左右眼图片流。

## 技术实现

- **Express**: Web 服务器框架
- **Canvas**: 用于生成测试图片
- **MJPEG**: 使用 `multipart/x-mixed-replace` 实现视频流
- **帧率**: 约 30 FPS（每 33ms 一帧）

## 自定义配置

### 修改端口
编辑 `server.js` 中的 `PORT` 常量：
```javascript
const PORT = 8080; // 改为你需要的端口
```

### 修改帧率
编辑 `server.js` 中 `setInterval` 的时间间隔：
```javascript
const intervalId = setInterval(sendFrame, 33); // 33ms = 30fps
```

### 修改图片尺寸
编辑 `generateTestFrame` 函数中的宽高：
```javascript
const width = 640;  // 修改宽度
const height = 480; // 修改高度
```

## 接入真实摄像头

如果你有真实的摄像头源，可以修改 `generateTestFrame` 函数来读取真实的摄像头数据。

例如，使用 `node-webcam` 或 `opencv4nodejs` 等库来获取摄像头数据。

## 注意事项

1. `canvas` 模块在某些系统上需要额外的依赖（如 Cairo）
2. Windows 系统可能需要安装 Windows Build Tools
3. 如果 canvas 安装失败，可以考虑使用预生成的静态图片

## 故障排除

### canvas 模块安装失败
如果 `canvas` 模块安装失败，可以尝试：

**Windows:**
```bash
npm install --global windows-build-tools
npm install canvas
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev
npm install canvas
```

**macOS:**
```bash
brew install pkg-config cairo pango libpng jpeg giflib librsvg
npm install canvas
```

## 许可证

ISC
