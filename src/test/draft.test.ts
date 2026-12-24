import { describe, expect, it, vi } from 'vitest'
import { fireEvent } from '@testing-library/react'
import {
    availableRosterNames, cardOf, click, officialWrestlers, renderApp, sendToShow, shows, tag, toggleTag, wrestlerCount,
} from './app'

const total = officialWrestlers.length
const all = officialWrestlers.map((wrestler) => wrestler.name).sort()

const seededRandom = (seed: number) => () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
}

const setNumber = (id: string, value: string) => fireEvent.change(document.getElementById(id)!, { target: { value } })

describe('automatic draft', () => {
    it('fills three shows of ten with nobody repeated or lost', () => {
        vi.spyOn(Math, 'random').mockImplementation(seededRandom(7))
        renderApp()

        click('Auto Draft')

        const drafted = shows().flatMap((show) => show.names)
        expect(shows().map((show) => show.size)).toEqual([10, 10, 10])
        expect(new Set(drafted).size).toBe(30)
        expect([...drafted, ...availableRosterNames()].sort()).toEqual(all)
    })

    it('sorts each show by name', () => {
        vi.spyOn(Math, 'random').mockImplementation(seededRandom(11))
        renderApp()

        click('Auto Draft')

        for (const { names } of shows()) {
            expect(names).toEqual([...names].sort((a, b) => a.replace(/^"/, '').localeCompare(b.replace(/^"/, ''))))
        }
    })

    it('depends on chance', () => {
        const random = vi.spyOn(Math, 'random').mockImplementation(seededRandom(1))
        renderApp()
        click('Auto Draft')
        const one = shows().map((show) => show.names)

        random.mockImplementation(seededRandom(999))
        click('Reset Draft')
        click('Auto Draft')

        expect(shows().map((show) => show.names)).not.toEqual(one)
    })

    it('never drafts an excluded wrestler', () => {
        renderApp()
        toggleTag('Tags Excluded', tag.female)
        setNumber('wrestlers', '18')

        click('Auto Draft')

        const females = new Set(officialWrestlers.filter((w) => w.gender === 'Female').map((w) => w.name))
        const drafted = shows().flatMap((show) => show.names)
        expect(drafted).toHaveLength(54)
        expect(drafted.filter((name) => females.has(name))).toEqual([])
    })

    it('warns and does not draft when there are not enough wrestlers', () => {
        renderApp()
        setNumber('shows', '18')
        setNumber('wrestlers', '100')
        vi.mocked(alert).mockClear()

        click('Auto Draft')

        expect(alert).toHaveBeenCalledWith(expect.stringContaining(`contains ${total} members`))
        expect(shows()).toEqual([])
    })

    it.fails('restores the available count after a reset', () => {
        renderApp()
        click('Auto Draft')
        expect(availableRosterNames()).toHaveLength(total - 30)

        click('Reset Draft')

        expect(wrestlerCount()).toBe(total)
    })
})

describe('manual draft', () => {
    it('starts with two empty shows and everyone available', () => {
        renderApp()

        click('Manual Draft')

        expect(shows().map((show) => show.size)).toEqual([0, 0])
        expect(availableRosterNames().sort()).toEqual(all)
    })

    it('sends a wrestler to the active show', () => {
        renderApp()
        click('Manual Draft')
        const name = officialWrestlers[0].name

        sendToShow(name)

        expect(shows().map((show) => show.names)).toEqual([[name], []])
        expect(availableRosterNames()).not.toContain(name)
    })

    it('sends to another show after activating it', () => {
        renderApp()
        click('Manual Draft')
        const name = officialWrestlers[0].name

        shows()[1].activate()
        sendToShow(name)

        expect(shows().map((show) => show.names)).toEqual([[], [name]])
    })

    it('opens the information panel instead of excluding when a card is clicked', () => {
        renderApp()
        click('Manual Draft')

        fireEvent.click(cardOf(officialWrestlers[0].name))

        expect(availableRosterNames()).toHaveLength(total)
        expect(document.querySelector('.right-0.side-menu h3')!.textContent).toBe(officialWrestlers[0].name)
    })

    it('does not allow more than 18 shows', () => {
        renderApp()
        click('Manual Draft')

        for (let i = 0; i < 17; i++) click('Add Show')

        expect(shows()).toHaveLength(18)
        expect(alert).toHaveBeenCalledWith('18 show limit reached!')
    })
})
