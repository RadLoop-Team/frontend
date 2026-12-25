import { useState } from 'react'
import { Alert, Button, Form, Input, Modal } from '@arco-design/web-react'
import { IconIdcard, IconLock, IconMobile, IconSafe, IconUser } from '@arco-design/web-react/icon'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import AuthLayout from '@/layouts/AuthLayout'
import { authService } from '@/services'
import { normalizeError } from '@/api/errors'
import { client, useCountdown } from '@/hooks/data'
import { useSession } from '@/stores/session'
import type { Login as LoginBody } from '@/contracts/access'
type Fields = { name: string; phone: string; account: string; password: string; code: string }
export function privacy() {
  Modal.info({
    title: '隐私说明',
    content: (
      <div className="pre">
        影迹使用账号身份与医院档案绑定信息限制访问范围。请在本人设备上使用，离开时主动退出登录。如需帮助，请联系医院信息管理部门。
      </div>
    ),
    okText: '我知道了',
  })
}
export default function Login() {
  const navigate = useNavigate(),
    location = useLocation()
  const register = location.pathname === '/register'
  const [mode, setMode] = useState<'staff' | 'patient'>(
    register || location.search.includes('patient') ? 'patient' : 'staff',
  )
  const patient = mode === 'patient'
  const [form] = Form.useForm<Fields>()
  const [seconds, start] = useCountdown()
  const [demoCode, setDemoCode] = useState('')
  const [error, setError] = useState('')
  const expired = useSession((s) => s.expired)
  const submit = useMutation({
    mutationFn: (data: LoginBody | { name: string; phone: string; code: string }) =>
      'method' in data ? authService.login(data) : authService.register(data),
    onSuccess: (response) => {
      client.clear()
      useSession.getState().open(response.token)
      navigate('/', { replace: true })
    },
    onError: (e) => setError(normalizeError(e).message),
  })
  const send = useMutation({
    mutationFn: (phone: string) => authService.sendCode({ phone }),
    onSuccess: (data) => {
      setDemoCode(data.demoCode ?? '')
      start(data.retryAfter)
      setError('')
    },
    onError: (e) => setError(normalizeError(e).message),
  })
  function sendCode() {
    const phone = form.getFieldValue('phone')
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      setError('请先输入正确的 11 位手机号')
      return
    }
    send.mutate(phone)
  }
  const required = (label: string) => [{ required: true, message: '请输入' + label }]
  return (
    <AuthLayout>
      <h2>{register ? '患者注册' : '欢迎登录'}</h2>
      <p className="hint">
        {register
          ? '仅限虚构资料，核验后可绑定医生签发的档案。'
          : '仅限虚构资料，请勿输入真实账号或个人信息。'}
      </p>
      {!register && (
        <div className="auth-tabs">
          {(['staff', 'patient'] as const).map((key) => (
            <button
              key={key}
              className={mode === key ? 'active' : ''}
              aria-pressed={mode === key}
              onClick={() => {
                setMode(key)
                setError('')
                form.clearFields()
              }}
            >
              {key === 'staff' ? '医护及管理人员' : '患者登录'}
            </button>
          ))}
        </div>
      )}
      {expired && !error && <Alert type="warning" content="登录会话已过期，请重新登录" />}
      {error && <Alert type="error" content={error} closable onClose={() => setError('')} />}
      <Form
        form={form}
        layout="vertical"
        size="large"
        requiredSymbol={false}
        onSubmit={(v: Fields) => {
          setError('')
          if (register) submit.mutate({ name: v.name, phone: v.phone, code: v.code })
          else if (patient) submit.mutate({ method: 'SMS', phone: v.phone, code: v.code })
          else submit.mutate({ method: 'PASSWORD', account: v.account.trim(), password: v.password })
        }}
      >
        {register && (
          <Form.Item label="患者姓名" field="name" rules={required('姓名')}>
            <Input prefix={<IconIdcard />} placeholder="请输入档案上的姓名" maxLength={80} />
          </Form.Item>
        )}
        {patient ? (
          <>
            <Form.Item
              label="手机号"
              field="phone"
              rules={[{ required: true, match: /^1[3-9]\d{9}$/, message: '请输入正确的 11 位手机号' }]}
            >
              <Input
                prefix={<IconMobile />}
                inputMode="tel"
                autoComplete="tel"
                maxLength={11}
                placeholder="请输入手机号"
              />
            </Form.Item>
            <Form.Item
              label="短信验证码"
              field="code"
              rules={[{ required: true, match: /^\d{6}$/, message: '请输入 6 位验证码' }]}
              extra={demoCode ? <span className="teal">隔离核验码　{demoCode}</span> : undefined}
            >
              <Input
                prefix={<IconSafe />}
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="请输入验证码"
                suffix={
                  <Button
                    type="text"
                    size="small"
                    loading={send.isPending}
                    disabled={seconds > 0}
                    onClick={sendCode}
                  >
                    {seconds ? seconds + ' 秒后重发' : '获取验证码'}
                  </Button>
                }
              />
            </Form.Item>
          </>
        ) : (
          <>
            <Form.Item label="员工账号" field="account" rules={required('员工账号')}>
              <Input
                prefix={<IconUser />}
                allowClear
                autoComplete="username"
                placeholder="请输入员工账号"
              />
            </Form.Item>
            <Form.Item label="密码" field="password" rules={required('密码')}>
              <Input.Password
                prefix={<IconLock />}
                autoComplete="current-password"
                placeholder="请输入密码"
              />
            </Form.Item>
          </>
        )}
        <div className="between auth-tools small">
          <span className="soft">{patient ? '使用手机号验证身份' : '仅限已授权的员工账号'}</span>
          {patient ? (
            register ? (
              <Link to="/login?patient">已有账号，去登录</Link>
            ) : (
              <Link to="/register">患者注册</Link>
            )
          ) : (
            <button
              type="button"
              className="text-link"
              onClick={() =>
                Modal.info({
                  title: '忘记密码',
                  content:
                    '请联系医院系统管理员核实员工身份并重置密码。使用临时密码登录后，请立即设置新密码。',
                  okText: '我知道了',
                })
              }
            >
              忘记密码？
            </button>
          )}
        </div>
        <Button className="login-btn" loading={submit.isPending} htmlType="submit" long type="primary">
          {register ? '注册并绑定档案' : '登录'}
        </Button>
      </Form>
      <div className="privacy">
        <IconSafe /> {register ? '注册' : '登录'}即表示您已阅读并同意
        <button className="text-link" onClick={privacy}>
          《隐私说明》
        </button>
      </div>
    </AuthLayout>
  )
}
