import AppLayout from '@/Layouts/AppLayout';
import { useForm } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { CONDITION, Card, Empty, Field, inputCls, PageHeader, StatusBadge, today } from '@/Components/ui';

const TYPES = [
    ['issue', 'تسليم / نقل لموظف', '📤'],
    ['return', 'إرجاع إلى المخزن', '📥'],
    ['maintenance_out', 'إرسال للصيانة', '🛠️'],
    ['maintenance_in', 'عودة من الصيانة', '✅'],
    ['write_off', 'شطب (تالف / مفقود)', '🗑️'],
];

// which assets can take part in each operation
const OK = {
    issue: (a) => ['in_stock', 'assigned'].includes(a.status),
    return: (a) => a.status === 'assigned',
    maintenance_out: (a) => ['in_stock', 'assigned'].includes(a.status),
    maintenance_in: (a) => a.status === 'maintenance',
    write_off: (a) => a.status !== 'written_off',
};

export default function Create({ assets, employees, preset }) {
    const { data, setData, post, processing, errors } = useForm({
        type: OK[preset.type] ? preset.type : 'issue',
        moved_at: today(),
        employee_id: preset.employee_id || '',
        condition: '',
        notes: '',
        asset_ids: preset.asset_ids || [],
    });
    const [q, setQ] = useState('');
    const [quick, setQuick] = useState('');
    const [quickErr, setQuickErr] = useState('');

    const byId = useMemo(() => Object.fromEntries(assets.map((a) => [a.id, a])), [assets]);
    const eligible = useMemo(() => assets.filter(OK[data.type]), [assets, data.type]);
    const selected = data.asset_ids.map((id) => byId[id]).filter(Boolean);

    const visible = eligible
        .filter((a) => {
            const s = q.trim().toLowerCase();
            if (!s) return true;
            return [a.tag, a.name, a.serial_no, a.holder?.name].some((v) => (v || '').toLowerCase().includes(s));
        })
        .slice(0, 200);

    const setIds = (ids) => setData({ ...data, asset_ids: ids });
    const toggle = (id) => setIds(data.asset_ids.includes(id) ? data.asset_ids.filter((x) => x !== id) : [...data.asset_ids, id]);
    const changeType = (t) => setData({ ...data, type: t, asset_ids: data.asset_ids.filter((id) => byId[id] && OK[t](byId[id])) });

    // type or scan (USB scanner types the QR link + Enter) an asset tag / serial
    const addQuick = (e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        const v = quick.trim().split('/').pop().toLowerCase();
        if (!v) return;
        const a = eligible.find((x) => x.tag.toLowerCase() === v || (x.serial_no || '').toLowerCase() === v);
        if (!a) return setQuickErr('لا يوجد جهاز مناسب بهذا الرمز لهذه العملية.');
        setQuickErr('');
        if (!data.asset_ids.includes(a.id)) setIds([...data.asset_ids, a.id]);
        setQuick('');
    };

    const movedFrom = data.type === 'issue' ? selected.filter((a) => a.status === 'assigned') : [];
    const submit = (e) => {
        e.preventDefault();
        post('/operations');
    };

    return (
        <AppLayout title="حركة جديدة">
            <PageHeader title="تسليم / إرجاع / صيانة" />
            <form onSubmit={submit} className="space-y-5">
                <Card title="1) نوع العملية">
                    <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
                        {TYPES.map(([k, label, icon]) => (
                            <button
                                key={k}
                                type="button"
                                onClick={() => changeType(k)}
                                className={`rounded-xl px-3 py-3 text-sm font-semibold ring-1 ${data.type === k ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-gray-700 ring-gray-200 hover:bg-gray-50'}`}
                            >
                                <div className="text-xl">{icon}</div>
                                {label}
                            </button>
                        ))}
                    </div>
                    {errors.type && <p className="mt-2 text-xs text-red-600">{errors.type}</p>}
                </Card>

                <Card title="2) التفاصيل">
                    <div className="grid gap-4 md:grid-cols-3">
                        {data.type === 'issue' && (
                            <Field label="الموظف المستلم *" error={errors.employee_id}>
                                <select className={inputCls} value={data.employee_id} onChange={(e) => setData('employee_id', e.target.value)}>
                                    <option value="">اختر الموظف</option>
                                    {employees.map((e) => <option key={e.id} value={e.id}>{e.name}{e.department ? ` — ${e.department}` : ''}</option>)}
                                </select>
                            </Field>
                        )}
                        <Field label="التاريخ *" error={errors.moved_at}>
                            <input type="date" className={inputCls} value={data.moved_at} onChange={(e) => setData('moved_at', e.target.value)} />
                        </Field>
                        <Field label="تحديث حالة الجهاز (اختياري)" error={errors.condition}>
                            <select className={inputCls} value={data.condition} onChange={(e) => setData('condition', e.target.value)}>
                                <option value="">بدون تغيير</option>
                                {Object.entries(CONDITION).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                            </select>
                        </Field>
                        <Field label="ملاحظات" error={errors.notes} className="md:col-span-3">
                            <input className={inputCls} value={data.notes} onChange={(e) => setData('notes', e.target.value)} />
                        </Field>
                    </div>
                </Card>

                <Card title={`3) الأجهزة (${selected.length} محدد)`}>
                    <div className="mb-3 grid gap-3 md:grid-cols-2">
                        <div>
                            <input
                                className={inputCls}
                                placeholder="امسح رمز QR أو اكتب رقم العهدة ثم Enter"
                                value={quick}
                                onChange={(e) => setQuick(e.target.value)}
                                onKeyDown={addQuick}
                            />
                            {quickErr && <p className="mt-1 text-xs text-red-600">{quickErr}</p>}
                        </div>
                        <input className={inputCls} placeholder="تصفية القائمة..." value={q} onChange={(e) => setQ(e.target.value)} />
                    </div>

                    {selected.length > 0 && (
                        <div className="mb-3 flex flex-wrap gap-2">
                            {selected.map((a) => (
                                <button type="button" key={a.id} onClick={() => toggle(a.id)} className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200">
                                    {a.tag} ✕
                                </button>
                            ))}
                        </div>
                    )}
                    {movedFrom.length > 0 && (
                        <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                            سيتم نقل {movedFrom.map((a) => `${a.tag} (من ${a.holder?.name})`).join('، ')}.
                        </p>
                    )}
                    {errors.asset_ids && <p className="mb-3 text-sm text-red-600">{errors.asset_ids}</p>}

                    {visible.length === 0 ? <Empty>لا توجد أجهزة مناسبة لهذه العملية.</Empty> : (
                        <div className="max-h-96 overflow-y-auto rounded-lg ring-1 ring-gray-200">
                            <table className="w-full text-sm">
                                <tbody>
                                    {visible.map((a) => (
                                        <tr key={a.id} className="cursor-pointer hover:bg-gray-50" onClick={() => toggle(a.id)}>
                                            <td className="w-10 px-3 py-2"><input type="checkbox" readOnly checked={data.asset_ids.includes(a.id)} /></td>
                                            <td className="px-3 py-2 font-semibold">{a.tag}</td>
                                            <td className="px-3 py-2">{a.name}</td>
                                            <td className="px-3 py-2"><StatusBadge s={a.status} /></td>
                                            <td className="px-3 py-2 text-gray-500">{a.holder?.name}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Card>

                <button type="submit" disabled={processing} className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">
                    تنفيذ العملية وإنشاء المحضر
                </button>
            </form>
        </AppLayout>
    );
}
