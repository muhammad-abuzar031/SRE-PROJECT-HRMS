import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from './supabaseClient'

type Employee = {
  id: number
  name: string
  email: string
  department: string | null
  department_id: number | null
  title: string | null
  phone: string | null
  status: string | null
}

type Department = {
  id: number
  name: string
}

type EmployeeForm = {
  name: string
  email: string
  departmentId: string
  title: string
  phone: string
  salary: string
  status: string
}

const emptyForm: EmployeeForm = {
  name: '',
  email: '',
  departmentId: '',
  title: '',
  phone: '',
  salary: '',
  status: 'Active'
}

export default function SupabaseEmployees() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [departments, setDepartments] = useState<Department[]>([])

  const [canManage, setCanManage] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)

  const [form, setForm] = useState<EmployeeForm>(emptyForm)

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  // LOAD REAL DATA FROM SUPABASE

  async function loadData() {
    setLoading(true)
    setError('')

    try {
      const {
        data: { user },
        error: authError
      } = await supabase.auth.getUser()

      if (authError || !user) {
        setError('Please log in again.')
        setLoading(false)
        return
      }

      const [employeesResult, departmentsResult, roleResult] =
        await Promise.all([
          supabase
            .from('employees')
            .select(
              'id, name, email, department, department_id, title, phone, status'
            )
            .order('id', { ascending: true }),

          supabase
            .from('departments')
            .select('id, name')
            .order('name'),

          supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', user.id)
            .single()
        ])

      if (employeesResult.error) {
        throw employeesResult.error
      }

      if (roleResult.error) {
        throw roleResult.error
      }

      setEmployees(employeesResult.data ?? [])
      setDepartments(departmentsResult.data ?? [])

      setCanManage(roleResult.data?.role === 'hr_manager')

      if (departmentsResult.error) {
        console.warn(
          'Departments could not be loaded:',
          departmentsResult.error.message
        )
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load employees.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  // OPEN ADD EMPLOYEE FORM

  function openAddForm() {
    setEditingId(null)
    setForm(emptyForm)
    setError('')
    setMessage('')
    setShowForm(true)
  }

  // OPEN EDIT EMPLOYEE FORM

  function openEditForm(employee: Employee) {
    setEditingId(employee.id)

    setForm({
      name: employee.name,
      email: employee.email,
      departmentId: employee.department_id?.toString() ?? '',
      title: employee.title ?? '',
      phone: employee.phone ?? '',
      salary: '',
      status: employee.status ?? 'Active'
    })

    setError('')
    setMessage('')
    setShowForm(true)
  }

  // ADD OR UPDATE EMPLOYEE

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!canManage) {
      setError('Only HR Managers can manage employees.')
      return
    }

    setSaving(true)
    setError('')
    setMessage('')

    try {
      const selectedDepartment = departments.find(
        d => d.id === Number(form.departmentId)
      )

      if (!selectedDepartment) {
        setError('Please select a department.')
        return
      }

      if (!form.name.trim() || !form.email.trim()) {
        setError('Name and email are required.')
        return
      }

      const employeeData: {
        name: string
        email: string
        department: string
        department_id: number
        title: string | null
        phone: string | null
        status: string
        salary?: number
      } = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        department: selectedDepartment.name,
        department_id: selectedDepartment.id,
        title: form.title.trim() || null,
        phone: form.phone.trim() || null,
        status: form.status
      }

      // Salary is required for new employees.
      // While editing, leave it blank to keep the old salary.

      if (form.salary.trim() !== '') {
        const salary = Number(form.salary)

        if (!Number.isFinite(salary) || salary < 0) {
          setError('Enter a valid salary.')
          return
        }

        employeeData.salary = salary
      } else if (editingId === null) {
        setError('Salary is required for a new employee.')
        return
      }

      if (editingId === null) {
        // CREATE

        const { error: insertError } = await supabase
          .from('employees')
          .insert(employeeData)

        if (insertError) {
          throw insertError
        }

        setMessage('Employee added successfully!')
      } else {
        // UPDATE

        const { error: updateError } = await supabase
          .from('employees')
          .update(employeeData)
          .eq('id', editingId)

        if (updateError) {
          throw updateError
        }

        setMessage('Employee updated successfully!')
      }

      setShowForm(false)
      setEditingId(null)
      setForm(emptyForm)

      await loadData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save employee.'
      )
    } finally {
      setSaving(false)
    }
  }

  // DELETE EMPLOYEE

  async function deleteEmployee(employee: Employee) {
    if (!canManage) {
      setError('Only HR Managers can delete employees.')
      return
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${employee.name}?`
    )

    if (!confirmed) return

    setError('')
    setMessage('')
    setSaving(true)

    try {
      const { error: deleteError } = await supabase
        .from('employees')
        .delete()
        .eq('id', employee.id)

      if (deleteError) {
        throw deleteError
      }

      setMessage('Employee deleted successfully!')

      await loadData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to delete employee.'
      )
    } finally {
      setSaving(false)
    }
  }

  // UPDATE FORM FIELD

  function updateField(
    field: keyof EmployeeForm,
    value: string
  ) {
    setForm(previous => ({
      ...previous,
      [field]: value
    }))
  }

  return (
    <div className="space-y-6">

      {/* EMPLOYEE MANAGEMENT HEADER */}

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              Employee Management
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Real employee records from Supabase PostgreSQL
            </p>
          </div>

          {canManage && (
            <button
              type="button"
              onClick={openAddForm}
              disabled={saving}
              className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              + Add Employee
            </button>
          )}
        </div>
      </div>

      {/* SUCCESS MESSAGE */}

      {message && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-green-700">
          {message}
        </div>
      )}

      {/* ERROR MESSAGE */}

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
        >
          {error}
        </div>
      )}

      {/* ADD / EDIT FORM */}

      {showForm && canManage && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

          <h3 className="mb-5 text-xl font-bold text-slate-800">
            {editingId === null
              ? 'Add New Employee'
              : 'Edit Employee'}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">

            <div className="grid gap-4 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Full Name *
                </label>

                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={e =>
                    updateField('name', e.target.value)
                  }
                  placeholder="Enter full name"
                  className="w-full rounded-lg border border-slate-300 p-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Email *
                </label>

                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={e =>
                    updateField('email', e.target.value)
                  }
                  placeholder="employee@gmail.com"
                  className="w-full rounded-lg border border-slate-300 p-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Department *
                </label>

                <select
                  required
                  value={form.departmentId}
                  onChange={e =>
                    updateField('departmentId', e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 p-3"
                >
                  <option value="">Select Department</option>

                  {departments.map(department => (
                    <option
                      key={department.id}
                      value={department.id}
                    >
                      {department.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Job Title
                </label>

                <input
                  type="text"
                  value={form.title}
                  onChange={e =>
                    updateField('title', e.target.value)
                  }
                  placeholder="Software Engineer"
                  className="w-full rounded-lg border border-slate-300 p-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Phone Number
                </label>

                <input
                  type="tel"
                  value={form.phone}
                  onChange={e =>
                    updateField('phone', e.target.value)
                  }
                  placeholder="03001234567"
                  className="w-full rounded-lg border border-slate-300 p-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Monthly Salary (PKR)
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required={editingId === null}
                  value={form.salary}
                  onChange={e =>
                    updateField('salary', e.target.value)
                  }
                  placeholder={
                    editingId === null
                      ? '50000'
                      : 'Leave blank to keep current salary'
                  }
                  className="w-full rounded-lg border border-slate-300 p-3"
                />

                {editingId !== null && (
                  <p className="mt-1 text-xs text-slate-500">
                    Leave blank if salary should not change.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Employee Status
                </label>

                <select
                  value={form.status}
                  onChange={e =>
                    updateField('status', e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 p-3"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="On Leave">On Leave</option>
                </select>
              </div>

            </div>

            <div className="flex flex-wrap gap-3 pt-4">

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving
                  ? 'Saving...'
                  : editingId === null
                    ? 'Save Employee'
                    : 'Update Employee'}
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  setShowForm(false)
                  setEditingId(null)
                  setError('')
                }}
                className="rounded-lg bg-slate-200 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-300"
              >
                Cancel
              </button>

            </div>
          </form>
        </div>
      )}

      {/* EMPLOYEES TABLE */}

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-slate-800">
            Employee Records
          </h3>

          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading || saving}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="text-blue-600">
            Loading employees from database...
          </p>
        ) : employees.length === 0 ? (
          <p className="text-slate-500">
            No employees found.
          </p>
        ) : (
          <>
            <p className="mb-4 text-sm font-medium text-slate-600">
              Total Employees: {employees.length}
            </p>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">

                <thead>
                  <tr className="border-b bg-slate-100">
                    <th className="p-3">ID</th>
                    <th className="p-3">Name</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Department</th>
                    <th className="p-3">Job Title</th>
                    <th className="p-3">Status</th>

                    {canManage && (
                      <th className="p-3">Actions</th>
                    )}
                  </tr>
                </thead>

                <tbody>
                  {employees.map(employee => (
                    <tr
                      key={employee.id}
                      className="border-b hover:bg-slate-50"
                    >
                      <td className="p-3">
                        {employee.id}
                      </td>

                      <td className="p-3 font-medium">
                        {employee.name}
                      </td>

                      <td className="p-3">
                        {employee.email}
                      </td>

                      <td className="p-3">
                        {employee.department ?? 'Not Assigned'}
                      </td>

                      <td className="p-3">
                        {employee.title ?? 'N/A'}
                      </td>

                      <td className="p-3">
                        <span className="rounded-full bg-green-100 px-3 py-1 text-green-700">
                          {employee.status ?? 'N/A'}
                        </span>
                      </td>

                      {canManage && (
                        <td className="p-3">
                          <div className="flex gap-2">

                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => openEditForm(employee)}
                              className="rounded-lg bg-amber-100 px-3 py-2 font-medium text-amber-800 hover:bg-amber-200 disabled:opacity-50"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              disabled={saving}
                              onClick={() =>
                                void deleteEmployee(employee)
                              }
                              className="rounded-lg bg-red-100 px-3 py-2 font-medium text-red-700 hover:bg-red-200 disabled:opacity-50"
                            >
                              Delete
                            </button>

                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          </>
        )}
      </div>
    </div>
  )
}