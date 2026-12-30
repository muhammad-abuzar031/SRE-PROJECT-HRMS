import { useEffect, useState } from 'react'

import {
  Bell,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Command,
  LayoutGrid,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  UsersRound,
  X
} from 'lucide-react'

import {
  type Demo,
  type Role,
  demoService,
  id,
  roles,
  seed,
  shortDate
} from './demo'

import Dashboard from './Dashboard'

import {
  AttendanceView,
  LeaveView
} from './People'

import {
  PayrollView,
  Performance,
  Recruitment
} from './Operations'

import {
  Notices,
  Reports,
  SelfService,
  SettingsView,
  Users,
  showAnnouncement,
  visibleNotifications
} from './Support'

import {
  Avatar,
  Empty,
  Modal,
  type DialogData,
  iconButton,
  primary,
  secondary
} from './ui'

import {
  descriptions,
  employeeForm,
  leaveForm,
  navigation,
  type Workspace
} from './workspace'

import HRLogin from './HRLogin'
import DatabaseTest from './DatabaseTest'
import SupabaseEmployees from './SupabaseEmployees'
import SupabaseDepartments from './SupabaseDepartments'
import { supabase } from './supabaseClient'


// ==========================================
// BRAND
// ==========================================

function Brand({
  light = false
}: {
  light?: boolean
}) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[#2864eb] text-white shadow-[0_3px_12px_#2355ce55]">
        <LayoutGrid size={19} strokeWidth={2.4} />
      </span>

      <div>
        <div
          className={`text-[20px] font-bold leading-tight tracking-[-.045em] ${
            light ? 'text-white' : 'text-ink'
          }`}
        >
          SRE PROJECT
        </div>

        <div
          className={`text-xs font-medium ${
            light ? 'text-[#b6c5e0]' : 'text-slate-600'
          }`}
        >
          HR Management
        </div>
      </div>
    </div>
  )
}


// ==========================================
// MAIN APPLICATION
// ==========================================

function App() {
  const [data, setData] = useState(demoService.load)

  const [role, setRole] = useState<Role>('HR Manager')

  const [signed, setSigned] = useState(false)

  const [view, setView] = useState('dashboard')

  const [dialog, setDialog] = useState<DialogData>()

  const [menu, setMenu] = useState('')

  const [mobile, setMobile] = useState(false)

  const [toast, setToast] = useState('')

  const [query, setQuery] = useState('')


  // ==========================================
  // SAVE DEMO DATA FOR EXISTING SCREENS
  // ==========================================

  useEffect(() => {
    demoService.save(data)
  }, [data])


  // ==========================================
  // TOAST MESSAGE
  // ==========================================

  useEffect(() => {
    if (!toast) return

    const timeout = setTimeout(() => {
      setToast('')
    }, 4000)

    return () => clearTimeout(timeout)
  }, [toast])


  // ==========================================
  // KEYBOARD SHORTCUTS
  // ==========================================

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenu('')
        setMobile(false)
      }

      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === 'k' &&
        signed &&
        !dialog
      ) {
        e.preventDefault()

        document.getElementById('global-search')?.focus()
      }
    }

    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('keydown', onKey)
    }
  }, [signed, dialog])


  // ==========================================
  // NAVIGATION + DEPARTMENTS MENU
  // ==========================================

  // Agar workspace.ts mein Departments menu pehle
  // se added hai, to duplicate menu nahi banega.

  const pages = navigation.some(
    n => n.key === 'departments'
  )
    ? navigation
    : [
        ...navigation,
        {
          key: 'departments',
          label: 'Departments',
          pid: 'PID-26',
          icon: UsersRound,
          group: 'SYSTEM',
          access: [
            'System Administrator',
            'HR Manager'
          ]
        }
      ]

  const permitted = pages.filter(
    n => n.access.includes(role)
  )

  const active =
    permitted.find(n => n.key === view) ??
    permitted[0]


  // ==========================================
  // CHANGE PAGE
  // ==========================================

  function go(key: string) {
    if (!permitted.some(n => n.key === key)) {
      return
    }

    setView(key)
    setMenu('')
    setQuery('')
    setMobile(false)
    setDialog(undefined)

    window.scrollTo(0, 0)
  }


  // ==========================================
  // EXISTING DEMO WORKSPACE FUNCTIONS
  // ==========================================

  function change(
    mutate: (d: Demo) => void,
    message: string,
    record = 'Workspace'
  ) {
    setData(old => {
      const d = structuredClone(old)

      mutate(d)

      if (message) {
        d.audit.unshift({
          id: id('AUD'),

          user:
            data.accounts.find(
              a => a.role === role
            )?.name ?? role,

          action: message,

          date: new Date().toISOString(),

          record,

          details: `${role} updated ${record}.`
        })
      }

      return d
    })

    if (message) {
      setToast(message)
    }
  }


  const w: Workspace = {
    data,
    role,
    go,
    edit: setDialog,
    change,

    reset: () => {
      setData(seed())
      setToast('Demo data reset')
    }
  }


  // ==========================================
  // NOTIFICATIONS
  // ==========================================

  const notifications = visibleNotifications(w)

  const unread = notifications.filter(
    n => !n.read
  ).length

  const name =
    data.accounts.find(
      a => a.role === role
    )?.name ?? role


  // ==========================================
  // SEARCH
  // ==========================================

  const queryText = query.trim().toLowerCase()

  const results = permitted.filter(
    n =>
      !queryText ||
      `${n.label} ${descriptions[n.key] ?? ''}`
        .toLowerCase()
        .includes(queryText)
  )

  const employeeResults =
    queryText &&
    permitted.some(n => n.key === 'employees')
      ? data.people
          .filter(p =>
            `${p.name} ${p.id} ${p.department}`
              .toLowerCase()
              .includes(queryText)
          )
          .slice(0, 4)
      : []


  const shell =
    'absolute z-40 w-[min(335px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900'


  const printedDate = new Date().toLocaleDateString(
    'en-GB',
    {
      weekday: 'short',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }
  )


  // ==========================================
  // SUPABASE LOGIN FOR ALL FIVE ROLES
  // ==========================================

  if (!signed) {
    return (
      <HRLogin
        onSuccess={loggedInRole => {
          setRole(loggedInRole)

          setView('dashboard')

          setMenu('')

          setSigned(true)
        }}
      />
    )
  }


  // ==========================================
  // WEBSITE LAYOUT
  // ==========================================

  return (
    <div
      className={`${
        data.dark ? 'dark ' : ''
      }min-h-screen bg-canvas dark:bg-[#0b1323] dark:text-slate-100`}
    >

      {/* MOBILE NAVIGATION BACKGROUND */}

      {mobile && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-slate-950/55 lg:hidden"
          onClick={() => setMobile(false)}
        />
      )}


      {/* ======================================
          SIDEBAR
      ====================================== */}

      <aside
        aria-label="Primary navigation"
        className={`${
          mobile ? 'flex' : 'hidden'
        } fixed inset-y-0 left-0 z-40 w-[240px] flex-col bg-[#132544] text-white lg:flex`}
      >

        {/* LOGO */}

        <div className="flex h-[73px] shrink-0 items-center justify-between border-b border-white/10 px-5">

          <Brand light />

          <button
            className="grid size-11 place-items-center rounded-lg hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
            onClick={() => setMobile(false)}
          >
            <X size={20} />
          </button>

        </div>


        {/* NAVIGATION ITEMS */}

        <nav className="flex-1 overflow-y-auto px-3 py-4">

          {[
            'WORKSPACE',
            'MANAGEMENT',
            'SYSTEM'
          ].map(
            group =>
              permitted.some(
                n => n.group === group
              ) && (
                <div
                  key={group}
                  className="mb-4"
                >

                  <div className="px-3 pb-2 text-xs font-semibold tracking-[.095em] text-[#aebfdc]">
                    {group}
                  </div>

                  {permitted
                    .filter(
                      n => n.group === group
                    )
                    .map(
                      ({
                        key,
                        label,
                        icon: Icon
                      }) => (
                        <button
                          key={key}

                          aria-current={
                            active.key === key
                              ? 'page'
                              : undefined
                          }

                          onClick={() => go(key)}

                          className={`relative flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm transition-colors ${
                            active.key === key
                              ? 'bg-[#235ad0] font-semibold text-white'
                              : 'font-medium text-[#d3dded] hover:bg-white/10 hover:text-white'
                          }`}
                        >

                          <Icon
                            size={18}
                            strokeWidth={1.8}
                            className="shrink-0"
                          />

                          {label}

                          {active.key === key && (
                            <span className="ml-auto size-1.5 shrink-0 rounded-full bg-[#9fc5ff]" />
                          )}

                        </button>
                      )
                    )}

                </div>
              )
          )}

        </nav>


        {/* SIGNED-IN ROLE */}

        <div className="shrink-0 border-t border-white/10 p-3">

          <div className="relative rounded-xl border border-[#415475] bg-[#1b3155] px-3 py-2">

            <div className="flex items-center gap-2 text-xs font-bold tracking-[.075em] text-[#b9cbea]">

              <ShieldCheck size={14} />

              SIGNED-IN ROLE

            </div>

            <label className="relative mt-1 block">

              <span className="sr-only">
                Signed-in role
              </span>

              <select
                className="min-h-11 w-full appearance-none rounded-lg border border-white/15 bg-[#253e65] py-1 pl-2.5 pr-8 text-sm font-semibold text-white"
                value={role}
                disabled
              >

                {roles.map(r => (
                  <option key={r}>
                    {r}
                  </option>
                ))}

              </select>

              <ChevronsUpDown
                size={15}
                className="pointer-events-none absolute right-2.5 top-3.5 text-[#b9cbea]"
              />

            </label>

          </div>

        </div>

      </aside>


      {/* ======================================
          MAIN WEBSITE AREA
      ====================================== */}

      <div className="min-w-0 lg:ml-[240px]">


        {/* ====================================
            TOP HEADER
        ==================================== */}

        <header className="relative z-20 flex h-[73px] items-center justify-between gap-2 border-b border-[#e4e9f2] bg-white px-3 dark:border-slate-700 dark:bg-slate-900 sm:gap-4 sm:px-7">

          {/* SEARCH AREA */}

          <div className="flex min-w-0 flex-1 items-center gap-1 sm:gap-3">

            <button
              className={`${iconButton} lg:hidden`}
              aria-label="Open sidebar"
              aria-expanded={mobile}
              onClick={() => setMobile(true)}
            >
              <Menu size={22} />
            </button>


            <div
              className="relative w-full max-w-[335px]"

              onBlur={e => {
                if (
                  !e.currentTarget.contains(
                    e.relatedTarget
                  )
                ) {
                  setMenu(
                    m =>
                      m === 'search'
                        ? ''
                        : m
                  )
                }
              }}
            >

              <Search
                size={17}
                className="pointer-events-none absolute left-3 top-3.5 text-slate-500"
              />

              <input
                id="global-search"
                aria-label="Search workspace"

                className="min-h-11 w-full rounded-lg border border-[#e7ecf4] bg-[#f7f9fc] pl-9 pr-2 text-sm placeholder:text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:placeholder:text-slate-300 sm:pr-[60px]"

                placeholder="Search anything..."

                value={query}

                onFocus={() => setMenu('search')}

                onChange={e => {
                  setQuery(e.target.value)
                  setMenu('search')
                }}

                onKeyDown={e => {
                  if (
                    e.key === 'Enter' &&
                    results[0]
                  ) {
                    go(results[0].key)
                  }
                }}
              />


              {/* KEYBOARD SHORTCUT */}

              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-2.5 hidden h-6 items-center gap-1 rounded border border-slate-200 bg-white px-1.5 text-xs font-semibold text-slate-600 sm:flex"
              >
                <Command size={12} />
                K
              </span>


              {/* SEARCH RESULTS */}

              {menu === 'search' && (
                <div
                  className={`${shell} left-0 top-[calc(100%+9px)]`}
                >

                  <p className="border-b border-slate-100 px-4 py-3 text-sm font-semibold dark:border-slate-700">
                    Search workspace
                  </p>

                  <div className="max-h-[55dvh] overflow-auto p-1">

                    {results.map(
                      ({
                        key,
                        label,
                        icon: Icon
                      }) => (
                        <button
                          key={key}

                          className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm hover:bg-blue-50 dark:hover:bg-slate-800"

                          onClick={() => go(key)}
                        >

                          <Icon
                            className="text-brand"
                            size={16}
                          />

                          {label}

                        </button>
                      )
                    )}


                    {/* EXISTING DEMO SEARCH */}

                    {employeeResults.map(p => (
                      <button
                        key={p.id}

                        className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm hover:bg-blue-50 dark:hover:bg-slate-800"

                        onClick={() => {
                          setMenu('')
                          setQuery('')

                          setDialog({
                            title: p.name,
                            pid: 'PID-06',

                            subtitle:
                              `${p.id} · ${p.department}`,

                            content: (
                              <p className="break-words text-sm">
                                {p.title} · {p.email}
                              </p>
                            )
                          })
                        }}
                      >

                        <Avatar name={p.name} />

                        {p.name}

                      </button>
                    ))}


                    {!results.length &&
                      !employeeResults.length && (
                        <Empty label="No matching modules or employees." />
                      )}

                  </div>

                </div>
              )}

            </div>

          </div>


          {/* ==================================
              RIGHT SIDE HEADER
          ================================== */}

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-3">


            {/* NOTIFICATIONS */}

            {role !== 'Job Applicant' && (
              <div
                className="relative"

                onBlur={e => {
                  if (
                    !e.currentTarget.contains(
                      e.relatedTarget
                    )
                  ) {
                    setMenu(
                      m =>
                        m === 'bell'
                          ? ''
                          : m
                    )
                  }
                }}
              >

                <button
                  className={`${iconButton} relative`}

                  aria-label={`Notifications, ${unread} unread`}

                  aria-expanded={
                    menu === 'bell'
                  }

                  onClick={() =>
                    setMenu(
                      menu === 'bell'
                        ? ''
                        : 'bell'
                    )
                  }
                >

                  <Bell size={20} />

                  {unread > 0 && (
                    <span className="absolute right-1 top-1 grid min-h-[17px] min-w-[17px] place-items-center rounded-full border border-white bg-[#2258d9] px-0.5 text-xs font-bold text-white dark:border-slate-900">
                      {unread > 9 ? '9+' : unread}
                    </span>
                  )}

                </button>


                {/* NOTIFICATION DROPDOWN */}

                {menu === 'bell' && (
                  <div
                    className={`${shell} -right-12 top-full sm:right-0`}
                  >

                    <div className="flex items-center justify-between gap-1 border-b border-slate-100 p-3 dark:border-slate-700">

                      <strong className="text-sm">
                        Notifications
                      </strong>

                      <button
                        className={secondary}
                        onClick={() =>
                          go('notifications')
                        }
                      >
                        View all
                      </button>

                    </div>


                    {notifications
                      .slice(0, 5)
                      .map(n => (
                        <button
                          key={n.id}

                          className="block min-h-11 w-full border-b border-slate-100 px-4 py-2 text-left text-sm hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"

                          onClick={() => {
                            if (!n.read) {
                              change(
                                d => {
                                  d.notifications =
                                    d.notifications.map(
                                      x =>
                                        x.id === n.id
                                          ? {
                                              ...x,
                                              read: true
                                            }
                                          : x
                                    )
                                },
                                ''
                              )
                            }

                            setMenu('')

                            setDialog({
                              title: n.title,

                              subtitle:
                                shortDate(n.date),

                              content: (
                                <div className="space-y-3">

                                  <p className="text-sm">
                                    {n.body}
                                  </p>

                                  <button
                                    type="button"
                                    className={primary}

                                    onClick={() =>
                                      go(n.view)
                                    }
                                  >
                                    Open related module
                                  </button>

                                </div>
                              )
                            })
                          }}
                        >

                          <strong>
                            {n.title}
                          </strong>

                          <span className="block truncate text-slate-600 dark:text-slate-300">
                            {n.body}
                          </span>

                        </button>
                      ))}


                    {!notifications.length && (
                      <Empty label="No notifications yet." />
                    )}

                  </div>
                )}

              </div>
            )}


            <span className="mx-1 hidden h-8 w-px bg-slate-200 dark:bg-slate-700 sm:block" />


            {/* PROFILE MENU */}

            <div
              className="relative"

              onBlur={e => {
                if (
                  !e.currentTarget.contains(
                    e.relatedTarget
                  )
                ) {
                  setMenu(
                    m =>
                      m === 'profile'
                        ? ''
                        : m
                  )
                }
              }}
            >

              <button
                className="flex min-h-11 items-center gap-2 rounded-lg px-1 text-left hover:bg-slate-50 dark:hover:bg-slate-800"

                aria-label="Account menu"

                aria-expanded={
                  menu === 'profile'
                }

                onClick={() =>
                  setMenu(
                    menu === 'profile'
                      ? ''
                      : 'profile'
                  )
                }
              >

                <Avatar
                  name={name}
                  size="size-9"
                />

                <span className="hidden min-w-0 sm:block">

                  <strong className="block text-sm text-ink dark:text-white">
                    {name}
                  </strong>

                  <span className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    {role}
                  </span>

                </span>

                <ChevronDown
                  size={15}
                  className="hidden text-slate-600 dark:text-slate-300 sm:block"
                />

              </button>


              {menu === 'profile' && (
                <div
                  className={`${shell} right-0 top-full max-w-[225px] p-1`}
                >

                  <div className="px-3 py-2 text-sm font-semibold">
                    {role}
                  </div>


                  {role === 'Employee' && (
                    <button
                      className="block min-h-11 w-full rounded-lg px-3 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800"

                      onClick={() =>
                        go('self')
                      }
                    >
                      My profile
                    </button>
                  )}


                  {role !== 'Job Applicant' && (
                    <button
                      className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800"

                      onClick={() =>
                        go('settings')
                      }
                    >

                      <Settings size={16} />

                      Settings

                    </button>
                  )}


                  {/* SUPABASE SIGN OUT */}

                  <button
                    className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800"

                    onClick={async () => {
                      await supabase.auth.signOut()

                      setSigned(false)

                      setMenu('')
                    }}
                  >

                    <LogOut size={16} />

                    Sign out

                  </button>

                </div>
              )}

            </div>

          </div>

        </header>


        {/* ====================================
            MAIN CONTENT
        ==================================== */}

        <main
          id="main-content"

          className="mx-auto w-full max-w-[1680px] px-4 pb-8 pt-5 sm:px-7 sm:pt-6"
        >


          {/* SUPABASE DATABASE TEST */}

          {role === 'HR Manager' &&
            active.key === 'dashboard' && (
              <DatabaseTest />
            )}


          {/* PAGE HEADING */}

          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">

            <div className="min-w-0">

              <div className="flex flex-wrap items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">

                <span>
                  Workspace
                </span>

                <ChevronRight size={13} />

                <span className="font-semibold text-ink dark:text-white">
                  {active.label}
                </span>

              </div>


              <h1 className="mt-1.5 text-[28px] font-bold leading-tight tracking-[-.04em] text-ink dark:text-white sm:text-[31px]">

                {active.label}

              </h1>


              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">

                {active.key === 'dashboard'
                  ? 'Here’s an overview of your HR operations.'
                  : active.key === 'departments'
                    ? 'View and manage department records from Supabase.'
                    : descriptions[active.key]}

              </p>

            </div>


            <div className="flex items-center gap-2">

              {active.key === 'dashboard' ? (
                <div
                  className={`${secondary} cursor-default`}
                >

                  <CalendarDays
                    size={16}
                    className="text-slate-600 dark:text-slate-300"
                  />

                  {printedDate}

                </div>
              ) : (
                <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">

                  {active.pid}

                </span>
              )}

            </div>

          </div>


          {/* ==================================
              ALL HRMS MODULES
          ================================== */}

          <div key={`${role}:${active.key}`}>


            {/* DASHBOARD */}

            {active.key === 'dashboard' && (
              <Dashboard
                data={data}
                role={role}
                go={go}
                add={() => employeeForm(w)}
                request={() => leaveForm(w)}
                notice={key =>
                  showAnnouncement(w, key)
                }
              />
            )}


            {/* REAL EMPLOYEE CRUD */}

            {active.key === 'employees' && (
              <SupabaseEmployees />
            )}


            {/* REAL DEPARTMENTS CRUD */}

            {active.key === 'departments' && (
              <SupabaseDepartments
                canEdit={
                  role === 'System Administrator'
                }
              />
            )}


            {/* ATTENDANCE */}

            {active.key === 'attendance' && (
              <AttendanceView {...w} />
            )}


            {/* LEAVE MANAGEMENT */}

            {active.key === 'leave' && (
              <LeaveView {...w} />
            )}


            {/* PAYROLL */}

            {active.key === 'payroll' && (
              <PayrollView {...w} />
            )}


            {/* RECRUITMENT */}

            {(active.key === 'recruitment' ||
              active.key === 'careers') && (
              <Recruitment {...w} />
            )}


            {/* PERFORMANCE */}

            {active.key === 'performance' && (
              <Performance {...w} />
            )}


            {/* EMPLOYEE SELF SERVICE */}

            {active.key === 'self' && (
              <SelfService {...w} />
            )}


            {/* REPORTS */}

            {active.key === 'reports' && (
              <Reports {...w} />
            )}


            {/* NOTIFICATIONS */}

            {active.key === 'notifications' && (
              <Notices {...w} />
            )}


            {/* USER MANAGEMENT */}

            {active.key === 'users' && (
              <Users {...w} />
            )}


            {/* SETTINGS */}

            {active.key === 'settings' && (
              <SettingsView {...w} />
            )}

          </div>


          {/* ==================================
              FOOTER
          ================================== */}

          <footer className="mt-7 flex flex-wrap justify-between gap-2 border-t border-slate-200 py-4 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">

            <span>
              {data.company} · UMT Final Year Project
            </span>

            <span>
              {active.key === 'dashboard' &&
              role === 'Employee'
                ? 'PID-02'
                : active.pid}{' '}
              · Frontend demo
            </span>

          </footer>

        </main>

      </div>


      {/* ======================================
          DIALOG MODAL
      ====================================== */}

      {dialog && (
        <Modal
          data={dialog}
          close={() => setDialog(undefined)}
        />
      )}


      {/* ======================================
          SUCCESS TOAST MESSAGE
      ====================================== */}

      {toast && (
        <div
          role="status"

          className="fixed bottom-4 right-4 z-50 max-w-[calc(100vw-2rem)] rounded-xl border border-emerald-700 bg-emerald-900 px-4 py-3 text-sm font-semibold text-white shadow-lg"
        >
          {toast}
        </div>
      )}

    </div>
  )
}

export default App