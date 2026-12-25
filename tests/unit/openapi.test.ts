import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { parse } from 'yaml'
import { httpApi } from '../../src/contracts/phase2'

it('生成契约只包含真实 HTTP 操作，且与 httpApi 对齐', () => {
  const spec = parse(readFileSync('contracts/openapi.yaml', 'utf8')) as {
    paths: Record<string, Record<string, { operationId: string; 'x-mock-only'?: boolean }>>
  }
  const documented = new Set<string>()
  for (const methods of Object.values(spec.paths)) {
    for (const op of Object.values(methods)) {
      expect(op['x-mock-only']).toBeUndefined()
      documented.add(op.operationId)
    }
  }
  expect([...documented].sort()).toEqual(Object.keys(httpApi).sort())
  expect(documented.size).toBe(145)
})
