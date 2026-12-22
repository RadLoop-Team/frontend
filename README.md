# <img src="public/logo.svg" width="40" height="40" align="absmiddle" alt=""> RadLoop 影迹 · 四端前端

医生核实报告原句并确认计划，护士签收任务和核对材料，患者查看安排并上传复查报告，管理员管理授权和查看推理状态。本仓用 React 和 TypeScript 实现四端界面，维护 HTTP 契约、Mock 与浏览器测试。

**[三仓协作与版本更新](https://github.com/RadLoop-Team/backend/blob/main/docs/team/README.md)** · [后端与联调](https://github.com/RadLoop-Team/backend#快速开始) · [AI 推理](https://github.com/RadLoop-Team/inference) · [OpenAPI](contracts/openapi.yaml)

## 本地开发

本仓公开，可直接克隆。准备 Node.js 24 和 npm，在新目录执行。

```bash
git clone https://github.com/RadLoop-Team/frontend.git
cd frontend
npm ci
npm run dev
```

打开[本机预览](http://127.0.0.1:15174/)，选择「演示体验」。Mock 使用浏览器内的模拟数据，无需数据库或模型。只用虚构资料。

## 与真实 API 联调

按 [backend 快速开始](https://github.com/RadLoop-Team/backend#快速开始)递归克隆并构建其中的 `frontend/`。正式前端通过同源 `/api/v1` 访问后端，不直连模型。联调用的是 backend 固定的提交，独立开发目录里的修改不会自动生效。

## 改动与验证

- 页面调用业务 Service。变更 [TypeScript 契约](src/contracts) 后执行 `npm run contract`，将生成的 OpenAPI 和验证用例一起提交。与后端协商兼容性，避免手改生成文件。
- 需要集成新界面时，待本仓 PR 通过 CI 并合入 `main`，再按[联动修改](https://github.com/RadLoop-Team/backend/blob/main/docs/team/README.md#联动修改)在 backend 提 PR 更新前端引用。
- 本仓 CI 执行下列检查。跨仓浏览器场景由 backend 在独立数据库中运行。

```bash
npx playwright install --with-deps --only-shell chromium
npm run check && npm test && npm run test:contract
npm run build && npm run test:production && npm run e2e
```

[原仓历史](https://github.com/sailtflores400-web/RadLoop/tree/93176eaca90788ae7c66d5c6ba8351510996028f/frontend) · [MIT](LICENSE) · [第三方声明](public/licenses/README.txt)
