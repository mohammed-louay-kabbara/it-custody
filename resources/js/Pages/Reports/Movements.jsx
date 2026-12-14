import AppLayout from '@/Layouts/AppLayout';
import { Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Btn, Card, CONDITION, Empty, inputCls, MOVE, PageHeader, Pagination, party, td, th } from '@/Components/ui';

const GROUPS = { receive: 'استلام (إدخال جديد)', issue: 'تسليم ونقل', return: 'إرجاع', maintenance: 'صيانة', write_off: 'شطب' };

export default function Movements({ movements, summary, filters, categories, employees }) {
    const [f, setF] = useState({ from: '', to: '', group: '', employee_id: '', category_id: '', search: '', ...filters });

    const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v != null));
    const go = (n = f) => router.get('/reports/movements', clean(n), { preserveState: true, replace: true });
    const set = (k, v, now = true) => {
        const n = { ...f, [k]: v };
        setF(n);
        if (now) go(n);
    };
    const exportUrl = '/reports/movements?' + new URLSearchParams({ ...clean(f), export: 1 }).toString();

    return (
        <AppLayout title="سجل الحركات">
            <PageHeader title="سجل الحركات (دخول / خروج)">
                <Btn external href={exportUrl} variant="secondary">⬇️ تصدير CSV</Btn>
                <Btn variant="secondary" onClick={() => window.print()}>🖨️ طباعة</Btn>
            </PageHeader>

            <Card className="no-print mb-4">
                <div className="grid gap-3 md:grid-cols-4">
                    <label className="text-sm">من تاريخ<input type="date" className={`${inputCls} mt-1`} value={f.from} onChange={(e) => set('from', e.target.value)} /></label>
                    <label className="text-sm">إلى تاريخ<input type="date" className={`${inputCls} mt-1`} value={f.to} onChange={(e) => set('to', e.target.value)} /></label>
                    <label className="text-sm">نوع الحركة
                        <select className={`${inputCls} mt-1`} value={f.group} onChange={(e) => set('group', e.target.value)}>
                            <option value="">الكل</option>
                            {Object.entries(GROUPS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                        </select>
                    </label>
                    <label className="text-sm">الموظف
                        <select className={`${inputCls} mt-1`} value={f.employee_id} onChange={(e) => set('employee_id', e.target.value)}>
                            <option value="">الكل</option>
                            {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                        </select>
                    </label>
                    <label className="text-sm">الفئة
                        <select className={`${inputCls} mt-1`} value={f.category_id} onChange={(e) => set('category_id', e.target.value)}>
                            <option value="">الكل</option>
                            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </label>
                    <label className="text-sm md:col-span-2">بحث
                        <input className={`${inputCls} mt-1`} placeholder="رقم عهدة، اسم، رقم تسلسلي" value={f.search} onChange={(e) => set('search', e.target.value, false)} onKeyDown={(e) => e.key === 'Enter' && go()} />
                    </label>
                </div>
            </Card>

            <div className="mb-4 flex flex-wrap gap-2 text-sm">
                {Object.entries(summary).map(([k, v]) => (
                    <span key={k} className="rounded-full bg-white px-3 py-1 ring-1 ring-gray-200">{MOVE[k]}: <b>{v}</b></span>
                ))}
            </div>

            <Card>
                {movements.data.length === 0 ? <Empty>لا توجد حركات مطابقة.</Empty> : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead><tr><th className={th}>التاريخ</th><th className={th}>الحركة</th><th className={th}>رقم العهدة</th><th className={th}>الجهاز</th><th className={th}>الموظف</th><th className={th}>الحالة</th><th className={th}>المحضر</th><th className={th}>ملاحظات</th></tr></thead>
                            <tbody>
                                {movements.data.map((m) => (
                                    <tr key={m.id}>
                                        <td className={td}>{m.moved_at}</td>
                                        <td className={td}>{MOVE[m.type]}</td>
                                        <td className={td}><Link className="font-semibold text-indigo-600" href={`/assets/${m.asset?.id}`}>{m.asset?.tag}</Link></td>
                                        <td className={td}>{m.asset?.name}</td>
                                        <td className={td}>{party(m)}</td>
                                        <td className={td}>{CONDITION[m.condition] || '—'}</td>
                                        <td className={td}>{m.voucher && <Link className="text-indigo-600" href={`/vouchers/${m.voucher.id}`}>{m.voucher.number}</Link>}</td>
                                        <td className={td}>{m.notes || '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                <Pagination links={movements.links} />
            </Card>
        </AppLayout>
    );
}
