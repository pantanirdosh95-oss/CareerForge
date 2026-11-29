"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "./Icon";

type ModalProps = {
    open: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
    footer?: ReactNode;
    size?: "sm" | "md" | "lg";
    accent?: string; // tailwind bg class for the header strip
};

const SIZES = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-3xl" };

/**
 * Built on the native <dialog> element: it traps focus, closes on Escape,
 * and restores focus to the opener automatically.
 */
export function Modal({ open, onClose, title, children, footer, size = "md", accent = "bg-surface" }: ModalProps) {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
        <dialog
            ref={ref}
            onClose={onClose}
            onClick={(e) => {
                if (e.target === ref.current) onClose(); // click on backdrop
            }}
            aria-labelledby="modal-title"
            className={`card m-auto w-[calc(100%-2rem)] ${SIZES[size]} max-h-[90vh] overflow-hidden p-0 text-ink backdrop:bg-black/60 backdrop:backdrop-blur-sm shadow-[var(--shadow-lift)] open:animate-pop`}
        >
            {open && (
                <div className="flex max-h-[90vh] flex-col">
                    <div className={`flex items-center justify-between gap-4 border-b border-line px-5 py-4 ${accent}`}>
                        <h2 id="modal-title" className="text-base font-semibold">
                            {title}
                        </h2>
                        <button onClick={onClose} className="btn btn-secondary btn-icon" aria-label="Close dialog">
                            <Icon name="x" className="h-4 w-4" />
                        </button>
                    </div>
                    <div className="overflow-y-auto px-5 py-5">{children}</div>
                    {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line bg-surface-2 px-5 py-3">{footer}</div>}
                </div>
            )}
        </dialog>
    );
}

export function ConfirmDialog({
    open, title, message, confirmLabel = "Delete", onConfirm, onCancel,
}: {
    open: boolean;
    title: string;
    message: ReactNode;
    confirmLabel?: string;
    onConfirm: () => void;
    onCancel: () => void;
}) {
    return (
        <Modal
            open={open}
            onClose={onCancel}
            title={title}
            size="sm"
            accent="bg-rose-soft"
            footer={
                <>
                    <button className="btn btn-secondary" onClick={onCancel} autoFocus>
                        Cancel
                    </button>
                    <button className="btn btn-danger" onClick={onConfirm}>
                        {confirmLabel}
                    </button>
                </>
            }
        >
            <div className="text-sm text-ink-soft">{message}</div>
        </Modal>
    );
}
