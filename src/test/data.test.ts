import { readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { RosterMember } from '@types-app/roster'
import { officialManagers, officialWrestlers } from './app'

const imagesIn = (folder: string) => readdirSync(`public/Images/${folder}`)
const duplicates = (values: string[]) => values.filter((value, index) => values.indexOf(value) !== index)

describe.each<[string, RosterMember[], string]>([
    ['wrestlers', officialWrestlers, 'RosterWwe2k24'],
    ['managers', officialManagers, 'ManagersWwe2k24'],
])('official %s', (_, list, folder) => {
    it('have unique names and images', () => {
        expect(duplicates(list.map((item) => item.name))).toEqual([])
        expect(duplicates(list.map((item) => item.image))).toEqual([])
    })

    it('point to existing images with the exact file name', () => {
        const files = new Set(imagesIn(folder).map((file) => `./Images/${folder}/${file}`))

        expect(list.map((item) => item.image).filter((image) => !files.has(image))).toEqual([])
    })

    it('use known genders, keep the Custom tag free and link to the profile site', () => {
        for (const item of list) {
            expect(['Male', 'Female']).toContain(item.gender)
            expect(item.tags).not.toContain('Custom')
            if (item.wrestlersProfile) {
                expect(item.wrestlersProfile).toMatch(/^https:\/\/www\.thesmackdownhotel\.com\//)
            }
        }
    })
})

describe('official wrestler ratings', () => {
    it('are whole numbers between 50 and 99', () => {
        const invalid = officialWrestlers.filter(({ media }) => !/^\d+$/.test(media) || Number(media) < 50 || Number(media) > 99)

        expect(invalid.map((wrestler) => wrestler.name)).toEqual([])
    })
})
