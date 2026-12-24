interface ButtonProps {
    text: string
    onClick: () => void
    extraStyles: string
}

const Button = ({ text, onClick, extraStyles }: ButtonProps) => {
    return (
        <button
            className={`font-bold rounded-lg ${extraStyles}`}
            onClick={onClick}>
            {text}
        </button>
    )
}

export { Button }
