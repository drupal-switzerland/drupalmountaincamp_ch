import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { computed } from 'vue'
import createAdapter from '#blokkli-build/edit-adapter'
import { operationVariables } from '#nuxt-graphql-middleware/operation-variables'

// GraphQL ignores a variable that the operation does not declare, without an
// error. The build compares the operations with the schema, but not the
// variables that the editor's adapter sends with them.
const { query, mutation } = vi.hoisted(() => ({
  query: vi.fn(),
  mutation: vi.fn(),
}))

mockNuxtImport('useGraphqlQuery', () => query)
mockNuxtImport('useGraphqlMutation', () => mutation)

// The adapter adds it to every mutation on a page; only some declare it.
const CONTEXT_VARIABLE = 'entityBundle'

const PAGE_UUID = 'page-uuid'
const BLOCK_UUID = 'block-uuid'
const HOST = { type: 'node', uuid: PAGE_UUID, fieldName: 'field_paragraphs' }

// The generated types leave out some methods that the adapter defines.
type Adapter = Record<string, (argument?: unknown) => Promise<unknown>>

async function callAdapter(method: string, argument?: unknown) {
  const adapter = (await createAdapter(
    computed(() => ({
      entityType: 'node',
      entityBundle: 'page',
      entityUuid: PAGE_UUID,
      language: 'en',
    })),
  )) as unknown as Adapter
  await adapter[method]!(argument)
}

const PUBLISH_OPTIONS = {
  hostEntityType: 'node',
  hostEntityUuid: PAGE_UUID,
  closeAfterPublish: true,
  publishIfUnpublished: true,
  revisionLogMessage: 'Log message',
}

describe('blökkli adapter', () => {
  beforeEach(() => {
    query.mockReset().mockResolvedValue({ data: { urlPrefixes: [] } })
    mutation
      .mockReset()
      .mockResolvedValue({ data: { state: { action: { success: true } } } })
  })

  it('publishes a draft in the language of the page', async () => {
    await callAdapter('publish', PUBLISH_OPTIONS)

    expect(mutation).toHaveBeenCalledExactlyOnceWith('pbPublish', {
      entityType: 'NODE',
      entityUuid: PAGE_UUID,
      createNewState: false,
      languages: ['en'],
      revisionLogMessage: 'Log message',
    })
  })

  it('publishes changes without changing the status of the page', async () => {
    await callAdapter('publish', {
      ...PUBLISH_OPTIONS,
      publishIfUnpublished: false,
    })

    expect(mutation).toHaveBeenCalledExactlyOnceWith(
      'pbPublish',
      expect.objectContaining({ languages: [] }),
    )
  })

  it.each([
    ['publish', PUBLISH_OPTIONS],
    ['addNewBlock', { bundle: 'text', host: HOST, afterUuid: BLOCK_UUID }],
    [
      'moveMultipleBlocks',
      { uuids: [BLOCK_UUID], host: HOST, afterUuid: BLOCK_UUID },
    ],
    ['deleteBlocks', [BLOCK_UUID]],
    ['setHistoryIndex', 0],
    ['revertAllChanges', undefined],
    ['takeOwnership', undefined],
    ['updateOptions', [{ uuid: BLOCK_UUID, key: 'spacing', value: 'small' }]],
  ])(
    '%s sends only variables that its mutation declares',
    async (method, argument) => {
      await callAdapter(method, argument)

      expect(mutation).toHaveBeenCalledOnce()
      const [name, variables] = mutation.mock.calls[0]!
      const declared: readonly string[] =
        operationVariables[name as keyof typeof operationVariables]
      const undeclared = Object.keys(variables).filter(
        (variable) =>
          variable !== CONTEXT_VARIABLE && !declared.includes(variable),
      )
      expect(undeclared).toEqual([])
    },
  )
})
