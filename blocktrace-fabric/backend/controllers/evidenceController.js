'use strict'

const fabricClient = require('../services/fabricClient')

exports.registerEvidence = async (req, res, next) => {
  try {
    const payload = await fabricClient.submitWithOrg(req.fabricOrg, 'RegisterEvidence', [
      req.body.evidenceId,
      req.body.hash,
      JSON.stringify(req.body.metadata || {})
    ])
    res.status(201).json(payload)
  } catch (err) {
    next(err)
  }
}

exports.transferCustody = async (req, res, next) => {
  try {
    const payload = await fabricClient.submitWithOrg(req.fabricOrg, 'TransferCustody', [
      req.params.id,
      req.body.from,
      req.body.to,
      req.body.timestamp
    ])
    res.json(payload)
  } catch (err) {
    next(err)
  }
}

exports.verifyEvidence = async (req, res, next) => {
  try {
    const payload = await fabricClient.submitWithOrg(req.fabricOrg, 'VerifyEvidence', [
      req.params.id,
      req.body.hash
    ])
    res.json(payload)
  } catch (err) {
    next(err)
  }
}

exports.getEvidence = async (req, res, next) => {
  try {
    const payload = await fabricClient.evaluateWithOrg(req.fabricOrg, 'GetEvidenceHistory', [req.params.id])
    res.json(payload)
  } catch (err) {
    next(err)
  }
}

exports.annotateEvidence = async (req, res, next) => {
  try {
    const payload = await fabricClient.submitWithOrg(req.fabricOrg, 'AnnotateEvidence', [
      req.params.id,
      req.body.note
    ])
    res.json(payload)
  } catch (err) {
    next(err)
  }
}

exports.deleteEvidence = async (req, res, next) => {
  try {
    const payload = await fabricClient.submitWithOrg(req.fabricOrg, 'DeleteEvidence', [
      req.params.id,
      req.body && req.body.reason ? req.body.reason : ''
    ])
    res.json(payload)
  } catch (err) {
    next(err)
  }
}
