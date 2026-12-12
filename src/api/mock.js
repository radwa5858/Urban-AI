const governorates = `Alexandria:الإسكندرية,Aswan:أسوان,Asyut:أسيوط,Beheira:البحيرة,Beni Suef:بني سويف,Cairo:القاهرة,Dakahlia:الدقهلية,Damietta:دمياط,Faiyum:الفيوم,Gharbia:الغربية,Giza:الجيزة,Ismailia:الإسماعيلية,Kafr El Sheikh:كفر الشيخ,Luxor:الأقصر,Matrouh:مطروح,Menoufia:المنوفية,Minya:المنيا,New Valley:الوادي الجديد,North Sinai:شمال سيناء,Port Said:بورسعيد,Qalyubia:القليوبية,Qena:قنا,Red Sea:البحر الأحمر,Sharqia:الشرقية,Sohag:سوهاج,South Sinai:جنوب سيناء,Suez:السويس`
  .split(',').map((item, i) => {
    const [nameEn, nameAr] = item.split(':')
    return { id: i + 1, nameEn, nameAr }
  })

const defaultTeams = [
  { id: 1, name: 'Road Repair Squad', issueType: 'ROAD_DAMAGE', username: 'team.road' },
  { id: 2, name: 'Garbage Collection Team', issueType: 'GARBAGE_ACCUMULATION', username: 'team.garbage' },
  { id: 3, name: 'Water Network Rapid Response', issueType: 'WATER_LEAKAGE', username: 'team.water' },
]

const makeStaff = (username, fullName, team) => ({
  username, fullName, teamId: team.id, teamName: team.name, issueType: team.issueType,
  password: '12345678', email: `${username}@urban-ai.eg`, mobile: '01011529558',
  role: 'MAINTENANCE', governorate: governorates[15],
})

const staff = [
  makeStaff('team.road', 'Hassan Ibrahim', defaultTeams[0]),
  makeStaff('team.garbage', 'Ahmed Ali', defaultTeams[1]),
  makeStaff('team.water', 'Mona Adel', defaultTeams[2]),
]

const admin = {
  username: 'admin.menoufia', fullName: 'Rania Farouk', password: '12345678',
  email: 'admin.menoufia@urban-ai.eg', mobile: '01011335938', role: 'ADMIN', governorate: governorates[15],
}

const read = (key) => JSON.parse(localStorage.getItem(key) || '[]')
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value))
const publicUser = ({ password, ...rest }) => rest
const score = (r) => ({ HIGH: 80, MEDIUM: 50, LOW: 25 }[r.priority])
const activeStatuses = ['ASSIGNED', 'IN_PROGRESS', 'PENDING_VERIFICATION']

function addNotification(username, message) {
  save('notifications', [
    ...read('notifications'),
    {
      id: Date.now() + Math.random(), username, message, read: false,
      reportCode: message.match(/UA-\d+/)?.[0], createdAt: new Date().toISOString(),
    },
  ])
}

export async function mock(path, { method = 'GET', body } = {}) {
  if (path === '/governorates') return governorates

  const removed = read('removed')
  const teams = [...defaultTeams, ...read('teams')]
  const allStaff = [...staff, admin, ...read('workers')].filter((u) => !removed.includes(u.username))

  if (path === '/auth/register') {
    const citizens = read('citizens')
    if ([...allStaff, ...citizens].some((u) => u.username === body.username))
      throw new Error('Username is already taken')
    const { confirmPassword, governorateId, ...data } = body
    save('citizens', [
      ...citizens,
      { ...data, role: 'CITIZEN', governorate: governorates[governorateId - 1], joinedAt: new Date().toISOString() },
    ])
    return null
  }

  if (path === '/auth/login') {
    const found = [...allStaff, ...read('citizens')].find(
      (u) => u.username === body.username && u.password === body.password && u.role === body.role,
    )
    if (!found || (found.role !== 'CITIZEN' && body.governorateId !== found.governorate.id))
      throw new Error('Wrong username, password or governorate')
    return { user: publicUser(found), accessToken: 'demo', expiresAt: '2099-01-01' }
  }

  const { user } = JSON.parse(localStorage.getItem('session'))
  const allReports = read('reports')
  const citizens = read('citizens')
  const assigned = ['ASSIGNED', 'IN_PROGRESS', 'PENDING_VERIFICATION', 'AWAITING_CONFIRMATION', 'RESOLVED']
  const inMyGovernorate = (r) => (r.governorateId ?? 16) === user.governorate.id
  const withName = (r) => ({
    ...r,
    citizenName: citizens.find((c) => c.username === r.username)?.fullName ?? r.username,
    aiVerdict: r.aiVerdict ?? 'NOT_VERIFIED',
    supporters: r.supporters ?? 1,
  })
  const visible = {
    CITIZEN: (r) => r.username === user.username,
    ADMIN: inMyGovernorate,
    MAINTENANCE: (r) => r.teamId === user.teamId && assigned.includes(r.status),
  }[user.role]
  const reports = allReports.filter(visible).map(withName)
  const notifications = read('notifications').filter((n) => n.username === user.username)
  const count = (...statuses) => reports.filter((r) => statuses.includes(r.status)).length
  const tally = (key) => {
    const out = {}
    reports.forEach((r) => { out[r[key]] = (out[r[key]] || 0) + 1 })
    return out
  }
  const teamStats = (team) => {
    const own = reports.filter((r) => r.teamId === team.id)
    const stars = own.filter((r) => r.confirmation?.confirmed).map((r) => r.confirmation.stars)
    return {
      ...team,
      membersCount: allStaff.filter((u) => u.teamId === team.id).length,
      activeTasks: own.filter((r) => activeStatuses.includes(r.status)).length,
      completed: own.filter((r) => r.status === 'RESOLVED').length,
      averageRating: stars.length ? stars.reduce((a, b) => a + b, 0) / stars.length : null,
      ratingsCount: stars.length,
    }
  }
  const citizenStats = (c) => {
    const own = reports.filter((r) => r.username === c.username)
    const fake = own.filter((r) => r.aiVerdict === 'POSSIBLE_FAKE').length
    return {
      ...publicUser(c),
      nationalIdMasked: `${String(c.nationalId).slice(0, 4)}•••••••${String(c.nationalId).slice(-3)}`,
      totalReports: own.length,
      resolved: own.filter((r) => r.status === 'RESOLVED').length,
      rejected: own.filter((r) => r.status === 'REJECTED' && r.aiVerdict !== 'POSSIBLE_FAKE').length,
      fakeReports: fake,
      fakeRate: own.length ? Math.round((fake / own.length) * 100) : 0,
      reports: own,
    }
  }

  if (path === '/dashboard/admin') {
    const open = reports.filter((r) => !['RESOLVED', 'REJECTED'].includes(r.status))
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const day = new Date()
      day.setDate(day.getDate() - (6 - i))
      return {
        label: `${day.getDate()}/${day.getMonth() + 1}`,
        count: reports.filter((r) => new Date(r.createdAt).toDateString() === day.toDateString()).length,
      }
    })
    return {
      openReports: open.length,
      underReview: count('UNDER_REVIEW'),
      inProgress: count('IN_PROGRESS'),
      pendingVerification: count('PENDING_VERIFICATION'),
      resolved: count('RESOLVED'),
      fakeOrFlagged: reports.filter((r) => r.aiVerdict === 'POSSIBLE_FAKE').length,
      byCategory: tally('issueType'),
      byStatus: tally('status'),
      last7Days,
      teamPerformance: teams.map((team) => ({ ...teamStats(team), rating: teamStats(team).averageRating })),
      topPriority: [...open].sort((a, b) => score(b) - score(a)).slice(0, 5).map((r) => ({ ...r, priorityScore: score(r) })),
    }
  }

  if (path === '/admin/reports') return reports
  if (path === '/admin/resolved')
    return reports.filter((r) => r.status === 'RESOLVED').map((r) => ({ ...r, stars: r.confirmation?.stars ?? null }))

  if (path === '/admin/teams' && method === 'POST') {
    save('teams', [...read('teams'), { id: 100 + read('teams').length, name: body.name, issueType: body.issueType }])
    return null
  }
  if (path === '/admin/teams') return teams.map(teamStats)

  if (path === '/admin/staff' && method === 'POST') {
    if ([...allStaff, ...citizens].some((u) => u.username === body.username))
      throw new Error('Username is already taken')
    const team = body.role === 'MAINTENANCE' ? teams.find((x) => x.id === body.teamId) : null
    const worker = {
      ...body, governorate: admin.governorate,
      ...(team && { teamId: team.id, teamName: team.name, issueType: team.issueType }),
    }
    save('workers', [...read('workers'), worker])
    return publicUser(worker)
  }
  if (path === '/admin/staff') return allStaff.map(publicUser)
  const removal = path.match(/^\/admin\/staff\/(.+)$/)
  if (removal && method === 'DELETE') {
    save('removed', [...removed, decodeURIComponent(removal[1])])
    return null
  }

  if (path === '/admin/citizens') return citizens.map(citizenStats)
  const citizen = path.match(/^\/admin\/citizens\/(.+)$/)
  if (citizen) return citizenStats(citizens.find((c) => c.username === decodeURIComponent(citizen[1])))

  const review = path.match(/^\/admin\/reports\/(\d+)\/review$/)
  if (review) {
    const report = allReports.find((r) => r.id === Number(review[1]))
    report.reviewNote = body.note
    if (body.valid) {
      const team = teams.find((x) => x.id === Number(body.teamId))
      Object.assign(report, {
        status: 'ASSIGNED', priority: body.priority, teamId: team.id, teamName: team.name,
        assignedAt: new Date().toISOString(),
      })
      addNotification(report.username, `Your report ${report.code} was accepted and assigned to a team`)
      addNotification(team.username, `Report ${report.code} was assigned to your team`)
    } else {
      report.status = 'REJECTED'
      addNotification(report.username, `Your report ${report.code} was rejected`)
    }
    save('reports', allReports)
    return withName(report)
  }

  if (path === '/dashboard/citizen') {
    const local = allReports.filter(inMyGovernorate)
    const resolved = local.filter((r) => r.status === 'RESOLVED').length
    return {
      total: reports.length,
      inProgress: count('IN_PROGRESS'),
      awaitingConfirmation: count('AWAITING_CONFIRMATION'),
      resolved: count('RESOLVED'),
      byStatus: tally('status'),
      recentReports: [...reports].reverse().slice(0, 5),
      pendingConfirmation: reports.find((r) => r.status === 'AWAITING_CONFIRMATION') || null,
      governorate: {
        newReports: local.filter((r) => r.status === 'UNDER_REVIEW').length,
        beingFixed: local.filter((r) => ['ASSIGNED', 'IN_PROGRESS'].includes(r.status)).length,
        resolutionRate: local.length ? Math.round((resolved / local.length) * 100) : 0,
      },
    }
  }

  if (path === '/dashboard/maintenance')
    return {
      teamName: user.teamName,
      newTasks: count('ASSIGNED'),
      inProgress: count('IN_PROGRESS'),
      awaitingVerification: count('PENDING_VERIFICATION', 'AWAITING_CONFIRMATION'),
      completed: count('RESOLVED'),
      myRating: null,
      todayTasks: reports.filter((r) => ['ASSIGNED', 'IN_PROGRESS'].includes(r.status)),
    }

  if (path === '/maintenance/tasks' || path === '/reports/mine') return reports

  const start = path.match(/^\/maintenance\/tasks\/(\d+)\/start$/)
  if (start) {
    const report = allReports.find((r) => r.id === Number(start[1]))
    if (report.status === 'ASSIGNED') {
      report.status = 'IN_PROGRESS'
      report.startedAt = new Date().toISOString()
    }
    save('reports', allReports)
    return withName(report)
  }

  const resolution = path.match(/^\/maintenance\/tasks\/(\d+)\/resolution$/)
  if (resolution) {
    const report = allReports.find((r) => r.id === Number(resolution[1]))
    report.resolution = { ...body, submittedAt: new Date().toISOString() }
    report.status = body.fixed ? 'PENDING_VERIFICATION' : 'RETURNED_TO_ADMIN'
    addNotification(
      admin.username,
      body.fixed ? `Repair submitted for ${report.code}, waiting for your verification` : `The team returned ${report.code} to you`,
    )
    save('reports', allReports)
    return withName(report)
  }

  const verify = path.match(/^\/admin\/reports\/(\d+)\/verify-repair$/)
  if (verify) {
    const report = allReports.find((r) => r.id === Number(verify[1]))
    const team = teams.find((x) => x.id === report.teamId)
    if (body.approved) {
      report.status = 'AWAITING_CONFIRMATION'
      report.verifiedAt = new Date().toISOString()
      addNotification(report.username, `The repair of ${report.code} is ready for your confirmation`)
    } else {
      report.status = 'IN_PROGRESS'
      addNotification(team.username, `The admin returned ${report.code} to your team`)
    }
    report.verifyNote = body.note
    save('reports', allReports)
    return withName(report)
  }

  const confirmation = path.match(/^\/reports\/(\d+)\/confirmation$/)
  if (confirmation) {
    const report = allReports.find((r) => r.id === Number(confirmation[1]))
    report.status = body.confirmed ? 'RESOLVED' : 'RETURNED_TO_ADMIN'
    report.confirmation = body
    report.resolvedAt = new Date().toISOString()
    save('reports', allReports)
    const team = teams.find((x) => x.id === report.teamId)
    addNotification(
      team.username,
      body.confirmed ? `The citizen confirmed ${report.code} and rated your team` : `The citizen did not confirm ${report.code}`,
    )
    return report
  }

  if (path.startsWith('/reports/')) return withName(allReports.find((r) => r.code === path.split('/')[2]))
  if (path === '/notifications') return notifications

  const readOne = path.match(/^\/notifications\/([\d.]+)\/read$/)
  if (readOne) {
    save('notifications', read('notifications').map((n) => (String(n.id) === readOne[1] ? { ...n, read: true } : n)))
    return null
  }

  if (path === '/notifications/read-all') {
    save('notifications', read('notifications').map((n) => (n.username === user.username ? { ...n, read: true } : n)))
    return notifications.length
  }
  if (path === '/users/me' && method === 'PATCH') return { ...user, ...body }
  if (path === '/users/me/password') return null
  throw new Error('Not available in demo mode')
}