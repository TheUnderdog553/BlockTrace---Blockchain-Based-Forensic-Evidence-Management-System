const SETTINGS_STORAGE_KEY = 'blocktraceSettings'
const DEFAULT_API_ENDPOINT = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? 'http://localhost:4000' : '')

const ORG_OPTIONS = {
  ForensicsOrg: { organization: 'ForensicsOrg', mspId: 'ForensicsOrgMSP' },
  PoliceOrg: { organization: 'PoliceOrg', mspId: 'PoliceOrgMSP' },
  CourtOrg: { organization: 'CourtOrg', mspId: 'CourtOrgMSP' }
}

const DEFAULT_SETTINGS = {
  organization: 'ForensicsOrg',
  mspId: 'ForensicsOrgMSP',
  operatorName: 'Investigator',
  notifications: true,
  autoVerify: false,
  apiEndpoint: DEFAULT_API_ENDPOINT,
  ipfsGateway: 'https://ipfs.io/ipfs/'
}

const normalizeSettings = (rawSettings = {}) => {
  const merged = { ...DEFAULT_SETTINGS, ...rawSettings }
  const selectedOrg = ORG_OPTIONS[merged.organization] || ORG_OPTIONS.ForensicsOrg

  return {
    ...merged,
    organization: selectedOrg.organization,
    mspId: selectedOrg.mspId
  }
}

export const getSettings = () => {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    return normalizeSettings(parsed)
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export const saveSettings = (nextSettings) => {
  const normalized = normalizeSettings(nextSettings)
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(normalized))
  window.dispatchEvent(new Event('blocktraceSettingsUpdated'))
  return normalized
}

export const getSelectedOrg = () => getSettings().organization

export const getSelectedMsp = () => getSettings().mspId

export const getSelectedActor = () => {
  const settings = getSettings()
  return {
    name: settings.operatorName,
    organization: settings.organization,
    mspId: settings.mspId
  }
}

export const getApiBaseUrl = () => getSettings().apiEndpoint

export const getSupportedOrgs = () => Object.values(ORG_OPTIONS)

export default {
  getSettings,
  saveSettings,
  getSelectedOrg,
  getSelectedMsp,
  getSelectedActor,
  getApiBaseUrl,
  getSupportedOrgs
}
