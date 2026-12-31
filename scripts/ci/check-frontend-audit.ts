#!/usr/bin/env bun
// Runs `bun audit` on the frontend and compares the result with
// scripts/ci/frontend-audit-known.json. Fails when the two differ:
//   - an advisory, a package that requires an affected version, or a direct
//     dependency that leads to one is not in the file;
//   - an entry of the file no longer applies and has to be removed.
// Also fails when the audit cannot run.
//
// The file is for advisories that cannot be fixed yet, because at least one
// package that requires the affected version does not allow a fixed one.
//
// Reads package.json and bun.lock only, no install. Needs bun.
//
// Usage: scripts/ci/check-frontend-audit.ts [frontend directory] [known file]
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const ROOT_DIR = resolve(import.meta.dir, '../..')
const FRONTEND_DIR = resolve(Bun.argv[2] ?? join(ROOT_DIR, 'frontend'))
const KNOWN_FILE = resolve(
  Bun.argv[3] ?? join(ROOT_DIR, 'scripts/ci/frontend-audit-known.json'),
)
const PROJECT = 'package.json'

type Advisory = {
  url: string
  title: string
  severity: string
  vulnerable_versions: string
}
type Audit = Record<string, Advisory[]>
type Dependencies = Record<string, string>
type Manifest = {
  dependencies?: Dependencies
  devDependencies?: Dependencies
  optionalDependencies?: Dependencies
  peerDependencies?: Dependencies
}
type Lockfile = {
  workspaces: Record<string, Manifest>
  packages: Record<string, [string, ...unknown[]]>
}
type Finding = {
  advisories: string[]
  requiredBy: string[]
  directDependencies: string[]
}
type Findings = Record<string, Finding>

const FIELDS = ['advisories', 'requiredBy', 'directDependencies'] as const

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const unique = (values: string[]) => [...new Set(values)].sort()

const advisoryId = (advisory: Advisory) => {
  const id = advisory.url.split('/').pop()
  if (!id) {
    throw new Error(`Advisory without an ID: ${advisory.title}`)
  }
  return id
}

// bun audit exits 1 for advisories and for a failed request. Only a completed
// audit prints a JSON object.
function readAudit(): Audit {
  const { stdout, stderr } = Bun.spawnSync(['bun', 'audit', '--json'], {
    cwd: FRONTEND_DIR,
  })
  try {
    const report = JSON.parse(stdout.toString())
    if (isObject(report)) {
      return report as Audit
    }
  } catch {
    // Reported below with the output of bun.
  }
  throw new Error(`bun audit did not complete.\n${stderr.toString()}`)
}

const namesIn = (manifest: Manifest) =>
  Object.keys({
    ...manifest.dependencies,
    ...manifest.devDependencies,
    ...manifest.optionalDependencies,
    ...manifest.peerDependencies,
  })

const splitSpec = (spec: string) => {
  const at = spec.indexOf('@', 1)
  return { name: spec.slice(0, at), version: spec.slice(at + 1) }
}

/** "a/@b/c/d" is package d inside @b/c inside a. */
const pathSegments = (key: string) => key.match(/@[^/]+\/[^/]+|[^/]+/g) ?? []

/** The lockfile entry a package gets for a dependency, nearest first. */
function resolveDependency(lock: Lockfile, from: string, name: string) {
  const segments = pathSegments(from)
  for (let depth = segments.length; depth >= 0; depth--) {
    const key = [...segments.slice(0, depth), name].join('/')
    if (key in lock.packages) {
      return key
    }
  }
}

/** Lockfile entry to the entries that require it. */
function requirersByEntry(lock: Lockfile) {
  const requirers = new Map<string, Set<string>>()
  const add = (from: string, manifest: Manifest, path: string) => {
    for (const name of namesIn(manifest)) {
      const target = resolveDependency(lock, path, name)
      if (target) {
        requirers.set(target, (requirers.get(target) ?? new Set()).add(from))
      }
    }
  }
  for (const manifest of Object.values(lock.workspaces)) {
    add(PROJECT, manifest, '')
  }
  for (const [key, entry] of Object.entries(lock.packages)) {
    add(key, entry.find(isObject) ?? {}, key)
  }
  return requirers
}

function directDependenciesOf(
  entry: string,
  requirers: Map<string, Set<string>>,
) {
  const direct: string[] = []
  const seen = new Set([entry])
  const queue = [entry]
  for (const key of queue) {
    for (const requirer of requirers.get(key) ?? []) {
      if (requirer === PROJECT) {
        direct.push(key)
      } else if (!seen.has(requirer)) {
        seen.add(requirer)
        queue.push(requirer)
      }
    }
  }
  return direct
}

function collectFindings(audit: Audit, lock: Lockfile): Findings {
  const requirers = requirersByEntry(lock)
  const nameOf = (key: string) =>
    key === PROJECT ? PROJECT : splitSpec(lock.packages[key]![0]).name

  return Object.fromEntries(
    Object.entries(audit).map(([name, advisories]) => {
      const affected = Object.entries(lock.packages)
        .filter(([, [spec]]) => {
          const found = splitSpec(spec)
          return (
            found.name === name &&
            advisories.some((advisory) =>
              Bun.semver.satisfies(found.version, advisory.vulnerable_versions),
            )
          )
        })
        .map(([key]) => key)
      if (affected.length === 0) {
        throw new Error(`No affected version of ${name} found in bun.lock.`)
      }
      return [
        name,
        {
          advisories: unique(advisories.map(advisoryId)),
          requiredBy: unique(
            affected.flatMap((key) =>
              [...(requirers.get(key) ?? [])].map(nameOf),
            ),
          ),
          directDependencies: unique(
            affected.flatMap((key) =>
              directDependenciesOf(key, requirers).map(nameOf),
            ),
          ),
        },
      ]
    }),
  )
}

/** Entries of `left` that `right` does not have, one line each. */
const missingFrom = (left: Findings, right: Findings) =>
  Object.entries(left).flatMap(([name, finding]) =>
    FIELDS.flatMap((field) =>
      finding[field]
        .filter((value) => !right[name]?.[field].includes(value))
        .map((value) => ({ name, field, value })),
    ),
  )

function main() {
  const audit = readAudit()
  const lock = Bun.JSONC.parse(
    readFileSync(join(FRONTEND_DIR, 'bun.lock'), 'utf8'),
  ) as Lockfile
  const known = JSON.parse(readFileSync(KNOWN_FILE, 'utf8')) as Findings
  const found = collectFindings(audit, lock)

  const details = new Map(
    Object.values(audit)
      .flat()
      .map((advisory) => [
        advisoryId(advisory),
        ` (${advisory.severity}) ${advisory.title}`,
      ]),
  )
  const added = missingFrom(found, known)
  const outdated = missingFrom(known, found)

  for (const { name, field, value } of added) {
    console.log(`New: ${name} ${field} ${value}${details.get(value) ?? ''}`)
  }
  for (const { name, field, value } of outdated) {
    console.log(`Outdated, remove: ${name} ${field} ${value}`)
  }
  console.log(`${added.length} new, ${outdated.length} outdated.`)
  return added.length + outdated.length === 0
}

try {
  process.exitCode = main() ? 0 : 1
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
