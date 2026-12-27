import { createElement, useEffect, useState } from 'react'
import { AnimatePresence, motion as Motion } from 'motion/react'
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  CheckTickSquareIcon,
  FileIcon,
  Settings01Icon,
  UserCircleIcon,
} from './icons'
import { FAST_TRANSITION } from '../utils/motion'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  getCachedProjectMembers,
  getCachedProjectSummary,
  getProjectById,
  getProjectMembers,
} from '../services/projectService'
import { getTasks } from '../services/taskService'
import { ProjectDetailsSkeleton } from './Skeletons'
import TasksTab from './project-details/TasksTab'
import MembersTab from './project-details/MembersTab'
import NotesTab from './project-details/NotesTab'
import SettingsTab from './project-details/SettingsTab'
import { ROLE_CONFIG } from './project-details/sharedData'

const TABS = [
  { label: 'Tasks', icon: CheckTickSquareIcon },
  { label: 'Members', icon: UserCircleIcon },
  { label: 'Notes', icon: FileIcon },
  { label: 'Settings', icon: Settings01Icon },
]

const ProjectDetails = () => {
  const { projectId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const cachedSummary = getCachedProjectSummary(projectId)
  const cachedMembers = getCachedProjectMembers(projectId)

  const [project, setProject] = useState(() => cachedSummary.project)
  const [userRole, setUserRole] = useState(() => {
    if (cachedSummary.role) return cachedSummary.role
    const currentMember = cachedMembers?.find((member) => member.user?._id === user?._id)
    return currentMember?.role || 'member'
  })
  const [members, setMembers] = useState(() => cachedMembers || [])
  const [loading, setLoading] = useState(() => !cachedSummary.project)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('Tasks')

  useEffect(() => {
    let active = true

    // Kick off tasks fetch alongside project and members to avoid a sequential waterfall.
    getTasks(projectId).catch(() => {})

    getProjectById(projectId)
      .then((projectResponse) => {
        if (!active) return
        setProject(projectResponse?.data?.project || projectResponse?.data)
        setError('')
      })
      .catch(() => {
        if (active) {
          setProject(null)
          setError('Unable to load project. It may not exist or you may not have access.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    getProjectMembers(projectId)
      .then((membersResponse) => {
        if (!active) return
        const memberList = Array.isArray(membersResponse?.data) ? membersResponse.data : []
        setMembers(memberList)
        const currentMember = memberList.find((member) => member.user?._id === user?._id)
        setUserRole(currentMember?.role || 'member')
      })
      .catch(() => {})

    return () => { active = false }
  }, [projectId, user?._id])

  if (loading) return <ProjectDetailsSkeleton />

  if (error || !project) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fafafa] px-4">
        <div className="max-w-sm text-center">
          <AlertCircleIcon className="mx-auto mb-3 h-8 w-8 text-[#ee0000]" aria-hidden />
          <p className="text-sm font-medium text-[#171717]">{error || 'Project not found'}</p>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="mt-4 text-sm text-[#0070f3] hover:underline"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <section className="min-h-screen bg-[#fafafa] px-3 py-5 sm:px-6 sm:py-7">
      <div className="mx-auto max-w-[1180px] rounded-2xl border border-[#ebebeb] bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:p-6">
        {/* Header */}
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#4d4d4d] transition-colors hover:bg-[#f2f2f2] hover:text-[#171717]"
              aria-label="Back to dashboard"
            >
              <ArrowLeftIcon className="h-5 w-5" aria-hidden />
            </button>
            <div className="min-w-0">
              <div className="flex min-w-0 items-center gap-2">
                <h1 className="min-w-0 truncate text-xl font-semibold tracking-tight text-[#171717]">
                  {project.name}
                </h1>
                <span className={`shrink-0 rounded-sm px-2 py-0.5 text-[11px] font-medium ${ROLE_CONFIG[userRole]?.badge || ROLE_CONFIG.member.badge}`}>
                  {ROLE_CONFIG[userRole]?.label || 'Member'}
                </span>
              </div>
              {project.description && (
                <p className="mt-0.5 text-xs text-[#8f8f8f] truncate">{project.description}</p>
              )}
            </div>
          </div>
        </header>

        {/* Tab nav */}
        <nav
          className="mb-6 flex w-fit max-w-full overflow-x-auto overflow-y-hidden rounded-lg border border-[#ebebeb] bg-[#fafafa] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Project sections"
        >
          {TABS.map(({ label, icon: Icon }) => (
            <button
              key={label}
              type="button"
              onClick={() => setActiveTab(label)}
              className={`relative inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 px-3 text-sm transition-colors sm:px-4 ${
                activeTab === label
                  ? 'font-medium text-[#171717]'
                  : 'text-[#4d4d4d] hover:text-[#171717]'
              }`}
              aria-current={activeTab === label ? 'page' : undefined}
            >
              {activeTab === label && (
                <Motion.span
                  layoutId="project-details-active-tab"
                  transition={FAST_TRANSITION}
                  className="absolute inset-0 rounded-[7px] bg-[#f2f2f2]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                {createElement(Icon, { className: 'h-4 w-4' })}
                {label}
              </span>
            </button>
          ))}
        </nav>

        {/* Tab content */}
        <AnimatePresence mode="wait" initial={false}>
          <Motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={FAST_TRANSITION}
          >
            {activeTab === 'Tasks' && (
              <TasksTab projectId={projectId} members={members} userRole={userRole} />
            )}
            {activeTab === 'Members' && (
              <MembersTab
                projectId={projectId}
                userRole={userRole}
                currentUserId={user?._id}
                projectCreatedBy={project.createdBy?._id || project.createdBy}
                initialMembers={members}
                onMembersChange={setMembers}
              />
            )}
            {activeTab === 'Notes' && (
              <NotesTab projectId={projectId} userRole={userRole} />
            )}
            {activeTab === 'Settings' && (
              <SettingsTab
                project={project}
                userRole={userRole}
                onProjectDeleted={() => navigate('/dashboard')}
                onProjectUpdated={(updated) => updated && setProject((p) => ({ ...p, ...updated }))}
              />
            )}
          </Motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}

export default ProjectDetails
