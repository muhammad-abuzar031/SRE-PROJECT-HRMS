import { useState, type FormEvent } from 'react'
import { supabase } from './supabaseClient'
import type { Role } from './demo'

type Props = {
  onSuccess: (role: Role) => void
}

const roleMap: Record<string, Role> = {
  hr_manager: 'HR Manager',
  employee: 'Employee',
  department_manager: 'Line Manager',
  payroll_officer: 'Payroll Officer',
  admin: 'System Administrator'
}

export default function HRLogin({ onSuccess }: Props) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Step 1: Login using Supabase Authentication
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        })

      if (loginError || !data.user) {
        setError(loginError?.message ?? 'Login failed')
        return
      }

      // Step 2: Get user's role from Supabase database
      const { data: userRole, error: roleError } =
        await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', data.user.id)
          .single()

      // Step 3: Convert database role to website role
      const loggedInRole = roleMap[userRole?.role ?? '']

      if (roleError || !loggedInRole) {
        await supabase.auth.signOut()
        setError('Your account does not have an assigned HRMS role')
        return
      }

      // Step 4: Open dashboard according to assigned role
      onSuccess(loggedInRole)

    } catch {
      setError('Unable to connect. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: '#f1f5f9',
        padding: '20px'
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          background: '#ffffff',
          padding: '35px',
          borderRadius: '16px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.08)'
        }}
      >
        <h1
          style={{
            textAlign: 'center',
            fontSize: '28px',
            fontWeight: 'bold',
            color: '#1e293b',
            marginBottom: '8px'
          }}
        >
          SRE PROJECT
        </h1>

        <p
          style={{
            textAlign: 'center',
            color: '#64748b',
            marginBottom: '30px'
          }}
        >
          Human Resource Management System
        </p>

        <h2
          style={{
            fontSize: '20px',
            fontWeight: '600',
            marginBottom: '20px',
            color: '#334155'
          }}
        >
          Login to your account
        </h2>

        <form onSubmit={handleLogin}>
          <label
            htmlFor="hrms-email"
            style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: '500'
            }}
          >
            Email Address
          </label>

          <input
            id="hrms-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            autoComplete="email"
            style={{
              width: '100%',
              padding: '12px',
              marginBottom: '20px',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              boxSizing: 'border-box'
            }}
          />

          <label
            htmlFor="hrms-password"
            style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: '500'
            }}
          >
            Password
          </label>

          <input
            id="hrms-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
            autoComplete="current-password"
            style={{
              width: '100%',
              padding: '12px',
              marginBottom: '20px',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              boxSizing: 'border-box'
            }}
          />

          {error && (
            <p
              role="alert"
              style={{
                color: '#dc2626',
                marginBottom: '15px',
                fontSize: '14px'
              }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '13px',
              background: loading ? '#94a3b8' : '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p
          style={{
            textAlign: 'center',
            marginTop: '25px',
            color: '#64748b',
            fontSize: '13px'
          }}
        >
          Secure HRMS Login
        </p>
      </div>
    </div>
  )
}