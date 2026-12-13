import { STATUSES } from './useCases.js'

// Dashboard numbers. Which rows count:
//   hours (total and by department): status "In use"
//   AI tools: every status except "Rejected"
//   status counts: all rows

const inUse = (rows) => rows.filter((row) => row.status === 'In use')

// Rounded so that sums such as 0.1 + 0.2 show as 0.3.
const round = (value) => Math.round(value * 100) / 100
const sumHours = (rows) => round(rows.reduce((sum, row) => sum + Number(row.hours_saved_per_week ?? 0), 0))

// Largest value first, then by name.
const byValue = (a, b) => b.value - a.value || a.name.localeCompare(b.name)

function groupBy(rows, nameOf) {
  const groups = new Map()
  for (const row of rows) {
    const name = nameOf(row) ?? 'Not set'
    groups.set(name, [...(groups.get(name) ?? []), row])
  }
  return [...groups]
}

export function totalHours(rows) {
  return sumHours(inUse(rows))
}

export function countByStatus(rows) {
  return STATUSES.map((status) => ({ name: status, value: rows.filter((row) => row.status === status).length }))
}

export function hoursByDepartment(rows) {
  return groupBy(inUse(rows), (row) => row.departments?.name)
    .map(([name, group]) => ({ name, value: sumHours(group) }))
    .sort(byValue)
}

export function toolUsage(rows) {
  const counted = rows.filter((row) => row.status !== 'Rejected')
  return groupBy(counted, (row) => row.ai_tool)
    .map(([name, group]) => ({ name, value: group.length }))
    .sort(byValue)
}
