# 🚀 Cloudflare Pages 部署指南

## ✅ 优化完成

您的项目已经优化完成，文件数量减少了 **80%**！

### 📊 优化前后对比

**优化前：**
- App.tsx
- constants.ts
- services/audioService.ts
- components/ZenCanvas.tsx
- components/Donation.tsx
- **总计：5 个文件 + 2 个目录**

**优化后：**
- App.tsx（All-in-One 单文件）
- **总计：仅 1 个主文件！**

### 🎯 优化内容

1. ✅ 合并了所有常量到主文件
2. ✅ 合并了音频服务类到主文件
3. ✅ 合并了 ZenCanvas 组件到主文件
4. ✅ 合并了 Donation 组件到主文件
5. ✅ 删除了不必要的目录结构
6. ✅ 保持了原有功能 100% 不变

---

## 📦 部署到 Cloudflare Pages

### 方法 1: 通过 Git (推荐)

1. **初始化 Git 仓库并推送到 GitHub**
```bash
git init
git add .
git commit -m "冥想应用 - 孤松听雨"
git branch -M main
git remote add origin https://github.com/你的用户名/你的仓库名.git
git push -u origin main
```

2. **在 Cloudflare Pages 创建项目**
   - 访问：https://dash.cloudflare.com/
   - 进入 Pages
   - 点击 "Create a project"
   - 选择 "Connect to Git"
   - 授权并选择您的仓库

3. **配置构建设置**
   - **Framework preset**: Vite
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Node version**: 18 或更高

4. **点击 "Save and Deploy"**

---

### 方法 2: 直接上传 (更快)

1. **本地构建**
```bash
npm run build
```

2. **上传 dist 目录**
   - 访问 Cloudflare Pages
   - 选择 "Direct Upload"
   - 拖拽 `dist` 文件夹上传

---

## 🔧 构建命令参考

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

---

## 📁 当前项目结构

```
tingyu/
├── App.tsx                 # 🎯 主文件（All-in-One）
├── App-backup.tsx          # 📦 备份文件
├── index.tsx               # 入口文件
├── index.html              # HTML 模板
├── package.json            # 依赖配置
├── vite.config.ts          # Vite 配置
├── tsconfig.json           # TypeScript 配置
└── public/
    └── asset/
        ├── alipay.jpg      # 支付宝收款码
        └── wechat.jpg      # 微信收款码
```

---

## ✨ 功能特性（完全保留）

- ✅ 禅意水墨风格界面
- ✅ 点击古松开启冥想
- ✅ 雨声 + 风声音效
- ✅ 松树摇曳动画
- ✅ 禅语随机显示
- ✅ 右上角"随缘打赏"按钮
- ✅ 弹窗展示支付宝/微信收款码
- ✅ 玻璃拟态设计风格

---

## 🌐 环境变量（可选）

如果需要自定义域名或其他配置，可以在 Cloudflare Pages 设置中添加环境变量。

---

## 📝 注意事项

1. 确保 `public/asset/` 目录下的图片文件已上传
2. 构建时会自动包含 p5.js CDN 依赖
3. 所有功能均为客户端渲染，无需服务器

---

## 🎉 部署后测试

部署成功后，访问您的 Cloudflare Pages URL，测试以下功能：

- [ ] 页面正常加载
- [ ] 点击松树能开启冥想
- [ ] 雨声音效正常播放
- [ ] 右上角"随缘打赏"按钮可见
- [ ] 点击按钮能弹出收款码
- [ ] 收款码图片正常显示

---

**祝您部署顺利！🙏**
