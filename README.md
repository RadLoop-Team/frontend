# RadLoop 影迹 · 前端

医生对照影像报告原文并确认计划，护士签收和追踪，患者查看安排、提交复查材料，管理员核对权限及推理状态。此仓维护四端界面、HTTP 契约、Mock 和浏览器测试。只使用虚构资料。

[后端与三仓联调](https://github.com/RadLoop-Team/backend) · [AI 推理](https://github.com/RadLoop-Team/inference) · [OpenAPI](contracts/openapi.yaml)

## 本地开发

使用 Node.js 24 和已授权的 GitHub 账号。以下命令在全新目录执行。

```bash
git clone https://github.com/RadLoop-Team/frontend.git
cd frontend
npm ci
npm run dev
```

打开 [本机预览](http://127.0.0.1:15174/) 选择「演示体验」。默认使用模拟数据，无需 PostgreSQL 或 GPU。正式构建通过同源 /api/v1 调用后端，不直接访问模型。

## 改动与验证

- 页面调用业务 Service。变更 [TypeScript 契约](src/contracts) 后执行 `npm run contract`，将生成的 OpenAPI 和验证用例一起提交。与后端协商兼容性，避免手改生成文件。
- 在本仓从 main 新建工作分支并提交 PR。通过后在 [backend 联调 PR](https://github.com/RadLoop-Team/backend/blob/main/docs/team/README.md) 固定前端提交，验证真实接口和权限。
- 本仓 CI 执行下列检查。跨仓浏览器场景由 backend 在独立数据库中运行。

```bash
npx playwright install --with-deps --only-shell chromium
npm run check && npm test && npm run test:contract
npm run build && npm run test:production && npm run e2e
```

[原仓历史](https://github.com/sailtflores400-web/RadLoop/tree/93176eaca90788ae7c66d5c6ba8351510996028f/frontend) · [MIT](LICENSE) · [第三方声明](public/licenses/README.txt)
