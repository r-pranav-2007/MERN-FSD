export const formatAmount = (amount) => Number(amount).toLocaleString('en-IN')

export const formatDate = (value) => (value ? new Date(value).toLocaleString('en-IN') : '-')

export const formatDay = (value) => (value ? new Date(value).toLocaleDateString('en-IN') : '-')

export const loanLabel = (type) => type.charAt(0) + type.slice(1).toLowerCase()
