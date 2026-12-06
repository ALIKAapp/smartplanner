// Field definitions for each list in SmartPlanner.
// The app builds forms, tables, filters and CSV files from these.

export const OPTIONS = {
  side: ['bride', 'groom', 'both'],
  guestCat: ['family', 'friends', 'church', 'work', 'vip', 'other'],
  cardType: ['single', 'double', 'family'],
  cardStatus: ['notPrinted', 'printed', 'delivered'],
  rsvp: ['pending', 'confirmed', 'declined'],
  method: ['mpesa', 'tigo', 'airtel', 'halo', 'cash', 'bank', 'other'],
  budgetCat: ['venue', 'catering', 'drinks', 'decor', 'mc', 'music', 'photo', 'cake', 'transport', 'cards', 'attire', 'makeup', 'gifts', 'security', 'other'],
  vendorStatus: ['inquiry', 'booked', 'confirmed', 'completed', 'cancelled'],
  subcommittee: ['finance', 'decor', 'food', 'transport', 'protocol', 'entertainment', 'venue', 'cards', 'media', 'general'],
  priority: ['low', 'medium', 'high'],
  taskStatus: ['todo', 'doing', 'done'],
  yesno: ['no', 'yes'],
  eventType: ['wedding', 'sendoff', 'kitchen', 'birthday', 'graduation', 'corporate', 'funeral', 'other'],
};

// label prefix used in i18n for each option list
export const OPT_PREFIX = {
  side: 'side_', guestCat: 'cat_', cardType: 'card_', cardStatus: 'cs_', rsvp: 'rsvp_', method: 'm_',
  budgetCat: 'bc_', vendorStatus: 'vs_', subcommittee: 'sc_', priority: 'pr_', taskStatus: 'ts_', yesno: '', eventType: 't_',
};

export const sumPayments = (r) => (r.payments || []).reduce((s, p) => s + (Number(p.amount) || 0), 0);
export const pledgeStatus = (r) => {
  const paid = sumPayments(r), pledge = Number(r.pledge) || 0;
  if (paid <= 0) return 'unpaid';
  if (paid < pledge) return 'partial';
  if (paid === pledge || pledge === 0) return 'complete';
  return 'over';
};

// type: text | number | money | select | date | time | textarea | phone | member
export const MODULES = {
  guests: {
    icon: 'users', titleKey: 'name',
    fields: [
      { key: 'name', label: 'name', type: 'text', required: true, col: true },
      { key: 'phone', label: 'phone', type: 'phone', col: true },
      { key: 'side', label: 'side', type: 'select', options: 'side', col: true, filter: true },
      { key: 'category', label: 'category', type: 'select', options: 'guestCat', col: true, filter: true },
      { key: 'cardType', label: 'cardType', type: 'select', options: 'cardType', default: 'single' },
      { key: 'seats', label: 'seats', type: 'number', default: 1, col: true },
      { key: 'cardNo', label: 'cardNo', type: 'text', col: true },
      { key: 'cardStatus', label: 'cardStatus', type: 'select', options: 'cardStatus', default: 'notPrinted', col: true, filter: true, badge: true },
      { key: 'rsvp', label: 'rsvp', type: 'select', options: 'rsvp', default: 'pending', col: true, filter: true, badge: true },
      { key: 'table', label: 'table', type: 'text' },
      { key: 'notes', label: 'notes', type: 'textarea' },
    ],
    sort: (a, b) => (a.name || '').localeCompare(b.name || ''),
  },
  pledges: {
    icon: 'coins', titleKey: 'name', payments: true,
    fields: [
      { key: 'name', label: 'contributor', type: 'text', required: true, col: true },
      { key: 'phone', label: 'phone', type: 'phone', col: true },
      { key: 'category', label: 'category', type: 'select', options: 'guestCat', filter: true },
      { key: 'pledge', label: 'pledge', type: 'money', col: true },
      { key: '_paid', label: 'paid', type: 'money', computed: (r) => sumPayments(r), col: true },
      { key: '_balance', label: 'balance', type: 'money', computed: (r) => Math.max(0, (Number(r.pledge) || 0) - sumPayments(r)), col: true },
      { key: '_status', label: 'status', type: 'select', options: 'pstatus', computed: pledgeStatus, col: true, filter: true, badge: true },
      { key: 'dueDate', label: 'dueDate', type: 'date' },
      { key: 'cardIssued', label: 'cardIssued', type: 'select', options: 'yesno', default: 'no', filter: true },
      { key: 'notes', label: 'notes', type: 'textarea' },
    ],
    sort: (a, b) => (a.name || '').localeCompare(b.name || ''),
  },
  expenses: {
    icon: 'wallet', titleKey: 'item',
    fields: [
      { key: 'item', label: 'item', type: 'text', required: true, col: true },
      { key: 'category', label: 'category', type: 'select', options: 'budgetCat', col: true, filter: true },
      { key: 'planned', label: 'planned', type: 'money', col: true },
      { key: 'spent', label: 'actual', type: 'money', col: true },
      { key: 'paidBy', label: 'paidBy', type: 'member', col: true },
      { key: 'date', label: 'date', type: 'date', col: true },
      { key: 'notes', label: 'notes', type: 'textarea' },
    ],
    sort: (a, b) => (a.category || '').localeCompare(b.category || '') || (a.item || '').localeCompare(b.item || ''),
  },
  vendors: {
    icon: 'store', titleKey: 'name', payments: true,
    fields: [
      { key: 'name', label: 'vendor', type: 'text', required: true, col: true },
      { key: 'service', label: 'service', type: 'select', options: 'budgetCat', col: true, filter: true },
      { key: 'contact', label: 'contact', type: 'text' },
      { key: 'phone', label: 'phone', type: 'phone', col: true },
      { key: 'amount', label: 'contract', type: 'money', col: true },
      { key: '_paid', label: 'paid', type: 'money', computed: (r) => sumPayments(r), col: true },
      { key: '_balance', label: 'balance', type: 'money', computed: (r) => Math.max(0, (Number(r.amount) || 0) - sumPayments(r)), col: true },
      { key: 'status', label: 'status', type: 'select', options: 'vendorStatus', default: 'inquiry', col: true, filter: true, badge: true },
      { key: 'dueDate', label: 'dueDate', type: 'date' },
      { key: 'notes', label: 'notes', type: 'textarea' },
    ],
    sort: (a, b) => (a.service || '').localeCompare(b.service || ''),
  },
  tasks: {
    icon: 'check', titleKey: 'title',
    fields: [
      { key: 'title', label: 'task', type: 'text', required: true, col: true },
      { key: 'subcommittee', label: 'subcommittee', type: 'select', options: 'subcommittee', col: true, filter: true },
      { key: 'assignee', label: 'assignee', type: 'member', col: true },
      { key: 'dueDate', label: 'dueDate', type: 'date', col: true },
      { key: 'priority', label: 'priority', type: 'select', options: 'priority', default: 'medium', col: true, filter: true, badge: true },
      { key: 'status', label: 'status', type: 'select', options: 'taskStatus', default: 'todo', col: true, filter: true, badge: true },
      { key: 'notes', label: 'notes', type: 'textarea' },
    ],
    sort: (a, b) => ({ todo: 0, doing: 1, done: 2 }[a.status] - { todo: 0, doing: 1, done: 2 }[b.status]) || (a.dueDate || '9').localeCompare(b.dueDate || '9'),
  },
  programme: {
    icon: 'clock', titleKey: 'activity',
    fields: [
      { key: 'start', label: 'startTime', type: 'time', required: true, col: true },
      { key: 'end', label: 'endTime', type: 'time', col: true },
      { key: 'activity', label: 'activity', type: 'text', required: true, col: true },
      { key: 'responsible', label: 'responsible', type: 'member', col: true },
      { key: 'location', label: 'location', type: 'text', col: true },
      { key: 'notes', label: 'notes', type: 'textarea' },
    ],
    sort: (a, b) => (a.start || '').localeCompare(b.start || ''),
  },
  meetings: {
    icon: 'chat', titleKey: 'date',
    fields: [
      { key: 'date', label: 'date', type: 'date', required: true, col: true },
      { key: 'time', label: 'time', type: 'time', col: true },
      { key: 'venue', label: 'venue', type: 'text', col: true },
      { key: 'attendance', label: 'attendance', type: 'number', col: true },
      { key: 'collected', label: 'collectedAtMeeting', type: 'money', col: true },
      { key: 'agenda', label: 'agenda', type: 'textarea' },
      { key: 'minutes', label: 'minutes', type: 'textarea' },
    ],
    sort: (a, b) => (b.date || '').localeCompare(a.date || ''),
  },
  reminders: {
    icon: 'bell', titleKey: 'title',
    fields: [
      { key: 'title', label: 'reminder', type: 'text', required: true, col: true },
      { key: 'date', label: 'date', type: 'date', required: true, col: true },
      { key: 'time', label: 'time', type: 'time', col: true },
      { key: 'done', label: 'done', type: 'select', options: 'yesno', default: 'no', col: true, filter: true },
      { key: 'notes', label: 'notes', type: 'textarea' },
    ],
    sort: (a, b) => (a.date || '').localeCompare(b.date || ''),
  },
};

OPTIONS.pstatus = ['unpaid', 'partial', 'complete', 'over'];
OPT_PREFIX.pstatus = 'ps_';
