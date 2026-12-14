import AppLayout from '@/Layouts/AppLayout';
import { Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Btn, Card, Field, inputCls, Modal, PageHeader, td, th } from '@/Components/ui';

export default function Index({ categories }) {
    const add = useForm({ name: '', prefix: '' });
    const edit = useForm({ name: '', prefix: '' });
    const [editing, setEditing] = useState(null);

    const open = (c) => {
        edit.setData({ name: c.name, prefix: c.prefix });
        edit.clearErrors();
        setEditing(c);
    };

    return (
        <AppLayout title="الفئات">
            <PageHeader title="فئات الأجهزة" />

            <Card title="إضافة فئة" className="mb-5">
                <form
                    className="grid gap-3 md:grid-cols-3"
                    onSubmit={(e) => { e.preventDefault(); add.post('/categories', { preserveScroll: true, onSuccess: () => add.reset() }); }}
                >
                    <Field label="اسم الفئة *" error={add.errors.name}><input className={inputCls} value={add.data.name} onChange={(e) => add.setData('name', e.target.value)} /></Field>
                    <Field label="الرمز (إنكليزي 2-8 أحرف) *" error={add.errors.prefix} hint="يبدأ به رقم العهدة، مثل LAP-0001">
                        <input dir="ltr" className={inputCls} value={add.data.prefix} onChange={(e) => add.setData('prefix', e.target.value)} />
                    </Field>
                    <div className="flex items-start pt-6">
                        <button type="submit" disabled={add.processing} className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">إضافة</button>
                    </div>
                </form>
            </Card>

            <Card>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead><tr><th className={th}>الفئة</th><th className={th}>الرمز</th><th className={th}>عدد الأجهزة</th><th className={th}></th></tr></thead>
                        <tbody>
                            {categories.map((c) => (
                                <tr key={c.id}>
                                    <td className={td}>{c.name}</td>
                                    <td className={td} dir="ltr">{c.prefix}</td>
                                    <td className={td}><Link className="text-indigo-600" href={`/assets?category_id=${c.id}`}>{c.assets_count}</Link></td>
                                    <td className={td}><Btn variant="ghost" onClick={() => open(c)}>تعديل</Btn></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            <Modal open={!!editing} onClose={() => setEditing(null)} title="تعديل فئة">
                <form
                    className="space-y-3"
                    onSubmit={(e) => { e.preventDefault(); edit.put(`/categories/${editing.id}`, { preserveScroll: true, onSuccess: () => setEditing(null) }); }}
                >
                    <Field label="اسم الفئة" error={edit.errors.name}><input className={inputCls} value={edit.data.name} onChange={(e) => edit.setData('name', e.target.value)} /></Field>
                    <Field label="الرمز" error={edit.errors.prefix} hint="تغيير الرمز يؤثر على الأجهزة الجديدة فقط، أما أرقام العهدة الحالية فتبقى كما هي.">
                        <input dir="ltr" className={inputCls} value={edit.data.prefix} onChange={(e) => edit.setData('prefix', e.target.value)} />
                    </Field>
                    <button type="submit" disabled={edit.processing} className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">حفظ</button>
                </form>
            </Modal>
        </AppLayout>
    );
}
