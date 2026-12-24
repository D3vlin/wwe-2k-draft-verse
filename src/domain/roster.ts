import type { Wrestler } from '@types-app/roster'

const REQUIRED_KEYS = ['dlc', 'cardPerson', 'gender', 'image', 'name', 'category', 'media', 'weight', 'tags', 'available']

// Checks that the keys are present, not the type of their values.
export const isValidWrestler = (value: unknown): value is Wrestler =>
    REQUIRED_KEYS.every((key) => Object.prototype.hasOwnProperty.call(value, key))

export const availableOnly = (roster: Wrestler[]) => roster.filter((wrestler) => wrestler.available === true)

export const applyTagFilter = (roster: Wrestler[], included: string[], excluded: string[]): Wrestler[] =>
    roster.map((wrestler) => {
        const matches = (tags: string[]) => tags.includes(wrestler.gender) || wrestler.tags.some((tag) => tags.includes(tag))

        return { ...wrestler, available: matches(included) && !matches(excluded) }
    })

export const shuffle = (roster: Wrestler[]) => [...roster].sort(() => 0.5 - Math.random())

// Deals wrestlers one at a time until every show is full or the roster runs out.
export const distribute = (roster: Wrestler[], totalShows: number, perShow: number) => {
    const remaining = [...roster]
    const shows: Wrestler[][] = Array.from({ length: totalShows }, () => [])
    let current = 0

    while (remaining.length > 0 && shows.some((show) => show.length < perShow)) {
        const wrestler = remaining.shift() as Wrestler

        if (shows[current].length < perShow) {
            shows[current].push(wrestler)
        } else {
            current++
            if (current >= totalShows) current = 0
            shows[current].push(wrestler)
        }
    }

    return { shows, remaining }
}

export const sortShow = (show: Wrestler[]) =>
    [...show].sort((a, b) => a.name.replace(/^"/, '').localeCompare(b.name.replace(/^"/, '')))

export const sortRoster = (roster: Wrestler[]) =>
    [...roster].sort((a, b) => a.name.replace(/["']/g, '').localeCompare(b.name.replace(/["']/g, '')))
