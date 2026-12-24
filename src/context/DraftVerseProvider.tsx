import { useEffect, useState, type ChangeEvent, type ReactNode } from 'react'
import { ManagersWwe2k24 } from '@constants/managersWwe2k24'
import { RosterWwe2k24 } from '@constants/rosterWwe2k24'
import { availableOnly, distribute, isValidWrestler, shuffle, sortRoster, sortShow } from '@domain/roster'
import type { Manager, RosterMember, Wrestler } from '@types-app/roster'
import { DraftVerseContext, type NumberValue } from './DraftVerseContext'

export const DraftVerseProvider = ({ children }: { children: ReactNode }) => {
    const [rosterWwe2k24, setRosterWwe2k24] = useState([...RosterWwe2k24])
    const [showWrestlerInfo, setShowWrestlerInfo] = useState(false)
    const [managersWwe2k24, setManagersWwe2k24] = useState([...ManagersWwe2k24])
    const [wrestlerInfo, setWrestlerInfo] = useState<RosterMember | null>(null)
    const [showCurrentRoster, setShowCurrentRoster] = useState(true)
    const [customRoster, setCustomRoster] = useState<Wrestler[]>([])
    const [customManagers, setCustomManagers] = useState<Manager[]>([])
    const [filteredRoster, setFilteredRoster] = useState<Wrestler[]>([...rosterWwe2k24, ...customRoster])
    const [totalShows, setTotalShows] = useState<NumberValue>(3)
    const [wrestlersPerShow, setWrestlersPerShow] = useState<NumberValue>(10)
    const [shows, setShows] = useState<Wrestler[][]>([])
    const [activeShow, setActiveShow] = useState(0)

    const getAvailableRoster = () => availableOnly([...rosterWwe2k24, ...customRoster])

    const validMemberPerShow = (members: NumberValue = wrestlersPerShow, showCount: NumberValue = totalShows) => {
        const available = getAvailableRoster()
        const required = Number(members) * Number(showCount)

        if (required > available.length) {
            alert(`Your current roster contains ${available.length} members, your settings require at least ${required} members`)
            return false
        }

        return true
    }

    const handleSetTotalShows = (total: NumberValue) => {
        setTotalShows(Number(total) > 18 ? 18 : Number(total) < 1 ? 1 : total)
        validMemberPerShow(undefined, total)
    }

    const handleSetWrestlersPerShow = (total: NumberValue) => {
        setWrestlersPerShow(total)
        validMemberPerShow(total)
    }

    useEffect(() => { setFilteredRoster(availableOnly([...rosterWwe2k24, ...customRoster])) }, [rosterWwe2k24, customRoster])

    const draft = (roster: Wrestler[], newShows: Wrestler[][]) => {
        setFilteredRoster(sortRoster(roster))
        setShows(newShows)
        setActiveShow(0)
        setShowWrestlerInfo(false)
        setShowCurrentRoster(false)
    }

    const autoDraft = () => {
        if (validMemberPerShow()) {
            const { shows: newShows, remaining } = distribute(shuffle(getAvailableRoster()), Number(totalShows), Number(wrestlersPerShow))

            draft(remaining, newShows.map(sortShow))
        }
    }

    const manualDraft = () => {
        draft(getAvailableRoster(), Array.from({ length: 2 }, () => []))
    }

    const addShow = () => {
        if (shows.length < 18) {
            setShows([...shows, []])
        } else {
            alert('18 show limit reached!')
        }
    }

    const sendToShow = () => {
        const index = filteredRoster.findIndex((item) => item.image === wrestlerInfo?.image)

        if (index !== -1) {
            const wrestler = filteredRoster[index]

            setShows((previous) => previous.map((show, i) => (i === activeShow ? [...show, wrestler] : show)))
            setFilteredRoster(filteredRoster.filter((_, i) => i !== index))
        }

        setShowWrestlerInfo(false)
    }

    const exportCustomRoster = () => {
        const blob = new Blob([JSON.stringify(customRoster, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)

        const link = document.createElement('a')
        link.href = url
        link.download = 'custom_roster.json'
        link.click()

        URL.revokeObjectURL(url)
    }

    const importCustomRoster = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (!file) return

        if (file.type === 'application/json' || file.name.endsWith('.json')) {
            const reader = new FileReader()

            reader.onload = () => {
                try {
                    const imported: unknown = JSON.parse(reader.result as string)

                    if (Array.isArray(imported) && imported.every(isValidWrestler)) {
                        setCustomRoster(imported)
                    } else {
                        alert('Invalid roster format.')
                    }
                } catch (error) {
                    alert('Error reading the file.' + error)
                }
            }

            reader.readAsText(file)
        } else {
            alert('Please select a valid JSON file.')
        }
    }

    return (
        <DraftVerseContext.Provider value={{
            showCurrentRoster, setShowCurrentRoster,
            showWrestlerInfo, setShowWrestlerInfo,
            wrestlerInfo, setWrestlerInfo,
            customRoster, setCustomRoster,
            customManagers, setCustomManagers,
            totalShows, handleSetTotalShows,
            wrestlersPerShow, handleSetWrestlersPerShow,
            managersWwe2k24, setManagersWwe2k24,
            rosterWwe2k24, setRosterWwe2k24, filteredRoster,
            autoDraft, manualDraft, shows,
            exportCustomRoster, importCustomRoster,
            activeShow, setActiveShow, addShow, sendToShow,
        }}>
            {children}
        </DraftVerseContext.Provider>
    )
}
