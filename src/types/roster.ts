export type Gender = 'Male' | 'Female'

interface Person {
    dlc: string | null
    gender: Gender
    image: string
    name: string
    tags: string[]
    available: boolean
    wrestlersProfile?: string
}

export interface Wrestler extends Person {
    cardPerson: boolean
    category: string | null
    media: string
    weight: string
}

export interface Manager extends Person {
    media?: string
}

export type RosterMember = Wrestler | Manager

export interface TagOption {
    tag: string
    selected: boolean
}
