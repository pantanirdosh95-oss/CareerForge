"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Icon } from "./Icon";

type ModalProps = {
    open: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
    footer?: ReactNode;
    size?: "sm" | "md" | "lg";
    accent?: string; // tailwind bg class for the header strip
    bare?: boolean; // no header/footer chrome: content fills the dialog (title stays for screen readers)
};

const SIZES = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-3xl" };

/**
 * Built on the native <dialog> element: it traps focus, closes on Escape,
 * and restores focus to the opener automatically.
 * Dialogs use a solid surface (.modal-surface): translucent glass over a dimmed
 * backdrop turns muddy gray.
 */
export function Modal({ open, onClose, title, children, footer, size = "md", accent = "bg-transparent", bare = false }: ModalProps) {
    const ref = useRef<HTMLDialogElement>(null);
    const titleId = useId();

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
            aria-labelledby={titleId}
            className={`modal-surface m-auto w-[calc(100%-2rem)] ${SIZES[size]} max-h-[90vh] overflow-hidden p-0 text-ink backdrop:bg-[#050814]/70 backdrop:backdrop-blur-md open:animate-pop`}
        >
            {open && bare && (
                <div className="relative max-h-[90vh] overflow-y-auto">
                    <h2 id={titleId} className="sr-only">{title}</h2>
                    <button onClick={onClose} className="btn btn-secondary btn-icon absolute right-4 top-4 z-10" aria-label="Close dialog">
                        <Icon name="x" className="h-4 w-4" />
                    </button>
                    {children}
                </div>
            )}
            {open && !bare && (
                <div className="flex max-h-[90vh] flex-col">
                    <div className={`flex items-center justify-between gap-4 border-b border-line px-5 py-4 ${accent}`}>
                        <h2 id={titleId} className="text-base font-semibold">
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
