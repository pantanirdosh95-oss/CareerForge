import { useId, type ReactNode } from "react";

type BaseProps = { label: string; error?: string; hint?: string; required?: boolean; className?: string };

function Wrapper({ id, label, error, hint, required, className, children }: BaseProps & { id: string; children: ReactNode }) {
    return (
        <div className={className}>
            <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
                {label} {required && <span className="text-rose-ink" aria-hidden="true">*</span>}
            </label>
            {children}
            {error ? (
                <p id={`${id}-error`} className="mt-1 text-xs font-semibold text-danger">
                    {error}
                </p>
            ) : hint ? (
                <p id={`${id}-hint`} className="mt-1 text-xs text-ink-soft">
                    {hint}
                </p>
            ) : null}
        </div>
    );
}

function aria(id: string, error?: string, hint?: string) {
    return {
        "aria-invalid": error ? (true as const) : undefined,
        "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
    };
}

export function TextField({
    label, error, hint, required, className, ...props
}: BaseProps & Omit<React.InputHTMLAttributes<HTMLInputElement>, "className">) {
    const id = useId();
    return (
        <Wrapper id={id} label={label} error={error} hint={hint} required={required} className={className}>
            <input id={id} className="input" required={required} {...aria(id, error, hint)} {...props} />
        </Wrapper>
    );
}

export function TextArea({
    label, error, hint, required, className, ...props
}: BaseProps & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "className">) {
    const id = useId();
    return (
        <Wrapper id={id} label={label} error={error} hint={hint} required={required} className={className}>
            <textarea id={id} className="input min-h-24 resize-y" required={required} {...aria(id, error, hint)} {...props} />
        </Wrapper>
    );
}

export function SelectField({
    label, error, hint, required, className, children, ...props
}: BaseProps & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "className">) {
    const id = useId();
    return (
        <Wrapper id={id} label={label} error={error} hint={hint} required={required} className={className}>
            <select id={id} className="input cursor-pointer" required={required} {...aria(id, error, hint)} {...props}>
                {children}
            </select>
        </Wrapper>
    );
}
