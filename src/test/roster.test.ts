import { describe, expect, it, vi } from 'vitest'
import { fireEvent, screen } from '@testing-library/react'
import {
    addCustomWrestler, cardOf, click, currentRosterNames, customRosterNames, filteredCount, importFile,
    officialManagers, officialWrestlers, renderApp, tag, toggleTag, wrestlerCount,
} from './app'

const total = officialWrestlers.length
const males = officialWrestlers.filter((wrestler) => wrestler.gender === 'Male').length
const females = officialWrestlers.filter((wrestler) => wrestler.gender === 'Female').length
const first = officialWrestlers[0].name

const customWrestler = {
    dlc: null, cardPerson: false, gender: 'Male', image: './Images/RosterWwe2k24/customWrestler.webp',
    name: 'Imported Star', category: 'High Flyer', media: '90', weight: 'Light Heavyweight',
    tags: ['Custom'], available: true,
}

const readBlob = (blob: Blob) => new Promise<string>((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.readAsText(blob)
})

describe('roster', () => {
    it('shows the whole official roster with its total', () => {
        renderApp()

        expect(screen.getByText(`WWE 2K24 Current Roster: ${total + officialManagers.length}`)).toBeTruthy()
        expect(currentRosterNames()).toEqual([...officialWrestlers, ...officialManagers].map((item) => item.name))
        expect(wrestlerCount()).toBe(total)
    })

    it('excludes and restores an official wrestler when its card is clicked', () => {
        renderApp()

        fireEvent.click(cardOf(first))
        expect(wrestlerCount()).toBe(total - 1)

        fireEvent.click(cardOf(first))
        expect(wrestlerCount()).toBe(total)
    })

    it('filters by gender with the included tags', () => {
        renderApp()

        toggleTag('Tags Included', tag.male)
        expect(filteredCount()).toBe(females)

        toggleTag('Tags Included', tag.male)
        toggleTag('Tags Included', tag.female)
        expect(filteredCount()).toBe(males)
    })

    it('filters by gender with the excluded tags', () => {
        renderApp()

        toggleTag('Tags Excluded', tag.female)
        expect(filteredCount()).toBe(males)

        toggleTag('Tags Excluded', tag.female)
        expect(filteredCount()).toBe(total)
    })

    it('adds a custom wrestler', () => {
        renderApp()

        addCustomWrestler('My Wrestler')

        expect(customRosterNames()).toEqual(['My Wrestler'])
        expect(wrestlerCount()).toBe(total + 1)
    })

    it('deletes a custom wrestler', () => {
        renderApp()
        addCustomWrestler('Stays')
        addCustomWrestler('Leaves')

        fireEvent.click(cardOf('Leaves').querySelector('.bg-red-600')!)

        expect(customRosterNames()).toEqual(['Stays'])
        expect(wrestlerCount()).toBe(total + 1)
    })

    it('exports the custom roster as JSON', async () => {
        const createObjectURL = vi.fn((_blob: Blob) => 'blob:roster')
        vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() }))
        const downloads: string[] = []
        vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
            downloads.push(this.download)
        })
        renderApp()
        addCustomWrestler('My Wrestler', '77')

        click('Export Custom Roster')

        expect(downloads).toEqual(['custom_roster.json'])
        const exported = JSON.parse(await readBlob(createObjectURL.mock.calls[0][0]))
        expect(exported).toEqual([expect.objectContaining({ name: 'My Wrestler', media: '77', tags: ['Custom'] })])
    })

    it('imports a valid custom roster', async () => {
        renderApp()

        await importFile(JSON.stringify([customWrestler]), () => {
            expect(customRosterNames()).toEqual(['Imported Star'])
            expect(wrestlerCount()).toBe(total + 1)
        })
    })

    it('rejects a file with missing fields', async () => {
        renderApp()

        await importFile(JSON.stringify([{ name: 'Incomplete' }]), () => expect(alert).toHaveBeenCalledWith('Invalid roster format.'))

        expect(customRosterNames()).toEqual([])
    })

    it('rejects a file that is not JSON', async () => {
        renderApp()

        await importFile('not json', () => expect(alert).toHaveBeenCalledWith(expect.stringMatching(/^Error reading the file\./)))

        expect(customRosterNames()).toEqual([])
    })

    it.fails('keeps a manual exclusion after a filter changes', () => {
        renderApp()
        fireEvent.click(cardOf(first))
        expect(wrestlerCount()).toBe(total - 1)

        toggleTag('Tags Included', tag.female)
        toggleTag('Tags Included', tag.female)

        expect(wrestlerCount()).toBe(total - 1)
    })
})
