# Create and Join Channel
# Run this after network restart to recreate the channel

Write-Host "`n=== Creating BlockTrace Channel ===" -ForegroundColor Cyan

$ErrorActionPreference = "Stop"
$CHANNEL_NAME = "blocktrace-channel"
$networkDir = [System.IO.Path]::GetFullPath("$PSScriptRoot\..")

# Step 1: Create channel (Join Orderer)
Write-Host "`n[1/4] Joining Orderer to channel..." -ForegroundColor Cyan
$channels = docker run --rm --network blocktrace-net -v "${networkDir}:/network" -w /network hyperledger/fabric-tools:2.5 osnadmin channel list -o orderer.blocktrace.com:7053 2>&1 | Out-String
if ($channels -like "*$CHANNEL_NAME*") {
    Write-Host "[OK] Orderer already joined channel" -ForegroundColor Green
} else {
    docker run --rm --network blocktrace-net -v "${networkDir}:/network" -w /network hyperledger/fabric-tools:2.5 osnadmin channel join --channelID $CHANNEL_NAME --config-block /network/configtx/blocktrace-channel.block -o orderer.blocktrace.com:7053
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] Orderer joined channel successfully" -ForegroundColor Green
    } else {
        Write-Host "[FAIL] Orderer channel join failed" -ForegroundColor Red
        exit 1
    }
}

# Step 2: Join Forensics peer
Write-Host "`n[2/4] Joining Forensics peer..." -ForegroundColor Cyan
docker exec peer0.forensics.blocktrace.com sh -c "export CORE_PEER_LOCALMSPID=ForensicsOrgMSP && export CORE_PEER_MSPCONFIGPATH=/etc/hyperledger/fabric/users/Admin@forensics.blocktrace.com/msp ; peer channel join -b /etc/hyperledger/fabric/configtx/blocktrace-channel.block"

if ($LASTEXITCODE -eq 0) {
    Write-Host "[OK] Forensics joined" -ForegroundColor Green
} else {
    Write-Host "[FAIL] Forensics join failed" -ForegroundColor Red
    exit 1
}

# Step 3: Join Police peer
Write-Host "`n[3/4] Joining Police peer..." -ForegroundColor Cyan
docker exec peer0.police.blocktrace.com sh -c "export CORE_PEER_LOCALMSPID=PoliceOrgMSP && export CORE_PEER_MSPCONFIGPATH=/etc/hyperledger/fabric/users/Admin@police.blocktrace.com/msp ; peer channel join -b /etc/hyperledger/fabric/configtx/blocktrace-channel.block"

if ($LASTEXITCODE -eq 0) {
    Write-Host "[OK] Police joined" -ForegroundColor Green
} else {
    Write-Host "[FAIL] Police join failed" -ForegroundColor Red
    exit 1
}

# Step 4: Join Court peer
Write-Host "`n[4/4] Joining Court peer..." -ForegroundColor Cyan
docker exec peer0.court.blocktrace.com sh -c "export CORE_PEER_LOCALMSPID=CourtOrgMSP && export CORE_PEER_MSPCONFIGPATH=/etc/hyperledger/fabric/users/Admin@court.blocktrace.com/msp ; peer channel join -b /etc/hyperledger/fabric/configtx/blocktrace-channel.block"

if ($LASTEXITCODE -eq 0) {
    Write-Host "[OK] Court joined" -ForegroundColor Green
} else {
    Write-Host "[FAIL] Court join failed" -ForegroundColor Red
    exit 1
}

Write-Host "`n=== Channel Setup Complete! ===" -ForegroundColor Green
Write-Host "All peers have joined blocktrace-channel" -ForegroundColor Cyan
