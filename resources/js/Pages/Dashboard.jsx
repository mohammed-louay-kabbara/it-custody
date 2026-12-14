import AppLayout from '@/Layouts/AppLayout';
import { Link } from '@inertiajs/react';
import { Btn, Card, Empty, MOVE, PageHeader, party, td, th } from '@/Components/ui';

function Stat({ label, value, href, cls }) {
    const body = (
        <>
            <div className="text-3xl font-bold">{value}</div>
            <div className="mt-1 text-sm">{label}</div>
        </>
    );
    const c = `block rounded-xl p-4 ${cls}`;
    return href ? <Link href={href} className={`${c} hover:opacity-90`}>{body}</Link> : <div className={c}>{body}</div>;
}

export default function Dashboard({ counts, byCategory, holders, recent, warranty }) {
    return (
        <AppLayout title="لوحة التحكم">
            <PageHeader title="لوحة التحكم">
                <Btn href="/assets/create">➕ استلام أجهزة جديدة</Btn>
                <Btn href="/operations/create" variant="secondary">🔁 تسليم / إرجاع</Btn>
            </PageHeader>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
                <Stat label="في المخزن" value={counts.in_stock} href="/assets?status=in_stock" cls="bg-green-50 text-green-900" />
                <Stat label="مُسلَّمة للموظفين" value={counts.assigned} href="/assets?status=assigned" cls="bg-blue-50 text-blue-900" />
                <Stat label="في الصيانة" value={counts.maintenance} href="/assets?status=maintenance" cls="bg-amber-50 text-amber-900" />
                <Stat label="سيئة / تالفة" value={counts.poor} cls="bg-red-50 text-red-900" />
                <Stat label="مشطوبة" value={counts.written_off} href="/assets?status=written_off" cls="bg-gray-100 text-gray-800" />
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-2">
                <Card title="الأجهزة حسب الفئة">
                    {byCategory.length === 0 ? <Empty>لم تُسجَّل أجهزة بعد.</Empty> : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead><tr><th className={th}>الفئة</th><th className={th}>مخزن</th><th className={th}>مُسلَّم</th><th className={th}>صيانة</th></tr></thead>
                                <tbody>
                                    {byCategory.map((c) => (
                                        <tr key={c.id}>
                                            <td className={td}><Link className="text-indigo-600" href={`/assets?category_id=${c.id}`}>{c.name}</Link></td>
                                            <td className={td}>{c.in_stock_count}</td>
                                            <td className={td}>{c.assigned_count}</td>
                                            <td className={td}>{c.maintenance_count}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Card>

                <Card title="أكثر الموظفين عهدة">
                    {holders.length === 0 ? <Empty>لا توجد أجهزة مُسلَّمة حالياً.</Empty> : (
                        <ul className="divide-y divide-gray-100 text-sm">
                            {holders.map((e) => (
                                <li key={e.id} className="flex items-center justify-between py-2">
                                    <Link className="text-indigo-600" href={`/employees/${e.id}`}>{e.name}</Link>
                                    <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800">{e.held_count} جهاز</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>

                <Card title="آخر الحركات" right={<Link href="/reports/movements" className="text-sm text-indigo-600">كل السجل</Link>}>
                    {recent.length === 0 ? <Empty>لا توجد حركات بعد.</Empty> : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <tbody>
                                    {recent.map((m) => (
                                        <tr key={m.id}>
                                            <td className={td}>{m.moved_at}</td>
                                            <td className={td}>{MOVE[m.type]}</td>
                                            <td className={td}><Link className="text-indigo-600" href={`/assets/${m.asset?.id}`}>{m.asset?.tag}</Link> {m.asset?.name}</td>
                                            <td className={td}>{party(m)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Card>

                <Card title="كفالات تنتهي خلال 60 يوماً">
                    {warranty.length === 0 ? <Empty>لا توجد كفالات قريبة الانتهاء.</Empty> : (
                        <ul className="divide-y divide-gray-100 text-sm">
                            {warranty.map((a) => (
                                <li key={a.id} className="flex items-center justify-between py-2">
                                    <Link className="text-indigo-600" href={`/assets/${a.id}`}>{a.tag} — {a.name}</Link>
                                    <span className="text-gray-500">{a.warranty_until}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            </div>
        </AppLayout>
    );
}
