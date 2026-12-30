import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from './supabaseClient'

type Department = {
  id: number
  name: string
  description: string | null
}

type Props = {
  canEdit: boolean
}

export default function SupabaseDepartments({ canEdit }: Props) {
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  // LOAD DEPARTMENTS FROM SUPABASE

  async function loadDepartments() {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('departments')
      .select('id, name, description')
      .order('name', { ascending: true })

    if (error) {
      setError(error.message)
    } else {
      setDepartments(data ?? [])
    }

    setLoading(false)
  }

  useEffect(() => {
    void loadDepartments()
  }, [])

  // ADD DEPARTMENT FORM

  function openAddForm() {
    setEditingId(null)
    setName('')
    setDescription('')
    setError('')
    setMessage('')
    setShowForm(true)
  }

  // EDIT DEPARTMENT FORM

  function openEditForm(department: Department) {
    setEditingId(department.id)
    setName(department.name)
    setDescription(department.description ?? '')
    setError('')
    setMessage('')
    setShowForm(true)
  }

  // SAVE DEPARTMENT

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!canEdit) {
      setError('Only Administrators can manage departments.')
      return
    }

    if (!name.trim()) {
      setError('Department name is required.')
      return
    }

    setSaving(true)
    setError('')
    setMessage('')

    try {
      const departmentData = {
        name: name.trim(),
        description: description.trim() || null
      }

      if (editingId === null) {
        // CREATE DEPARTMENT

        const { error } = await supabase
          .from('departments')
          .insert(departmentData)

        if (error) throw error

        setMessage('Department added successfully!')
      } else {
        // UPDATE DEPARTMENT

        const { data, error } = await supabase
          .from('departments')
          .update(departmentData)
          .eq('id', editingId)
          .select('id')

        if (error) throw error

        if (!data?.length) {
          throw new Error('Department could not be updated.')
        }

        setMessage('Department updated successfully!')
      }

      setShowForm(false)
      setEditingId(null)
      setName('')
      setDescription('')

      await loadDepartments()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save department.'
      )
    } finally {
      setSaving(false)
    }
  }

  // DELETE DEPARTMENT

  async function deleteDepartment(department: Department) {
    if (!canEdit) {
      setError('Only Administrators can delete departments.')
      return
    }

    const confirmed = window.confirm(
      `Delete "${department.name}"?\n\n` +
      'Warning: Employees linked to this department may lose their department assignment.'
    )

    if (!confirmed) return

    setSaving(true)
    setError('')
    setMessage('')

    try {
      const { data, error } = await supabase
        .from('departments')
        .delete()
        .eq('id', department.id)
        .select('id')

      if (error) throw error

      if (!data?.length) {
        throw new Error('Department could not be deleted.')
      }

      setMessage('Department deleted successfully!')

      await loadDepartments()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to delete department.'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">

      {/* HEADER */}

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              Departments Management
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Real department records from Supabase PostgreSQL
            </p>
          </div>

          {canEdit && (
            <button
              onClick={openAddForm}
              disabled={saving}
              className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              + Add Department
            </button>
          )}
        </div>
      </div>

      {/* SUCCESS MESSAGE */}

      {message && (
        <div className="rounded-lg bg-green-50 p-4 text-green-700">
          {message}
        </div>
      )}

      {/* ERROR MESSAGE */}

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 p-4 text-red-700"
        >
          {error}
        </div>
      )}

      {/* ADD / EDIT FORM */}

      {showForm && canEdit && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-xl font-bold text-slate-800">
            {editingId === null
              ? 'Add New Department'
              : 'Edit Department'}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label className="mb-2 block text-sm font-medium">
                Department Name *
              </label>

              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Enter department name"
                className="w-full rounded-lg border border-slate-300 p-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Description
              </label>

              <textarea
                rows={3}
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Enter department description"
                className="w-full rounded-lg border border-slate-300 p-3"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white disabled:opacity-50"
              >
                {saving
                  ? 'Saving...'
                  : editingId === null
                    ? 'Save Department'
                    : 'Update Department'}
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => setShowForm(false)}
                className="rounded-lg bg-slate-200 px-6 py-3 font-semibold text-slate-700"
              >
                Cancel
              </button>
            </div>

          </form>
        </div>
      )}

      {/* DEPARTMENTS LIST */}

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-800">
            Department Records
          </h3>

          <button
            onClick={() => void loadDepartments()}
            disabled={loading || saving}
            className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p>Loading departments...</p>
        ) : departments.length === 0 ? (
          <p>No departments found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">

              <thead>
                <tr className="border-b bg-slate-100">
                  <th className="p-3">ID</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Description</th>

                  {canEdit && (
                    <th className="p-3">Actions</th>
                  )}
                </tr>
              </thead>

              <tbody>
                {departments.map(department => (
                  <tr
                    key={department.id}
                    className="border-b hover:bg-slate-50"
                  >
                    <td className="p-3">
                      {department.id}
                    </td>

                    <td className="p-3 font-semibold">
                      {department.name}
                    </td>

                    <td className="p-3">
                      {department.description ?? 'N/A'}
                    </td>

                    {canEdit && (
                      <td className="p-3">
                        <div className="flex gap-2">

                          <button
                            onClick={() => openEditForm(department)}
                            disabled={saving}
                            className="rounded-lg bg-amber-100 px-3 py-2 text-amber-800 disabled:opacity-50"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => void deleteDepartment(department)}
                            disabled={saving}
                            className="rounded-lg bg-red-100 px-3 py-2 text-red-700 disabled:opacity-50"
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
        )}

      </div>
    </div>
  )
}