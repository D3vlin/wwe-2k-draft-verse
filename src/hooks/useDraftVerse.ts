import { useContext } from 'react'
import { DraftVerseContext } from '@context/DraftVerseContext'

export const useDraftVerse = () => {
    const context = useContext(DraftVerseContext)
    if (!context) throw new Error('useDraftVerse must be used inside DraftVerseProvider')
    return context
}
