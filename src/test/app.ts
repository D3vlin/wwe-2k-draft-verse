// Drives the application through what is on screen.
import { createElement } from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import App from '../App'
import { ManagersWwe2k24 } from '@constants/managersWwe2k24'
import { RosterWwe2k24 } from '@constants/rosterWwe2k24'

export const officialWrestlers = RosterWwe2k24
export const officialManagers = ManagersWwe2k24

export const renderApp = () => render(createElement(App))

export const click = (text: string) => fireEvent.click(screen.getByText(text, { selector: 'button' }))

const section = (title: RegExp) => screen.getByText(title, { selector: 'h2' }).parentElement!.parentElement!

const namesIn = (element: Element) => [...element.querySelectorAll('article p span')].map((span) => span.textContent!)

export const currentRosterNames = () => namesIn(section(/Current Roster/))
export const customRosterNames = () => namesIn(section(/Your Custom Roster/))
export const availableRosterNames = () => namesIn(section(/Your Available Roster/))

export const cardOf = (name: string) => screen.getAllByText(name, { selector: 'article p span' })[0].closest('article')!

const count = (label: string) => {
    const pattern = new RegExp(`^${label} \\d+$`)
    const element = screen.getByText((_, node) => node?.tagName === 'SPAN' && pattern.test(node.textContent ?? ''))
    return Number(element.textContent!.split(' ').pop())
}

export const wrestlerCount = () => count('Wrestlers')
export const filteredCount = () => count('Filtered Roster')

export const toggleTag = (group: string, index: number) => fireEvent.click(document.getElementById(`${group}-${index}`)!)

export const tag = { custom: 0, male: 1, female: 2 }

export const addCustomWrestler = (name: string, media = '80') => {
    click('Add Custom Wrestler')
    fireEvent.change(screen.getByLabelText('Name:'), { target: { value: name } })
    fireEvent.change(screen.getByLabelText('Media:'), { target: { value: media } })
    click('Add')
}

export const importFile = async (content: string, settled: () => void) => {
    const file = new File([content], 'custom_roster.json', { type: 'application/json' })
    fireEvent.change(document.getElementById('file-input')!, { target: { files: [file] } })
    await waitFor(settled)
}

export const shows = () =>
    screen.queryAllByText(/^Roster Size/, { selector: 'h3' }).map((heading) => {
        const element = heading.parentElement!.parentElement!
        return {
            size: Number(heading.textContent!.replace('Roster Size', '')),
            names: namesIn(element),
            activate: () => fireEvent.click(element.querySelector(':scope > .absolute')!),
        }
    })

export const sendToShow = (name: string) => {
    fireEvent.click(cardOf(name).querySelector('.bg-blue-600')!)
    fireEvent.click(screen.getByText(/^Send To Show/, { selector: 'button' }))
}
