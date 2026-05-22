# Fail-fast deployment for Docker Desktop using external chaincode mode.

Write-Host "`n====== BlockTrace Final Deployment (External Chaincode) ======" -ForegroundColor Cyan
$ErrorActionPreference = "Stop"
$PSNativeCommandUseErrorActionPreference = $false

$repoRoot = [System.IO.Path]::GetFullPath("$PSScriptRoot\..\..\..")
$scriptsDir = Join-Path $repoRoot "blocktrace-fabric\network\scripts"
$networkDir = Join-Path $repoRoot "blocktrace-fabric\network"
$chaincodeDir = Join-Path $repoRoot "blocktrace-fabric\chaincode\evidence"
$packageIdFile = Join-Path $scriptsDir "package-id.txt"

function Assert-CommandSuccess {
	param(
		[string]$Action,
		[scriptblock]$Command
	)

	Write-Host "-> $Action" -ForegroundColor Yellow
	& $Command
	if ($LASTEXITCODE -ne 0) {
		throw "Failed: $Action"
	}
	Write-Host "[OK] $Action" -ForegroundColor Green
}

function Ensure-PeerJoined {
	param(
		[string]$Container,
		[string]$Msp,
		[string]$MspPath
	)

	$checkCmd = "export CORE_PEER_LOCALMSPID=$Msp; export CORE_PEER_MSPCONFIGPATH=$MspPath; peer channel getinfo -c blocktrace-channel"
	$previousErrorAction = $ErrorActionPreference
	$ErrorActionPreference = "Continue"
	docker exec $Container sh -c $checkCmd *> $null
	$probeExitCode = $LASTEXITCODE
	$ErrorActionPreference = $previousErrorAction

	if ($probeExitCode -eq 0) {
		Write-Host "[OK] $Container already joined blocktrace-channel" -ForegroundColor Green
		return
	}

	$joinCmd = "export CORE_PEER_LOCALMSPID=$Msp; export CORE_PEER_MSPCONFIGPATH=$MspPath; peer channel join -b /etc/hyperledger/fabric/configtx/blocktrace-channel.block"
	Assert-CommandSuccess -Action "Join $Container to blocktrace-channel" -Command { docker exec $Container sh -c $joinCmd }
}

Set-Location $networkDir
Assert-CommandSuccess -Action "Start orderer/peers" -Command { docker-compose up -d orderer.blocktrace.com peer0.forensics.blocktrace.com peer0.police.blocktrace.com peer0.court.blocktrace.com }
Write-Host "Waiting 10 seconds for peers to start up..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Set-Location $scriptsDir
Write-Host "`n[1/4] Ensuring peer channel joins" -ForegroundColor Cyan
Ensure-PeerJoined -Container "peer0.forensics.blocktrace.com" -Msp "ForensicsOrgMSP" -MspPath "/etc/hyperledger/fabric/users/Admin@forensics.blocktrace.com/msp"
Ensure-PeerJoined -Container "peer0.police.blocktrace.com" -Msp "PoliceOrgMSP" -MspPath "/etc/hyperledger/fabric/users/Admin@police.blocktrace.com/msp"
Ensure-PeerJoined -Container "peer0.court.blocktrace.com" -Msp "CourtOrgMSP" -MspPath "/etc/hyperledger/fabric/users/Admin@court.blocktrace.com/msp"

Write-Host "`n[2/4] Installing external chaincode package" -ForegroundColor Cyan
Assert-CommandSuccess -Action "Install external chaincode package on all peers" -Command { .\install-chaincode.ps1 }

Set-Location $scriptsDir

if (-not (Test-Path $packageIdFile)) {
	throw "Package ID file not found: $packageIdFile"
}
$packageId = (Get-Content $packageIdFile -Raw).Trim()
if (-not $packageId) {
	throw "Package ID file is empty: $packageIdFile"
}
Write-Host "Package ID: $packageId" -ForegroundColor White

Write-Host "`n[3/4] Starting external chaincode service" -ForegroundColor Cyan
$previousErrorAction = $ErrorActionPreference
$ErrorActionPreference = "Continue"
docker rm -f evidence-chaincode *> $null
$ErrorActionPreference = $previousErrorAction
Assert-CommandSuccess -Action "Build evidence external chaincode image" -Command { docker build -t blocktrace/evidence-chaincode:latest $chaincodeDir }
Assert-CommandSuccess -Action "Run evidence external chaincode container" -Command { docker run -d --name evidence-chaincode --network blocktrace-net -e CHAINCODE_ID=$packageId -p 7052:7052 blocktrace/evidence-chaincode:latest }

Write-Host "`n[4/4] Approve and commit chaincode definition" -ForegroundColor Cyan
Assert-CommandSuccess -Action "Approve and commit evidence chaincode" -Command { .\approve-commit-chaincode.ps1 -PackageId $packageId }

Write-Host "`n====== DEPLOYMENT COMPLETE! ======" -ForegroundColor Green
Write-Host "External chaincode service: evidence-chaincode:7052" -ForegroundColor Cyan
Write-Host "Chaincode 'evidence' committed on blocktrace-channel" -ForegroundColor Cyan
