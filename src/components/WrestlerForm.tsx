import { useState, type ChangeEvent, type FormEvent } from "react"
import type { Gender, Wrestler } from "@types-app/roster"
import { useDraftVerse } from "@hooks/useDraftVerse"

function WrestlerForm({ setOpenModal }: { setOpenModal: () => void }) {
    const context = useDraftVerse()
    const genders: Gender[] = ['Male', 'Female']

    const [availableTags, setAvailableTags] = useState([{ tag: 'Manager', selected: false }])
    const [selectedGender, setSelectedGender] = useState<Gender>('Male')
    const [imageBase64, setImageBase64] = useState('./Images/RosterWwe2k24/customWrestler.webp')

    const handleTagClick = (index: number) => {
        const updatedTags = availableTags.map((tag, i) => (i === index) ? { ...tag, selected: !tag.selected } : tag)
        setAvailableTags(updatedTags)
    }

    const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (file) {
            const reader = new FileReader()

            reader.onload = () => {
                setImageBase64(reader.result as string)
            }

            reader.readAsDataURL(file)
        }
    }

    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const formData = new FormData(event.currentTarget)

        const customWrestler: Wrestler = {
            dlc: null,
            cardPerson: false,
            gender: selectedGender,
            image: imageBase64,
            name: String(formData.get('name')),
            category: 'High Flyer',
            media: String(formData.get('media')),
            weight: 'Light Heavyweight',
            tags: [...availableTags.filter(tag => tag.selected).map(tag => tag.tag), 'Custom'],
            available: true
        }
        context.setCustomRoster(currentRoster => [...currentRoster, customWrestler])
        setOpenModal()
    }

    return (
        <form className="flex flex-col gap-2 bg-slate-400 p-3 rounded-lg" onSubmit={onSubmit}>
            <label className="font-bold w-full text-center">Add your custom wrestler!</label>
            <div className="flex justify-between gap-2">
                <label htmlFor="name" className="font-light">Name:</label>
                <input
                    className="bg-slate-600 text-white font-bold px-1 rounded-tl-lg rounded-tr-lg focus:outline-hidden"
                    type="text" id="name" name="name" placeholder="Custom Wrestler" required
                />
            </div>
            <div className="flex justify-between gap-2">
                <label htmlFor="media" className="font-light">Media:</label>
                <input
                    className="bg-slate-600 text-white font-bold px-1 rounded-tl-lg rounded-tr-lg focus:outline-hidden"
                    type="number" min='50' max='99' id="media" name="media" placeholder="50" required
                    onBlur={(event) => {
                        const input = event.currentTarget
                        if (Number(input.value) > 99) input.value = '99'
                        else if (Number(input.value) < 50) input.value = '50'
                    }}
                />
            </div>
            <div className="flex justify-between gap-2">
                <label className="font-light">Image:</label>
                <input type="file" name="image" accept="image/*" onChange={handleImageChange} />
            </div>
            <div className="flex justify-between gap-2 mt-3">
                <label className="font-light">Gender:</label>
                {
                    genders.map((g, index) => {
                        return (
                            <div key={index}>
                                <label
                                    className={`${selectedGender === g ? 'bg-violet-600' : 'bg-slate-600'} p-2 rounded-lg cursor-pointer`}
                                    htmlFor={`gender-${index}`
                                    }>
                                    {g}
                                </label>
                                <input
                                    name="gender"
                                    type="radio"
                                    id={`gender-${index}`}
                                    className="hidden"
                                    checked={selectedGender === g}
                                    onChange={() => setSelectedGender(g)}
                                />
                            </div>
                        )
                    })
                }
            </div>
            <div className="flex justify-between gap-2 mt-3">
                <label>Tags:</label>
                {
                    availableTags.map((t, index) => {
                        return (
                            <div key={index}>
                                <label
                                    className={`${t.selected ? 'bg-violet-600' : 'bg-slate-600'} p-2 rounded-lg cursor-pointer`}
                                    htmlFor={`tag-${index}`}>
                                    {t.tag}
                                </label>
                                <input
                                    type="checkbox"
                                    checked={t.selected}
                                    onChange={() => handleTagClick(index)}
                                    id={`tag-${index}`}
                                    className="hidden"
                                />
                            </div>
                        )
                    })
                }
            </div>
            <div className="flex justify-between gap-2 mt-3">
                <button
                    type="button"
                    className="bg-gray-800 w-full py-2 font-bold rounded-bl-lg rounded-lg"
                    onClick={setOpenModal}>
                    Cancel
                </button>
                <button
                    type="submit"
                    className="bg-violet-800 w-full py-2 font-bold rounded-bl-lg rounded-lg">
                    Add
                </button>
            </div>
        </form>
    )
}

export { WrestlerForm }
