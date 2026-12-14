import AppLayout from '@/Layouts/AppLayout';
import { Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Btn, Card, Empty, Field, inputCls, Modal, PageHeader, td, th } from '@/Components/ui';

export default function Index({ employees }) {
    const add = useForm({ name: '', department: '', phone: '', notes: '' });
    const edit = useForm({ name: '', department: '', phone: '', notes: '', is_active: true });
    const [editing, setEditing] = useState(null);

    const open = (e) => {
        edit.setData({ name: e.name, department: e.department || '', phone: e.phone || '', notes: e.notes || '', is_active: !!e.is_active });
        edit.clearErrors();
        setEditing(e);
    };

    return (
        <AppLayout title="الموظفون">
            <PageHeader title="الموظفون" />

            <Card title="إضافة موظف" className="mb-5">
                <form
                    className="grid gap-3 md:grid-cols-4"
                    onSubmit={(e) => { e.preventDefault(); add.post('/employees', { preserveScroll: true, onSuccess: () => add.reset() }); }}
                >
                    <Field label="الاسم *" error={add.errors.name}><input className={inputCls} value={add.data.name} onChange={(e) => add.setData('name', e.target.value)} /></Field>
                    <Field label="القسم / الوظيفة" error={add.errors.department}><input className={inputCls} value={add.data.department} onChange={(e) => add.setData('department', e.target.value)} /></Field>
                    <Field label="الهاتف" error={add.errors.phone}><input className={inputCls} value={add.data.phone} onChange={(e) => add.setData('phone', e.target.value)} /></Field>
                    <div className="flex items-end">
                        <button type="submit" disabled={add.processing} className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">إضافة</button>
                    </div>
                </form>
            </Card>

            <Card>
                {employees.length === 0 ? <Empty>لم تُضف موظفين بعد.</Empty> : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead><tr><th className={th}>الاسم</th><th className={th}>القسم</th><th className={th}>الهاتف</th><th className={th}>أجهزة بعهدته</th><th className={th}></th></tr></thead>
                            <tbody>
                                {employees.map((e) => (
                                    <tr key={e.id} className={e.is_active ? '' : 'opacity-50'}>
                                        <td className={td}><Link className="font-semibold text-indigo-600" href={`/employees/${e.id}`}>{e.name}</Link>{!e.is_active && <span className="ms-2 text-xs text-gray-500">(غير نشط)</span>}</td>
                                        <td className={td}>{e.department || '—'}</td>
                                        <td className={td}>{e.phone || '—'}</td>
                                        <td className={td}>{e.held_count}</td>
                                        <td className={td}><Btn variant="ghost" onClick={() => open(e)}>تعديل</Btn></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            <Modal open={!!editing} onClose={() => setEditing(null)} title="تعديل موظف">
                <form
                    className="space-y-3"
                    onSubmit={(e) => { e.preventDefault(); edit.put(`/employees/${editing.id}`, { preserveScroll: true, onSuccess: () => setEditing(null) }); }}
                >
                    <Field label="الاسم *" error={edit.errors.name}><input className={inputCls} value={edit.data.name} onChange={(e) => edit.setData('name', e.target.value)} /></Field>
                    <Field label="القسم / الوظيفة" error={edit.errors.department}><input className={inputCls} value={edit.data.department} onChange={(e) => edit.setData('department', e.target.value)} /></Field>
                    <Field label="الهاتف" error={edit.errors.phone}><input className={inputCls} value={edit.data.phone} onChange={(e) => edit.setData('phone', e.target.value)} /></Field>
                    <Field label="ملاحظات" error={edit.errors.notes}><textarea rows={2} className={inputCls} value={edit.data.notes} onChange={(e) => edit.setData('notes', e.target.value)} /></Field>
                    <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={edit.data.is_active} onChange={(e) => edit.setData('is_active', e.target.checked)} />
                        موظف نشط (يظهر في قوائم التسليم)
                    </label>
                    <button type="submit" disabled={edit.processing} className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">حفظ</button>
                </form>
            </Modal>
        </AppLayout>
    );
}
