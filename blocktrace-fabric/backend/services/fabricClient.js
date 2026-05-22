'use strict'

const { Gateway, Wallets } = require('fabric-network')
const path = require('path')
const fs = require('fs')

// BlockTrace network paths
const NETWORK_DIR = path.resolve(__dirname, '../../network')
const CHANNEL_NAME = process.env.FABRIC_CHANNEL || 'blocktrace-channel'
const CHAINCODE_NAME = 'evidence'
const ORG_CONFIGS = {
  forensics: {
    orgName: 'ForensicsOrg',
    mspId: 'ForensicsOrgMSP',
    domain: 'forensics.blocktrace.com',
    peerName: 'peer0.forensics.blocktrace.com',
    peerEndpoint: 'grpc://localhost:7051',
    identityLabel: 'forensics-admin'
  },
  police: {
    orgName: 'PoliceOrg',
    mspId: 'PoliceOrgMSP',
    domain: 'police.blocktrace.com',
    peerName: 'peer0.police.blocktrace.com',
    peerEndpoint: 'grpc://localhost:9051',
    identityLabel: 'police-admin'
  },
  court: {
    orgName: 'CourtOrg',
    mspId: 'CourtOrgMSP',
    domain: 'court.blocktrace.com',
    peerName: 'peer0.court.blocktrace.com',
    peerEndpoint: 'grpc://localhost:11051',
    identityLabel: 'court-admin'
  }
}

const ORG_ALIASES = {
  forensics: 'forensics',
  forensicsorg: 'forensics',
  forensicsorgmsp: 'forensics',
  police: 'police',
  policeorg: 'police',
  policeorgmsp: 'police',
  court: 'court',
  courtorg: 'court',
  courtorgmsp: 'court'
}

const gatewayCache = new Map()

function normalizeOrgKey (value) {
  if (!value || typeof value !== 'string') return null
  const normalized = value.toLowerCase().replace(/[^a-z0-9]/g, '')
  return ORG_ALIASES[normalized] || null
}

function getOrgConfig (orgKey) {
  const key = normalizeOrgKey(orgKey) || 'forensics'
  return ORG_CONFIGS[key]
}

function buildConnectionProfile (orgConfig) {
  const peerCaPath = path.join(NETWORK_DIR, `crypto-config/peerOrganizations/${orgConfig.domain}/peers/${orgConfig.peerName}/tls/ca.crt`)
  const peerCaPem = fs.readFileSync(peerCaPath).toString()
  const ordererCaPath = path.join(NETWORK_DIR, 'crypto-config/ordererOrganizations/blocktrace.com/orderers/orderer.blocktrace.com/tls/ca.crt')
  const ordererCaPem = fs.readFileSync(ordererCaPath).toString()

  return {
    name: 'blocktrace-network',
    version: '1.0.0',
    client: {
      organization: orgConfig.orgName,
      connection: {
        timeout: {
          peer: { endorser: '300' },
          orderer: '300'
        }
      }
    },
    channels: {
      [CHANNEL_NAME]: {
        orderers: ['orderer.blocktrace.com'],
        peers: {
          [orgConfig.peerName]: {
            endorsingPeer: true,
            chaincodeQuery: true,
            ledgerQuery: true,
            eventSource: true
          }
        }
      }
    },
    organizations: {
      [orgConfig.orgName]: {
        mspid: orgConfig.mspId,
        peers: [orgConfig.peerName]
      }
    },
    orderers: {
      'orderer.blocktrace.com': {
        url: 'grpcs://localhost:7050',
        tlsCACerts: {
          pem: ordererCaPem
        },
        grpcOptions: {
          'ssl-target-name-override': 'orderer.blocktrace.com'
        }
      }
    },
    peers: {
      [orgConfig.peerName]: {
        url: orgConfig.peerEndpoint.replace('grpc://', 'grpcs://'),
        tlsCACerts: {
          pem: peerCaPem
        },
        grpcOptions: {
          'ssl-target-name-override': orgConfig.peerName
        }
      }
    }
  }
}

async function ensureAdminIdentity (wallet, orgConfig) {
  const existingIdentity = await wallet.get(orgConfig.identityLabel)
  if (existingIdentity) return orgConfig.identityLabel

  const cryptoPath = path.join(NETWORK_DIR, 'crypto-config', 'peerOrganizations', orgConfig.domain)
  const certPath = path.join(cryptoPath, 'users', `Admin@${orgConfig.domain}`, 'msp', 'signcerts', `Admin@${orgConfig.domain}-cert.pem`)
  const keyPath = path.join(cryptoPath, 'users', `Admin@${orgConfig.domain}`, 'msp', 'keystore')

  if (!fs.existsSync(certPath)) {
    throw new Error(`Certificate not found at ${certPath}. Make sure the network is running.`)
  }

  const cert = fs.readFileSync(certPath).toString()
  const keyFiles = fs.readdirSync(keyPath)
  const keyFile = keyFiles[0]
  const key = fs.readFileSync(path.join(keyPath, keyFile)).toString()

  const x509Identity = {
    credentials: {
      certificate: cert,
      privateKey: key
    },
    mspId: orgConfig.mspId,
    type: 'X.509'
  }

  await wallet.put(orgConfig.identityLabel, x509Identity)
  console.log(`Admin identity created for ${orgConfig.orgName}`)
  return orgConfig.identityLabel
}

function normalizeTransactionArgs (args) {
  if (args.length === 1 && Array.isArray(args[0])) {
    return args[0].map((arg) => String(arg ?? ''))
  }
  return args.map((arg) => String(arg ?? ''))
}

async function connectToNetwork (orgKey = 'forensics') {
  const orgConfig = getOrgConfig(orgKey)
  const cacheKey = normalizeOrgKey(orgKey) || 'forensics'
  const cached = gatewayCache.get(cacheKey)
  if (cached?.contract) return cached.contract

  try {
    const ccp = buildConnectionProfile(orgConfig)

    const walletPath = path.join(__dirname, '../wallet')
    const wallet = await Wallets.newFileSystemWallet(walletPath)
    const identityLabel = await ensureAdminIdentity(wallet, orgConfig)

    const gateway = new Gateway()
    await gateway.connect(ccp, {
      wallet,
      identity: identityLabel,
      discovery: { enabled: true, asLocalhost: true }
    })

    const network = await gateway.getNetwork(CHANNEL_NAME)
    const contract = network.getContract(CHAINCODE_NAME)

    gatewayCache.set(cacheKey, { gateway, contract })

    console.log(`Connected to BlockTrace Fabric network as ${orgConfig.orgName}`)
    return contract
  } catch (error) {
    console.error('Failed to connect to BlockTrace network:', error)
    throw error
  }
}

async function submitWithOrg (orgKey, functionName, ...args) {
  try {
    const c = await connectToNetwork(orgKey)
    const txArgs = normalizeTransactionArgs(args)
    const result = await c.submitTransaction(functionName, ...txArgs)
    return result.toString()
  } catch (error) {
    console.error(`Failed to submit ${functionName}:`, error)
    throw error
  }
}

async function evaluateWithOrg (orgKey, functionName, ...args) {
  try {
    const c = await connectToNetwork(orgKey)
    const txArgs = normalizeTransactionArgs(args)
    const result = await c.evaluateTransaction(functionName, ...txArgs)
    return result.toString()
  } catch (error) {
    console.error(`Failed to evaluate ${functionName}:`, error)
    throw error
  }
}

async function submit (functionName, ...args) {
  return submitWithOrg('forensics', functionName, ...args)
}

async function evaluate (functionName, ...args) {
  return evaluateWithOrg('forensics', functionName, ...args)
}

async function disconnect () {
  for (const [orgKey, state] of gatewayCache.entries()) {
    if (state?.gateway) {
      await state.gateway.disconnect()
      gatewayCache.delete(orgKey)
    }
  }
  console.log('Disconnected from Fabric network')
}

process.on('SIGINT', async () => {
  await disconnect()
  process.exit(0)
})

exports.submit = submit
exports.evaluate = evaluate
exports.submitWithOrg = submitWithOrg
exports.evaluateWithOrg = evaluateWithOrg
exports.normalizeOrgKey = normalizeOrgKey
exports.SUPPORTED_ORGS = Object.keys(ORG_CONFIGS)
exports.disconnect = disconnect
