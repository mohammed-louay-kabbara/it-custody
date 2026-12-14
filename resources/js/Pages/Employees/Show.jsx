import AppLayout from '@/Layouts/AppLayout';
import { Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Btn, Card, CONDITION, Empty, inputCls, MOVE, PageHeader, td, th } from '@/Components/ui';

export default function Show({ employee, holdings, movements, filters }) {
    const [f, setF] = useState({ from: filters.from || '', to: filters.to || '' });
    const go = (e) => {
        e?.preventDefault();
        const clean = Object.fromEntries(Object.entries(f).filter(([, v]) => v));
        router.get(`/employees/${employee.id}`, clean, { preserveState: true });
    };

    return (
        <AppLayout title={employee.name}>
            <PageHeader title={`تقرير الموظف: ${employee.name}`}>
                <Btn href={`/operations/create?type=issue&employee=${employee.id}`}>📤 تسليم أجهزة له</Btn>
                <Btn variant="secondary" onClick={() => window.print()}>🖨️ طباعة</Btn>
            </PageHeader>

            <p className="mb-4 text-sm text-gray-600">
                {[employee.department, employee.phone].filter(Boolean).join(' · ')}
            </p>

            <Card title={`الأجهزة التي بعهدته حالياً (${holdings.length})`}>
                {holdings.length === 0 ? <Empty>لا توجد أجهزة بعهدته حالياً.</Empty> : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead><tr><th className={th}>رقم العهدة</th><th className={th}>الجهاز</th><th className={th}>الفئة</th><th className={th}>الرقم التسلسلي</th><th className={th}>الحالة</th><th className={th}>منذ</th></tr></thead>
                            <tbody>
                                {holdings.map((a) => (
                                    <tr key={a.id}>
                                        <td className={td}><Link className="font-semibold text-indigo-600" href={`/assets/${a.id}`}>{a.tag}</Link></td>
                                        <td className={td}>{a.name}</td>
                                        <td className={td}>{a.category?.name}</td>
                                        <td className={td}>{a.serial_no || '—'}</td>
                                        <td className={td}>{CONDITION[a.condition]}</td>
                                        <td className={td}>{a.since || '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            <Card title="حركات الموظف" className="mt-5">
                <form onSubmit={go} className="no-print mb-4 flex flex-wrap items-end gap-3">
                    <label className="text-sm">من<input type="date" className={`${inputCls} mt-1`} value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} /></label>
                    <label className="text-sm">إلى<input type="date" className={`${inputCls} mt-1`} value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} /></label>
                    <Btn onClick={go}>عرض</Btn>
                    {(f.from || f.to) && <Btn variant="secondary" onClick={() => { setF({ from: '', to: '' }); router.get(`/employees/${employee.id}`); }}>مسح</Btn>}
                </form>
                {movements.length === 0 ? <Empty>لا توجد حركات في هذه الفترة.</Empty> : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead><tr><th className={th}>التاريخ</th><th className={th}>الحركة</th><th className={th}>الجهاز</th><th className={th}>الحالة</th><th className={th}>المحضر</th><th className={th}>ملاحظات</th></tr></thead>
                            <tbody>
                                {movements.map((m) => (
                                    <tr key={m.id}>
                                        <td className={td}>{m.moved_at}</td>
                                        <td className={td}>{MOVE[m.type]}{m.type === 'transfer' && (m.employee_id === employee.id ? ' (وارد إليه)' : ' (صادر منه)')}</td>
                                        <td className={td}><Link className="text-indigo-600" href={`/assets/${m.asset?.id}`}>{m.asset?.tag}</Link> {m.asset?.name}</td>
                                        <td className={td}>{CONDITION[m.condition] || '—'}</td>
                                        <td className={td}>{m.voucher && <Link className="text-indigo-600" href={`/vouchers/${m.voucher.id}`}>{m.voucher.number}</Link>}</td>
                                        <td className={td}>{m.notes || '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
        </AppLayout>
    );
}
