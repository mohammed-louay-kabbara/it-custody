import AppLayout from '@/Layouts/AppLayout';
import { Btn, CONDITION, MOVE, PageHeader } from '@/Components/ui';

const TITLE = {
    receive: 'محضر استلام أجهزة',
    issue: 'محضر تسليم أجهزة',
    return: 'محضر إرجاع أجهزة',
    maintenance_out: 'محضر إرسال أجهزة للصيانة',
    maintenance_in: 'محضر عودة أجهزة من الصيانة',
    write_off: 'محضر شطب أجهزة',
};

const SIGN = {
    receive: ['مسؤول تقنية المعلومات (المستلم)', 'اعتماد الإدارة'],
    issue: ['مسؤول تقنية المعلومات (المُسلِّم)', 'الموظف (المستلم)'],
    return: ['الموظف (المُسلِّم)', 'مسؤول تقنية المعلومات (المستلم)'],
    maintenance_out: ['مسؤول تقنية المعلومات', 'جهة الصيانة (المستلم)'],
    maintenance_in: ['جهة الصيانة (المُسلِّم)', 'مسؤول تقنية المعلومات (المستلم)'],
    write_off: ['مسؤول تقنية المعلومات', 'اعتماد الإدارة'],
};

export default function Show({ voucher, appName }) {
    const ms = voucher.movements;
    const showFrom = ms.some((m) => m.from_employee);
    const sign = SIGN[voucher.type] || ['', ''];

    return (
        <AppLayout title={voucher.number}>
            <PageHeader title={voucher.number}>
                <Btn onClick={() => window.print()}>🖨️ طباعة المحضر</Btn>
                <Btn variant="secondary" href="/">رجوع للوحة التحكم</Btn>
            </PageHeader>

            <div className="mx-auto max-w-3xl rounded-xl bg-white p-8 shadow-sm ring-1 ring-gray-200 print:shadow-none print:ring-0">
                <div className="text-center">
                    <div className="text-sm text-gray-500">{appName}</div>
                    <h2 className="mt-1 text-2xl font-bold">{TITLE[voucher.type]}</h2>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-2 text-sm">
                    <div>رقم المحضر: <b dir="ltr">{voucher.number}</b></div>
                    <div>التاريخ: <b>{voucher.voucher_date}</b></div>
                    {voucher.employee && <div className="col-span-2">الموظف: <b>{voucher.employee.name}</b>{voucher.employee.department ? ` — ${voucher.employee.department}` : ''}</div>}
                    {voucher.notes && <div className="col-span-2">ملاحظات: {voucher.notes}</div>}
                </div>

                <table className="mt-6 w-full border-collapse text-sm">
                    <thead>
                        <tr className="bg-gray-100">
                            {['#', 'رقم العهدة', 'الجهاز', 'الرقم التسلسلي', 'الحالة', ...(showFrom ? ['العهدة السابقة'] : []), 'ملاحظة'].map((h) => (
                                <th key={h} className="border border-gray-300 px-2 py-1.5 text-start">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {ms.map((m, i) => (
                            <tr key={m.id}>
                                <td className="border border-gray-300 px-2 py-1.5">{i + 1}</td>
                                <td className="border border-gray-300 px-2 py-1.5 font-semibold" dir="ltr">{m.asset?.tag}</td>
                                <td className="border border-gray-300 px-2 py-1.5">{m.asset?.name}</td>
                                <td className="border border-gray-300 px-2 py-1.5">{m.asset?.serial_no || '—'}</td>
                                <td className="border border-gray-300 px-2 py-1.5">{CONDITION[m.condition] || '—'}</td>
                                {showFrom && <td className="border border-gray-300 px-2 py-1.5">{m.from_employee?.name || '—'}</td>}
                                <td className="border border-gray-300 px-2 py-1.5">{m.type === 'transfer' ? MOVE.transfer : ''}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <p className="mt-2 text-sm text-gray-600">إجمالي الأجهزة: <b>{ms.length}</b></p>

                <div className="mt-14 grid grid-cols-2 gap-10 text-center text-sm">
                    {sign.map((s) => (
                        <div key={s}>
                            <div className="mb-10 font-semibold">{s}</div>
                            <div className="border-t border-gray-400 pt-1 text-gray-500">الاسم والتوقيع</div>
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
