import path from 'path'
import { promises as fsp } from 'fs'
import { describe, it, expect } from 'vitest'
import { glob } from 'glob'
import * as ts from 'typescript'
import { parse as parseSfc } from '@vue/compiler-sfc'

// Parse a Vue SFC and check if the component's script calls the given function at least once.
function functionIsCalledAtLeastOnce(
  vueFileContents: string,
  functionName: string,
): boolean {
  const result = parseSfc(vueFileContents)
  const script = result.descriptor.scriptSetup?.content
  if (!script) {
    return false
  }
  const sourceFile = ts.createSourceFile(
    'temp.ts',
    script,
    ts.ScriptTarget.ES2015,
    true,
  )

  let isCalled = false

  function visit(node: ts.Node) {
    if (
      ts.isCallExpression(node) &&
      node.expression.getText(sourceFile) === functionName
    ) {
      isCalled = true
    }

    if (!isCalled) {
      ts.forEachChild(node, visit)
    }
  }

  ts.forEachChild(sourceFile, visit)

  return isCalled
}

// Pages whose content is in the code: Drupal has no route for them.
const STATIC_PAGES = ['media-kit/index.vue']

const isStaticPage = (filePath: string) =>
  STATIC_PAGES.some((page) => filePath.endsWith(page))

describe('The Nuxt page component', async () => {
  const pageComponentFiles = await glob(
    path.resolve(__dirname, './../**/*.vue'),
    {
      ignore: [path.resolve(__dirname, './../blokkli/**/*.vue')],
    },
  ).then((pageFilePaths) => {
    return Promise.all(
      pageFilePaths.map((filePath) => {
        return fsp.readFile(filePath, { encoding: 'utf8' }).then((content) => {
          return {
            filePath,
            content,
          }
        })
      }),
    )
  })

  it('finds the page components', () => {
    expect(pageComponentFiles.length).toBeGreaterThan(0)
  })

  pageComponentFiles.forEach(({ filePath, content }) => {
    it.skipIf(isStaticPage(filePath))(
      `"${filePath}" should call useDrupalRoute()`,
      () => {
        expect(functionIsCalledAtLeastOnce(content, 'useDrupalRoute')).toEqual(
          true,
        )
      },
    )
    it(`"${filePath}" should call setBreadcrumbLinksFromRoute()`, () => {
      expect(
        functionIsCalledAtLeastOnce(content, 'setBreadcrumbLinksFromRoute') ||
          functionIsCalledAtLeastOnce(content, 'setBreadcrumbLinks'),
      ).toEqual(true)
    })
    it(`"${filePath}" should call setPageHasHero()`, () => {
      expect(functionIsCalledAtLeastOnce(content, 'setPageHasHero')).toEqual(
        true,
      )
    })
  })
})
