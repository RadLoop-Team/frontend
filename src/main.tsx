import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { ConfigProvider, Result, Button } from '@arco-design/web-react'
import zhCN from '@arco-design/web-react/es/locale/zh-CN'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import '@arco-design/web-react/dist/css/arco.css'
import './styles/theme.css'
import './styles/staff.css'
import './styles/business.css'
import { client } from './hooks/data'
import App from './App'
import { Boundary, Loading } from './pages/exception/Exception'

dayjs.locale('zh-cn')
const root = createRoot(document.getElementById('root')!)
async function start() {
  root.render(<Loading />)
  if ('serviceWorker' in navigator) {
    // Drop leftover phase-1 mock workers if this origin previously ran the demo.
    const previous = await navigator.serviceWorker.getRegistration('/').catch(() => undefined)
    const worker = previous?.active ?? previous?.waiting ?? previous?.installing
    if (worker && new URL(worker.scriptURL).pathname === '/mockServiceWorker.js')
      await previous?.unregister()
  }
  root.render(
    <ConfigProvider
      locale={zhCN}
      theme={{ primaryColor: '#0F766E', primaryColorHover: '#115E59' }}
      componentConfig={{
        Card: { bordered: false },
        Table: { border: false },
        Modal: { maskClosable: false },
      }}
    >
      <QueryClientProvider client={client}>
        <BrowserRouter>
          <Boundary>
            <App />
          </Boundary>
        </BrowserRouter>
      </QueryClientProvider>
    </ConfigProvider>,
  )
}
start().catch((error) => {
  console.error(error)
  root.render(
    <Result
      status="500"
      title="服务初始化失败"
      subTitle="请检查浏览器对本地存储和 Service Worker 的支持。"
      extra={<Button onClick={() => location.reload()}>重新加载</Button>}
    />,
  )
})
