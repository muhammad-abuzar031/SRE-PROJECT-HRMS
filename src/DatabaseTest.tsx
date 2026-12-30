import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'

type Employee = {
  id: number
  name: string
  email: string
  department: string | null
}

export default function DatabaseTest() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchEmployees() {
      const { data, error } = await supabase
        .from('employees')
        .select('id, name, email, department')
        .order('id', { ascending: true })

      if (error) {
        setError(error.message)
      } else {
        setEmployees(data ?? [])
      }

      setLoading(false)
    }

    fetchEmployees()
  }, [])

  return (
    <div
      style={{
        background: 'white',
        padding: '20px',
        marginBottom: '20px',
        borderRadius: '10px'
      }}
    >
      <h2
        style={{
          fontSize: '22px',
          fontWeight: 'bold',
          marginBottom: '15px'
        }}
      >
        Supabase Database Test
      </h2>

      {loading && <p>Loading employees...</p>}

      {error && (
        <p style={{ color: 'red' }}>
          Database Error: {error}
        </p>
      )}

      {!loading && !error && employees.length === 0 && (
        <p>No employees found.</p>
      )}

      {!loading && !error && employees.length > 0 && (
        <>
          <p style={{ color: 'green', marginBottom: '10px' }}>
            ✅ Supabase Database Connected Successfully!
          </p>

          {employees.map(emp => (
            <p key={emp.id}>
              {emp.name} — {emp.department ?? 'Not Assigned'}
            </p>
          ))}
        </>
      )}
    </div>
  )
}