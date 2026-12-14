import { Link } from '@inertiajs/react';

export const STATUS = {
    in_stock: ['متوفر في المخزن', 'bg-green-100 text-green-800'],
    assigned: ['مُسلَّم لموظف', 'bg-blue-100 text-blue-800'],
    maintenance: ['في الصيانة', 'bg-amber-100 text-amber-800'],
    written_off: ['مشطوب', 'bg-gray-200 text-gray-700'],
};

export const CONDITION = { new: 'جديد', good: 'جيد', fair: 'مقبول', poor: 'سيئ', damaged: 'تالف' };

export const MOVE = {
    receive: 'استلام (إدخال)',
    issue: 'تسليم',
    transfer: 'نقل بين موظفين',
    return: 'إرجاع',
    maintenance_out: 'إرسال للصيانة',
    maintenance_in: 'عودة من الصيانة',
    write_off: 'شطب',
};

export const today = () => new Date().toLocaleDateString('en-CA');

/** Who is involved in a movement, as readable text. */
export function party(m) {
    if (m.type === 'transfer') return `إلى ${m.employee?.name ?? '—'} (من ${m.from_employee?.name ?? '—'})`;
    if (m.type === 'issue') return m.employee?.name ?? '—';
    return m.from_employee?.name ?? '—';
}

export const inputCls =
    'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500';
export const th = 'px-3 py-2 text-start font-semibold text-gray-600 bg-gray-50 whitespace-nowrap';
export const td = 'px-3 py-2 border-t border-gray-100 align-top';

export function StatusBadge({ s }) {
    const [label, cls] = STATUS[s] || [s, 'bg-gray-100 text-gray-700'];
    return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{label}</span>;
}

export function PageHeader({ title, children }) {
    return (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-xl font-bold text-gray-800">{title}</h1>
            <div className="no-print flex flex-wrap gap-2">{children}</div>
        </div>
    );
}

export function Card({ title, right, children, className = '' }) {
    return (
        <section className={`rounded-xl bg-white shadow-sm ring-1 ring-gray-200 ${className}`}>
            {title && (
                <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                    <h2 className="font-semibold text-gray-700">{title}</h2>
                    {right}
                </div>
            )}
            <div className="p-4">{children}</div>
        </section>
    );
}

export function Field({ label, error, hint, children, className = '' }) {
    return (
        <label className={`block ${className}`}>
            <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>
            {children}
            {hint && <span className="mt-1 block text-xs text-gray-500">{hint}</span>}
            {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
        </label>
    );
}

const VARIANTS = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700',
    secondary: 'bg-white text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50',
    danger: 'bg-red-600 text-white hover:bg-red-700',
    ghost: 'text-indigo-600 hover:bg-indigo-50',
};

export function Btn({ href, external, variant = 'primary', className = '', children, ...rest }) {
    const cls = `inline-flex items-center gap-1 rounded-lg px-3.5 py-2 text-sm font-semibold transition disabled:opacity-50 ${VARIANTS[variant]} ${className}`;
    if (href && external) return <a href={href} className={cls} {...rest}>{children}</a>;
    if (href) return <Link href={href} className={cls} {...rest}>{children}</Link>;
    return <button type="button" className={cls} {...rest}>{children}</button>;
}

export function Modal({ open, onClose, title, children }) {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
            <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
                <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-bold text-gray-800">{title}</h3>
                    <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-700">✕</button>
                </div>
                {children}
            </div>
        </div>
    );
}

export function Pagination({ links }) {
    if (!links || links.length <= 3) return null;
    return (
        <div className="no-print mt-4 flex flex-wrap gap-1">
            {links.map((l, i) => {
                const label = l.label.replace(/.*previous.*/i, 'السابق').replace(/.*next.*/i, 'التالي');
                const base = 'rounded-md px-3 py-1 text-sm ring-1 ring-gray-200';
                if (!l.url) return <span key={i} className={`${base} text-gray-300`}>{label}</span>;
                return (
                    <Link key={i} href={l.url} preserveScroll className={`${base} ${l.active ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}>
                        {label}
                    </Link>
                );
            })}
        </div>
    );
}

export const Empty = ({ children = 'لا توجد بيانات.' }) => (
    <div className="py-8 text-center text-sm text-gray-500">{children}</div>
);
