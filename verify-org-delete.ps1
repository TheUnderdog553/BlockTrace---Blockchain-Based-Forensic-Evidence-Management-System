Set-Location "C:\Users\Priyanshu\Desktop\Blocktrace"
$base = "http://localhost:4000/api/v1"
$evidenceId = "EV-VERIFY-" + (Get-Date -Format "yyyyMMddHHmmss")

function Invoke-Api {
  param(
    [string]$Method,
    [string]$Url,
    [hashtable]$Headers,
    $Body
  )

  try {
    if ($null -ne $Body) {
      $json = $Body | ConvertTo-Json -Depth 20
      return Invoke-RestMethod -Method $Method -Uri $Url -Headers $Headers -ContentType "application/json" -Body $json
    }
    return Invoke-RestMethod -Method $Method -Uri $Url -Headers $Headers
  } catch {
    if ($_.Exception.Response) {
      $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
      $msg = $reader.ReadToEnd()
      throw "HTTP_ERROR: $msg"
    }
    throw
  }
}

Write-Output "TEST_EVIDENCE_ID=$evidenceId"

$policeHeaders = @{ 'x-org' = 'police' }
$courtHeaders = @{ 'x-org' = 'court' }
$badHeaders = @{ 'x-org' = 'unknownOrg' }

$null = Invoke-Api -Method POST -Url "$base/evidence" -Headers $policeHeaders -Body @{ evidenceId = $evidenceId; hash = 'hash-police-001'; metadata = @{ caseId = 'CASE-VERIFY-01'; note = 'org route test' } }
Write-Output "REGISTER_POLICE_OK"

try {
  $null = Invoke-Api -Method GET -Url "$base/evidence/$evidenceId" -Headers $badHeaders
  Write-Output "INVALID_ORG_UNEXPECTED_SUCCESS"
} catch {
  Write-Output "INVALID_ORG_REJECTED=$($_.Exception.Message)"
}

try {
  $null = Invoke-Api -Method POST -Url "$base/evidence/$evidenceId/transfer" -Headers $courtHeaders -Body @{ from = 'PoliceOrgMSP'; to = 'CourtOrgMSP' }
  Write-Output "COURT_TRANSFER_UNEXPECTED_SUCCESS"
} catch {
  Write-Output "COURT_TRANSFER_BLOCKED=$($_.Exception.Message)"
}

$null = Invoke-Api -Method POST -Url "$base/evidence/$evidenceId/transfer" -Headers $policeHeaders -Body @{ from = 'PoliceOrgMSP'; to = 'CourtOrgMSP' }
Write-Output "POLICE_TRANSFER_OK"

try {
  $null = Invoke-Api -Method DELETE -Url "$base/evidence/$evidenceId" -Headers $policeHeaders -Body @{ reason = 'should fail not owner' }
  Write-Output "POLICE_DELETE_UNEXPECTED_SUCCESS"
} catch {
  Write-Output "POLICE_DELETE_BLOCKED=$($_.Exception.Message)"
}

$null = Invoke-Api -Method DELETE -Url "$base/evidence/$evidenceId" -Headers $courtHeaders -Body @{ reason = 'Court closed case' }
Write-Output "COURT_DELETE_OK"

$historyRaw = Invoke-Api -Method GET -Url "$base/evidence/$evidenceId" -Headers $courtHeaders
$historyJson = $historyRaw
if ($historyRaw -is [string]) {
  $historyJson = $historyRaw | ConvertFrom-Json
}

$deletedEntry = $historyJson | Where-Object { $_.value -and $_.value.status -eq 'DELETED' } | Select-Object -Last 1
if ($null -ne $deletedEntry) {
  $actorOrg = $deletedEntry.value.deletedBy.mspId
  $reason = $deletedEntry.value.deleteReason
  $trailCount = ($deletedEntry.value.deletionTrail | Measure-Object).Count
  Write-Output "DELETE_AUDIT_FOUND=actorOrg:$actorOrg;reason:$reason;trailCount:$trailCount"
} else {
  Write-Output "DELETE_AUDIT_NOT_FOUND"
}
