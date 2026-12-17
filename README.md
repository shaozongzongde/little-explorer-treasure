# 小小寻宝家 · 贝石鉴宝屋（Android APK 工程）

一款专为**亲子户外捡石头、捡贝壳**打造的独立运行手机小应用（基于 React + TypeScript + Vite + Capacitor 7 Android）。

## 核心功能

1. **离线光影特征鉴宝（免流量、免 API Key、无信号畅玩）**
   - 直接在手机本地提取照片的**主色系、色彩丰富度、表面光泽度、Sobel 纹路复杂度、轮廓圆润度与对称度**，结合感知指纹（同一块石头/贝壳重复拍属性稳定）。
   - 内置 25+ 常见与特色石头/贝壳儿童自然图鉴，自动匹配并给出：
     - **五大稀有度评级**：`N · 自然小友` / `R · 精致珍藏` / `SR · 闪耀宝物` / `SSR · 传说秘宝` / `UR · 史诗奇迹`
     - **四维可视评分**：色彩颜值、晶莹光泽、奇特纹路、造型完整
     - **自然小课堂 + 宝藏奇幻小故事 + 亲子互动小任务**
   - 内置 Web Audio API 离线合成音效与高稀有度礼花特效。

2. **可选 AI 视觉大模型精准识物**
   - 在「探险设置」中开启即可填入 API Key，支持一键预设：
     - **智谱 GLM-4V**（`glm-4v-flash` 支持免费额度、国内直连）
     - **通义千问 VL**（阿里云百炼 `qwen-vl-plus`）
     - **Google Gemini**（`gemini-2.5-flash`）
     - **任意 OpenAI Vision 兼容接口**
   - 当户外断网或请求超时时，自动无缝回退到离线光影引擎，绝不扫兴。

3. **本地宝藏图鉴 & 一键导出收藏卡**
   - 使用 IndexedDB 离线保存照片与鉴宝档案，支持自定义宝贝名字、记录捡到地点、按石头/贝壳/稀有度筛选。
   - 一键生成高清 `900×1320` 宝贝收藏卡图片保存到手机相册分享。

---

## 如何打包成手机可安装的 `.apk`？

当前工程已经完整生成 `android/` 原生目录并配置好相机权限、图标与 Capacitor 插件。

### 方式一：本地使用 Android Studio 打包（最直观）

1. 安装 [Android Studio](https://developer.android.com/studio)（内置 JDK 21 与 Android SDK 35）。
2. 在项目根目录同步最新网页资源：
   ```bash
   npm install
   npm run cap:sync
   ```
3. 打开 Android 工程：
   ```bash
   npm run cap:open
   ```
4. 在 Android Studio 顶部菜单选择 **Build → Build Bundle(s) / APK(s) → Build APK(s)**。
5. 生成的安装包位于：
   `android/app/build/outputs/apk/debug/app-debug.apk`
   传到安卓手机直接点击安装即可独立运行！

### 方式二：命令行直接编译 APK（需本机已装 JDK 21 与 Android SDK）

```bash
npm run cap:sync
cd android
.\gradlew.bat assembleDebug
```

### 方式三：GitHub Actions 云端免费编译（本机无需安装 Android Studio）

本工程已自带 [`.github/workflows/build-apk.yml`](.github/workflows/build-apk.yml)：
1. 将本目录推送到任意 GitHub 仓库（公开或私有均可）。
2. 打开仓库的 **Actions → Build Android APK** 等待约 2 分钟完成。
3. 在运行结果页面的 **Artifacts** 中下载 `little-explorer-treasure-apk`，解压即得 `app-debug.apk`。

---

## 局域网手机快速预览（无需打包先体验）

确保电脑和手机在同一个 Wi-Fi 下，运行：

```bash
npm run dev
```

终端会显示局域网地址（例如 `http://192.168.x.x:5173`），用手机浏览器打开即可抢先体验。
