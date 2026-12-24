import { createContext, type ChangeEvent, type Dispatch, type SetStateAction } from 'react'
import type { Manager, RosterMember, Wrestler } from '@types-app/roster'

// A number input reports its value as text.
export type NumberValue = number | string

export interface DraftVerse {
    showCurrentRoster: boolean
    setShowCurrentRoster: Dispatch<SetStateAction<boolean>>
    showWrestlerInfo: boolean
    setShowWrestlerInfo: Dispatch<SetStateAction<boolean>>
    wrestlerInfo: RosterMember | null
    setWrestlerInfo: Dispatch<SetStateAction<RosterMember | null>>
    customRoster: Wrestler[]
    setCustomRoster: Dispatch<SetStateAction<Wrestler[]>>
    customManagers: Manager[]
    setCustomManagers: Dispatch<SetStateAction<Manager[]>>
    totalShows: NumberValue
    handleSetTotalShows: (total: NumberValue) => void
    wrestlersPerShow: NumberValue
    handleSetWrestlersPerShow: (total: NumberValue) => void
    managersWwe2k24: Manager[]
    setManagersWwe2k24: Dispatch<SetStateAction<Manager[]>>
    rosterWwe2k24: Wrestler[]
    setRosterWwe2k24: Dispatch<SetStateAction<Wrestler[]>>
    filteredRoster: Wrestler[]
    autoDraft: () => void
    manualDraft: () => void
    shows: Wrestler[][]
    exportCustomRoster: () => void
    importCustomRoster: (event: ChangeEvent<HTMLInputElement>) => void
    activeShow: number
    setActiveShow: Dispatch<SetStateAction<number>>
    addShow: () => void
    sendToShow: () => void
}

export const DraftVerseContext = createContext<DraftVerse | null>(null)
