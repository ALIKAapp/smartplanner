// English / Kiswahili text for SmartPlanner.
// To change any wording, edit it here.

const en = {
  appTagline: 'Plan every event, together.',
  demoBanner: 'Demo mode: data is saved on this device only. Connect the live database to share with your committee.',
  // auth
  signIn: 'Sign in', signUp: 'Create account', signOut: 'Sign out', fullName: 'Full name', email: 'Email', password: 'Password',
  forgotPassword: 'Forgot password?', sendReset: 'Send reset link', resetSent: 'Check your email for a reset link.',
  noAccount: "Don't have an account?", haveAccount: 'Already have an account?', backToSignIn: 'Back to sign in',
  welcomeBack: 'Welcome back', createYourAccount: 'Create your account', authIntro: 'Guests, michango, budget, vendors and committee tasks, all in one place with live updates.',
  'auth/invalid-credential': 'Wrong email or password.', 'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/weak-password': 'Password must be at least 6 characters.', 'auth/invalid-email': 'That email address is not valid.',
  'auth/too-many-requests': 'Too many attempts. Wait a moment and try again.', 'demo/no-reset': 'Password reset works once the live database is connected.',
  'join/not-found': 'No event found with that code.', 'auth/check-email': 'Check your email to confirm your account, then sign in.',
  newPassword: 'New password', setNewPassword: 'Set a new password', passwordUpdated: 'Password updated', genericError: 'Something went wrong. Please try again.',
  // events
  myEvents: 'My events', newEvent: 'New event', joinEvent: 'Join with code', joinCode: 'Join code', join: 'Join',
  joinHelp: 'Ask the event owner for the 6-letter code.', noEvents: 'No events yet', noEventsHelp: 'Create your first event, or join your committee with a code.',
  eventName: 'Event name', eventType: 'Event type', eventDate: 'Event date', eventTime: 'Start time', venue: 'Venue',
  budgetTotal: 'Total budget (TSh)', pledgeTarget: 'Michango target (TSh)', brideName: 'Bride', groomName: 'Groom', hostNames: 'Hosts / family names',
  daysToGo: 'days to go', dayToGo: 'day to go', today: 'Today!', eventPassed: 'Event passed', members: 'members', open: 'Open',
  // nav
  dashboard: 'Dashboard', guests: 'Guests', pledges: 'Michango', budget: 'Budget', vendors: 'Vendors', tasks: 'Tasks',
  programme: 'Programme', meetings: 'Vikao', reminders: 'Reminders', committee: 'Committee', settings: 'Event settings', allEvents: 'All events',
  // common
  add: 'Add', save: 'Save', cancel: 'Cancel', edit: 'Edit', delete: 'Delete', search: 'Search…', all: 'All', notes: 'Notes', phone: 'Phone',
  name: 'Name', status: 'Status', category: 'Category', date: 'Date', time: 'Time', total: 'Total', actions: 'Actions', yes: 'Yes', no: 'No',
  confirmDelete: 'Delete this item? This cannot be undone.', saved: 'Saved', deleted: 'Deleted', copied: 'Copied',
  exportCsv: 'Export CSV', importCsv: 'Import CSV', importDone: 'Imported {n} rows', nothingHere: 'Nothing here yet', nothingHelp: 'Add the first one to get started.',
  noResults: 'No matches for your search or filter.', required: 'Required', amount: 'Amount', method: 'Method', receivedBy: 'Received by',
  showing: '{n} shown', of: 'of', more: 'More',
  // dashboard
  countdown: 'Countdown', guestCards: 'Invitation cards', people: 'people', confirmed: 'Confirmed', collected: 'Collected', pledged: 'Pledged',
  outstanding: 'Outstanding', spent: 'Spent', remaining: 'Remaining', cashOnHand: 'Cash on hand', cashHelp: 'Michango collected minus money spent',
  openTasks: 'Open tasks', overdue: 'Overdue', vendorBalance: 'Owed to vendors', upcoming: 'Coming up', recentActivity: 'Live activity',
  noUpcoming: 'Nothing due in the next 14 days.', noActivity: 'Changes by any committee member appear here instantly.',
  ofTarget: 'of target', ofBudget: 'of budget', viewAll: 'View all', liveNow: 'Live', budgetUsed: 'Budget used',
  // guests
  side: 'Side', cardType: 'Card type', cardNo: 'Card no.', cardStatus: 'Card status', rsvp: 'RSVP', table: 'Table', seats: 'People',
  side_bride: "Bride's side", side_groom: "Groom's side", side_both: 'Both / joint',
  cat_family: 'Family', cat_friends: 'Friends', cat_church: 'Church / mosque', cat_work: 'Work', cat_vip: 'VIP', cat_other: 'Other',
  card_single: 'Single', card_double: 'Double', card_family: 'Family',
  cs_notPrinted: 'Not printed', cs_printed: 'Printed', cs_delivered: 'Delivered',
  rsvp_pending: 'Pending', rsvp_confirmed: 'Confirmed', rsvp_declined: 'Declined',
  // pledges
  contributor: 'Contributor', contributorsN: 'contributors', pledge: 'Pledge', paid: 'Paid', balance: 'Balance', dueDate: 'Due date', recordPayment: 'Record payment',
  payments: 'Payments', noPayments: 'No payments recorded yet.', cardIssued: 'Card issued',
  ps_unpaid: 'Not paid', ps_partial: 'Part paid', ps_complete: 'Fully paid', ps_over: 'Overpaid',
  m_mpesa: 'M-Pesa', m_tigo: 'Mixx by Yas', m_airtel: 'Airtel Money', m_halo: 'HaloPesa', m_cash: 'Cash', m_bank: 'Bank', m_other: 'Other',
  // budget
  item: 'Item', planned: 'Planned', actual: 'Spent', paidBy: 'Paid by', overBudget: 'Over budget', addToExpenses: 'Vendor payments are added to the budget automatically.',
  bc_venue: 'Venue', bc_catering: 'Food & catering', bc_drinks: 'Drinks', bc_decor: 'Decor', bc_mc: 'MC', bc_music: 'Music / DJ / band',
  bc_photo: 'Photo & video', bc_cake: 'Cake', bc_transport: 'Transport', bc_cards: 'Cards & printing', bc_attire: 'Outfits',
  bc_makeup: 'Makeup & hair', bc_gifts: 'Gifts', bc_security: 'Security', bc_other: 'Other',
  // vendors
  vendor: 'Vendor', service: 'Service', contact: 'Contact person', contract: 'Contract amount',
  vs_inquiry: 'Asked for quote', vs_booked: 'Booked', vs_confirmed: 'Confirmed', vs_completed: 'Done', vs_cancelled: 'Cancelled',
  // tasks
  task: 'Task', subcommittee: 'Sub-committee', assignee: 'Assigned to', priority: 'Priority',
  sc_finance: 'Finance', sc_decor: 'Decor', sc_food: 'Food & drinks', sc_transport: 'Transport', sc_protocol: 'Protocol & reception',
  sc_entertainment: 'Entertainment', sc_venue: 'Venue', sc_cards: 'Cards & guests', sc_media: 'Media', sc_general: 'General',
  pr_low: 'Low', pr_medium: 'Medium', pr_high: 'High', ts_todo: 'To do', ts_doing: 'In progress', ts_done: 'Done', markDone: 'Mark done',
  // programme
  startTime: 'Start', endTime: 'End', activity: 'Activity', responsible: 'Responsible', location: 'Location', printProgramme: 'Print',
  // meetings
  agenda: 'Agenda', attendance: 'Attendance', collectedAtMeeting: 'Collected at kikao', minutes: 'Minutes / decisions', nextMeeting: 'Next kikao',
  // reminders
  reminder: 'Reminder', done: 'Done', autoReminders: 'Automatic reminders', myReminders: 'Committee reminders',
  r_task: 'Task due', r_vendor: 'Vendor payment due', r_pledge: 'Pledge due', r_meeting: 'Kikao', r_custom: 'Reminder', r_event: 'Event day',
  // committee
  inviteTitle: 'Invite your committee', inviteHelp: 'Share this code. Members create an account, tap “Join with code” and enter it.',
  copyCode: 'Copy code', role: 'Role', position: 'Position', role_owner: 'Owner', role_admin: 'Admin', role_member: 'Member',
  removeMember: 'Remove', you: 'you', positionPh: 'e.g. Mwenyekiti, Katibu, Mweka hazina',
  // settings
  saveChanges: 'Save changes', dangerZone: 'Danger zone', deleteEvent: 'Delete event', deleteEventConfirm: 'Type the event name to delete it and all its data:',
  backup: 'Backup', downloadBackup: 'Download full backup', backupHelp: 'Saves every list in this event as one file.',
  language: 'Language',
  // types
  t_wedding: 'Wedding', t_sendoff: 'Send-off', t_kitchen: 'Kitchen party', t_birthday: 'Birthday', t_graduation: 'Graduation',
  t_corporate: 'Corporate event', t_funeral: 'Funeral / memorial', t_other: 'Other',
  // activity
  a_added: 'added', a_updated: 'updated', a_deleted: 'deleted', a_paid: 'recorded a payment of', a_for: 'for',
  e_guests: 'guest', e_pledges: 'contributor', e_expenses: 'budget item', e_vendors: 'vendor', e_tasks: 'task', e_programme: 'programme item',
  e_meetings: 'kikao', e_reminders: 'reminder', joined: 'joined the committee',
};

const sw = {
  appTagline: 'Panga kila shughuli, kwa pamoja.',
  demoBanner: 'Hali ya majaribio: taarifa zinahifadhiwa kwenye kifaa hiki tu. Unganisha database ili kamati yote ione.',
  signIn: 'Ingia', signUp: 'Fungua akaunti', signOut: 'Toka', fullName: 'Jina kamili', email: 'Barua pepe', password: 'Nenosiri',
  forgotPassword: 'Umesahau nenosiri?', sendReset: 'Tuma link ya kubadilisha', resetSent: 'Angalia email yako, tumekutumia link.',
  noAccount: 'Huna akaunti?', haveAccount: 'Tayari una akaunti?', backToSignIn: 'Rudi kuingia',
  welcomeBack: 'Karibu tena', createYourAccount: 'Fungua akaunti yako', authIntro: 'Wageni, michango, bajeti, wazabuni na kazi za kamati, vyote sehemu moja na taarifa za papo hapo.',
  'auth/invalid-credential': 'Email au nenosiri si sahihi.', 'auth/email-already-in-use': 'Tayari kuna akaunti yenye email hii.',
  'auth/weak-password': 'Nenosiri liwe na herufi 6 au zaidi.', 'auth/invalid-email': 'Email hii si sahihi.',
  'auth/too-many-requests': 'Umejaribu mara nyingi. Subiri kidogo ujaribu tena.', 'demo/no-reset': 'Kubadilisha nenosiri kunafanya kazi baada ya kuunganisha database.',
  'join/not-found': 'Hakuna shughuli yenye code hiyo.', 'auth/check-email': 'Angalia email yako uthibitishe akaunti, kisha uingie.',
  newPassword: 'Nenosiri jipya', setNewPassword: 'Weka nenosiri jipya', passwordUpdated: 'Nenosiri limebadilishwa', genericError: 'Kuna tatizo limetokea. Jaribu tena.',
  myEvents: 'Shughuli zangu', newEvent: 'Shughuli mpya', joinEvent: 'Jiunge kwa code', joinCode: 'Code ya kujiunga', join: 'Jiunge',
  joinHelp: 'Muombe mwenye shughuli akupe code ya herufi 6.', noEvents: 'Bado hakuna shughuli', noEventsHelp: 'Anzisha shughuli yako ya kwanza, au jiunge na kamati yako kwa code.',
  eventName: 'Jina la shughuli', eventType: 'Aina ya shughuli', eventDate: 'Tarehe ya shughuli', eventTime: 'Muda wa kuanza', venue: 'Ukumbi / mahali',
  budgetTotal: 'Bajeti yote (TSh)', pledgeTarget: 'Lengo la michango (TSh)', brideName: 'Bibi harusi', groomName: 'Bwana harusi', hostNames: 'Wenyeji / familia',
  daysToGo: 'siku zimebaki', dayToGo: 'siku imebaki', today: 'Ni leo!', eventPassed: 'Imeshapita', members: 'wanakamati', open: 'Fungua',
  dashboard: 'Muhtasari', guests: 'Wageni', pledges: 'Michango', budget: 'Bajeti', vendors: 'Wazabuni', tasks: 'Kazi',
  programme: 'Ratiba', meetings: 'Vikao', reminders: 'Vikumbusho', committee: 'Kamati', settings: 'Mipangilio', allEvents: 'Shughuli zote',
  add: 'Ongeza', save: 'Hifadhi', cancel: 'Ghairi', edit: 'Hariri', delete: 'Futa', search: 'Tafuta…', all: 'Zote', notes: 'Maelezo', phone: 'Simu',
  name: 'Jina', status: 'Hali', category: 'Kundi', date: 'Tarehe', time: 'Muda', total: 'Jumla', actions: 'Vitendo', yes: 'Ndiyo', no: 'Hapana',
  confirmDelete: 'Ufute hiki? Hakitarudi tena.', saved: 'Imehifadhiwa', deleted: 'Imefutwa', copied: 'Imenakiliwa',
  exportCsv: 'Pakua CSV', importCsv: 'Weka CSV', importDone: 'Imeweka mistari {n}', nothingHere: 'Bado hakuna kitu', nothingHelp: 'Ongeza cha kwanza uanze.',
  noResults: 'Hakuna kinacholingana na utafutaji wako.', required: 'Lazima', amount: 'Kiasi', method: 'Njia', receivedBy: 'Amepokea',
  showing: '{n} zinaonekana', of: 'kati ya', more: 'Zaidi',
  countdown: 'Siku zilizobaki', guestCards: 'Kadi za mwaliko', people: 'watu', confirmed: 'Wamethibitisha', collected: 'Zimekusanywa', pledged: 'Ahadi',
  outstanding: 'Bado hazijalipwa', spent: 'Zimetumika', remaining: 'Zimebaki', cashOnHand: 'Pesa mkononi', cashHelp: 'Michango iliyokusanywa ukitoa matumizi',
  openTasks: 'Kazi zilizobaki', overdue: 'Zimechelewa', vendorBalance: 'Deni kwa wazabuni', upcoming: 'Zinazokuja', recentActivity: 'Yanayoendelea',
  noUpcoming: 'Hakuna kinachotakiwa ndani ya siku 14.', noActivity: 'Mabadiliko ya mwanakamati yeyote yataonekana hapa papo hapo.',
  ofTarget: 'ya lengo', ofBudget: 'ya bajeti', viewAll: 'Ona zote', liveNow: 'Live', budgetUsed: 'Bajeti iliyotumika',
  side: 'Upande', cardType: 'Aina ya kadi', cardNo: 'Na. ya kadi', cardStatus: 'Hali ya kadi', rsvp: 'Kuthibitisha', table: 'Meza', seats: 'Watu',
  side_bride: 'Upande wa bibi harusi', side_groom: 'Upande wa bwana harusi', side_both: 'Pande zote',
  cat_family: 'Familia', cat_friends: 'Marafiki', cat_church: 'Kanisa / msikiti', cat_work: 'Kazini', cat_vip: 'VIP', cat_other: 'Wengine',
  card_single: 'Single', card_double: 'Double', card_family: 'Familia',
  cs_notPrinted: 'Haijachapishwa', cs_printed: 'Imechapishwa', cs_delivered: 'Imefikishwa',
  rsvp_pending: 'Bado', rsvp_confirmed: 'Atakuja', rsvp_declined: 'Hatakuja',
  contributor: 'Mchangiaji', contributorsN: 'wachangiaji', pledge: 'Ahadi', paid: 'Amelipa', balance: 'Salio', dueDate: 'Tarehe ya mwisho', recordPayment: 'Weka malipo',
  payments: 'Malipo', noPayments: 'Bado hakuna malipo.', cardIssued: 'Amepewa kadi',
  ps_unpaid: 'Hajalipa', ps_partial: 'Amelipa sehemu', ps_complete: 'Amemaliza', ps_over: 'Amezidisha',
  m_mpesa: 'M-Pesa', m_tigo: 'Mixx by Yas', m_airtel: 'Airtel Money', m_halo: 'HaloPesa', m_cash: 'Taslimu', m_bank: 'Benki', m_other: 'Nyingine',
  item: 'Kitu', planned: 'Makadirio', actual: 'Zimetumika', paidBy: 'Amelipa nani', overBudget: 'Imezidi bajeti', addToExpenses: 'Malipo ya wazabuni yanaingia kwenye bajeti yenyewe.',
  bc_venue: 'Ukumbi', bc_catering: 'Chakula', bc_drinks: 'Vinywaji', bc_decor: 'Mapambo', bc_mc: 'MC', bc_music: 'Muziki / DJ / bendi',
  bc_photo: 'Picha na video', bc_cake: 'Keki', bc_transport: 'Usafiri', bc_cards: 'Kadi na uchapishaji', bc_attire: 'Mavazi',
  bc_makeup: 'Urembo na nywele', bc_gifts: 'Zawadi', bc_security: 'Ulinzi', bc_other: 'Mengineyo',
  vendor: 'Mzabuni', service: 'Huduma', contact: 'Mtu wa kuwasiliana', contract: 'Gharama ya mkataba',
  vs_inquiry: 'Tumeomba bei', vs_booked: 'Tumemuweka', vs_confirmed: 'Imethibitishwa', vs_completed: 'Amemaliza', vs_cancelled: 'Imeghairiwa',
  task: 'Kazi', subcommittee: 'Kamati ndogo', assignee: 'Anayehusika', priority: 'Umuhimu',
  sc_finance: 'Fedha', sc_decor: 'Mapambo', sc_food: 'Chakula na vinywaji', sc_transport: 'Usafiri', sc_protocol: 'Itifaki na mapokezi',
  sc_entertainment: 'Burudani', sc_venue: 'Ukumbi', sc_cards: 'Kadi na wageni', sc_media: 'Picha na media', sc_general: 'Jumla',
  pr_low: 'Kawaida', pr_medium: 'Wastani', pr_high: 'Muhimu sana', ts_todo: 'Bado', ts_doing: 'Inaendelea', ts_done: 'Imekamilika', markDone: 'Imekamilika',
  startTime: 'Kuanza', endTime: 'Kumaliza', activity: 'Tukio', responsible: 'Anayesimamia', location: 'Mahali', printProgramme: 'Chapisha',
  agenda: 'Ajenda', attendance: 'Waliohudhuria', collectedAtMeeting: 'Michango ya kikao', minutes: 'Kumbukumbu / maamuzi', nextMeeting: 'Kikao kijacho',
  reminder: 'Kikumbusho', done: 'Imekamilika', autoReminders: 'Vikumbusho vya moja kwa moja', myReminders: 'Vikumbusho vya kamati',
  r_task: 'Kazi inatakiwa', r_vendor: 'Malipo ya mzabuni', r_pledge: 'Ahadi inatakiwa', r_meeting: 'Kikao', r_custom: 'Kikumbusho', r_event: 'Siku ya shughuli',
  inviteTitle: 'Alika kamati yako', inviteHelp: 'Wape code hii. Wafungue akaunti, wabonyeze “Jiunge kwa code” kisha waiweke.',
  copyCode: 'Nakili code', role: 'Nafasi kwenye mfumo', position: 'Cheo kwenye kamati', role_owner: 'Mmiliki', role_admin: 'Msimamizi', role_member: 'Mwanakamati',
  removeMember: 'Ondoa', you: 'wewe', positionPh: 'mf. Mwenyekiti, Katibu, Mweka hazina',
  saveChanges: 'Hifadhi mabadiliko', dangerZone: 'Hatari', deleteEvent: 'Futa shughuli', deleteEventConfirm: 'Andika jina la shughuli ili kuifuta pamoja na taarifa zake zote:',
  backup: 'Nakala ya akiba', downloadBackup: 'Pakua nakala kamili', backupHelp: 'Inahifadhi orodha zote za shughuli hii kwenye faili moja.',
  language: 'Lugha',
  t_wedding: 'Harusi', t_sendoff: 'Send-off', t_kitchen: 'Kitchen party', t_birthday: 'Siku ya kuzaliwa', t_graduation: 'Mahafali',
  t_corporate: 'Shughuli ya kampuni', t_funeral: 'Msiba / kumbukumbu', t_other: 'Nyingine',
  a_added: 'ameongeza', a_updated: 'amebadilisha', a_deleted: 'amefuta', a_paid: 'ameweka malipo ya', a_for: 'kwa',
  e_guests: 'mgeni', e_pledges: 'mchangiaji', e_expenses: 'kitu cha bajeti', e_vendors: 'mzabuni', e_tasks: 'kazi', e_programme: 'kipengele cha ratiba',
  e_meetings: 'kikao', e_reminders: 'kikumbusho', joined: 'amejiunga na kamati',
};

const dict = { en, sw };
let lang = localStorage.getItem('sp_lang') || 'en';

export const getLang = () => lang;
export const tAll = (key) => [en[key], sw[key]].filter(Boolean);
export const setLang = (l) => { lang = l; localStorage.setItem('sp_lang', l); document.documentElement.lang = l; };
export const t = (key, vars) => {
  let s = dict[lang][key] ?? dict.en[key] ?? key;
  if (vars) for (const k in vars) s = s.replace(`{${k}}`, vars[k]);
  return s;
};
document.documentElement.lang = lang;
