# Approve and Commit Chaincode - PowerShell Version
param(
    [Parameter(Mandatory = $true)]
    [string]$PackageId
)

Write-Host "=== Approving and Committing Evidence Chaincode ===" -ForegroundColor Cyan
Write-Host "Package ID: $PackageId`n" -ForegroundColor White
$ErrorActionPreference = "Continue"

$CHANNEL_NAME = "blocktrace-channel"
$ORDERER = "orderer.blocktrace.com:7050"
$ORDERER_CA = "/etc/hyperledger/fabric/orderer/tlscacerts/tlsca.blocktrace.com-cert.pem"

function Invoke-Approve {
    param(
        [string]$PeerContainer,
        [string]$MSP,
        [string]$MSPPath,
        [string]$PeerAddress,
        [string]$Package
    )

    Write-Host "Approving for $MSP..." -ForegroundColor Yellow

    $cmd = "export CORE_PEER_LOCALMSPID=$MSP; export CORE_PEER_ADDRESS=$PeerAddress; export CORE_PEER_MSPCONFIGPATH=$MSPPath; export CORE_PEER_TLS_ENABLED=false; peer lifecycle chaincode approveformyorg --channelID $CHANNEL_NAME --name evidence --version 1.0 --package-id $Package --sequence 1 --tls --cafile $ORDERER_CA --ordererTLSHostnameOverride orderer.blocktrace.com --orderer $ORDERER --waitForEvent=false"
    $output = docker exec $PeerContainer sh -c $cmd 2>&1 | Out-String

    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] Approved by $MSP" -ForegroundColor Green
        return $true
    }

    Write-Host $output -ForegroundColor Red
    Write-Host "[FAIL] Approval failed for $MSP" -ForegroundColor Red
    return $false
}

$ok = $true
$ok = $ok -and (Invoke-Approve -PeerContainer "peer0.forensics.blocktrace.com" -MSP "ForensicsOrgMSP" -MSPPath "/etc/hyperledger/fabric/users/Admin@forensics.blocktrace.com/msp" -PeerAddress "peer0.forensics.blocktrace.com:7051" -Package $PackageId)
$ok = $ok -and (Invoke-Approve -PeerContainer "peer0.police.blocktrace.com" -MSP "PoliceOrgMSP" -MSPPath "/etc/hyperledger/fabric/users/Admin@police.blocktrace.com/msp" -PeerAddress "peer0.police.blocktrace.com:9051" -Package $PackageId)
$ok = $ok -and (Invoke-Approve -PeerContainer "peer0.court.blocktrace.com" -MSP "CourtOrgMSP" -MSPPath "/etc/hyperledger/fabric/users/Admin@court.blocktrace.com/msp" -PeerAddress "peer0.court.blocktrace.com:11051" -Package $PackageId)

if (-not $ok) {
    Write-Host "`n[FAIL] Approval failed!" -ForegroundColor Red
    exit 1
}

Write-Host "`nChecking commit readiness..." -ForegroundColor Yellow
$checkCmd = "export CORE_PEER_LOCALMSPID=ForensicsOrgMSP; export CORE_PEER_ADDRESS=peer0.forensics.blocktrace.com:7051; export CORE_PEER_MSPCONFIGPATH=/etc/hyperledger/fabric/users/Admin@forensics.blocktrace.com/msp; export CORE_PEER_TLS_ENABLED=false; peer lifecycle chaincode checkcommitreadiness --channelID $CHANNEL_NAME --name evidence --version 1.0 --sequence 1 --tls --cafile $ORDERER_CA"
$readiness = docker exec peer0.forensics.blocktrace.com sh -c $checkCmd 2>&1 | Out-String
Write-Host $readiness

Write-Host "Committing chaincode to channel..." -ForegroundColor Yellow
$commitCmd = "export CORE_PEER_LOCALMSPID=ForensicsOrgMSP; export CORE_PEER_ADDRESS=peer0.forensics.blocktrace.com:7051; export CORE_PEER_MSPCONFIGPATH=/etc/hyperledger/fabric/users/Admin@forensics.blocktrace.com/msp; export CORE_PEER_TLS_ENABLED=false; peer lifecycle chaincode commit --channelID $CHANNEL_NAME --name evidence --version 1.0 --sequence 1 --tls --cafile $ORDERER_CA --ordererTLSHostnameOverride orderer.blocktrace.com --orderer $ORDERER --peerAddresses peer0.forensics.blocktrace.com:7051 --peerAddresses peer0.police.blocktrace.com:9051 --peerAddresses peer0.court.blocktrace.com:11051 --waitForEvent=false"
$commitOut = docker exec peer0.forensics.blocktrace.com sh -c $commitCmd 2>&1 | Out-String

if ($LASTEXITCODE -ne 0) {
    Write-Host $commitOut -ForegroundColor Red
    Write-Host "`n[FAIL] Commit failed!" -ForegroundColor Red
    exit 1
}

Write-Host "`n[OK] Chaincode committed successfully!" -ForegroundColor Green
Write-Host "`nQuerying committed chaincode..." -ForegroundColor Yellow
$queryCmd = "export CORE_PEER_LOCALMSPID=ForensicsOrgMSP; export CORE_PEER_ADDRESS=peer0.forensics.blocktrace.com:7051; export CORE_PEER_MSPCONFIGPATH=/etc/hyperledger/fabric/users/Admin@forensics.blocktrace.com/msp; export CORE_PEER_TLS_ENABLED=false; peer lifecycle chaincode querycommitted --channelID $CHANNEL_NAME --name evidence"
$committed = docker exec peer0.forensics.blocktrace.com sh -c $queryCmd 2>&1 | Out-String
Write-Host $committed

Write-Host "`n=== Success! ===" -ForegroundColor Green
Write-Host "Chaincode is now ready to use.`n" -ForegroundColor White
