import './Modal.css'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

function Modal({ children }: { children: ReactNode }) {
    return createPortal(
        <div className="ModalBackground">
            {children}
        </div>,
        document.getElementById("modal") as HTMLElement
    )
}

export {Modal}
