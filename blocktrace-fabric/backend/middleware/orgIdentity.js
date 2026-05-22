'use strict'

const fabricClient = require('../services/fabricClient')

const DEFAULT_ORG = 'forensics'

function firstValue (...candidates) {
  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate.trim()
    }
  }
  return null
}

module.exports = function orgIdentity (req, res, next) {
  const requestedOrg = firstValue(
    req.headers['x-org'],
    req.headers['x-organization'],
    req.headers['x-msp-id'],
    req.query.org,
    req.body && req.body.org
  )

  const resolvedOrg = fabricClient.normalizeOrgKey(requestedOrg)
  if (requestedOrg && !resolvedOrg) {
    return res.status(400).json({
      error: `Unsupported org "${requestedOrg}". Supported values: ${fabricClient.SUPPORTED_ORGS.join(', ')}`
    })
  }

  req.fabricOrg = resolvedOrg || DEFAULT_ORG
  return next()
}
