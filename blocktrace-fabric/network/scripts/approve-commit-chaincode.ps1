# Approve and Commit Chaincode - PowerShell Version (using tools container)
param(
    [Parameter(Mandatory = $true)]
    [string]$PackageId
)

Write-Host "=== Approving and Committing Evidence Chaincode ===" -ForegroundColor Cyan
Write-Host "Package ID: $PackageId`n" -ForegroundColor White
$ErrorActionPreference = "Continue"

$CHANNEL_NAME = "blocktrace-channel"
$ORDERER = "orderer.blocktrace.com:7050"
$networkDir = [System.IO.Path]::GetFullPath("$PSScriptRoot\..")

function Invoke-Approve {
    param(
        [string]$MSP,
        [string]$Domain,
        [string]$PeerAddress,
        [string]$Package
    )

    Write-Host "Approving for $MSP..." -ForegroundColor Yellow

    $cmd = "export CORE_PEER_LOCALMSPID=$MSP; " +
           "export CORE_PEER_ADDRESS=$PeerAddress; " +
           "export CORE_PEER_MSPCONFIGPATH=/network/crypto-config/peerOrganizations/$Domain/users/Admin@$Domain/msp; " +
           "export CORE_PEER_TLS_ENABLED=true; " +
           "export CORE_PEER_TLS_ROOTCERT_FILE=/network/crypto-config/peerOrganizations/$Domain/peers/peer0.$Domain/tls/ca.crt; " +
           "peer lifecycle chaincode approveformyorg " +
           "--channelID $CHANNEL_NAME --name evidence --version 1.0 --package-id $Package --sequence 1 " +
           "--tls --cafile /network/crypto-config/ordererOrganizations/blocktrace.com/orderers/orderer.blocktrace.com/tls/ca.crt " +
           "--ordererTLSHostnameOverride orderer.blocktrace.com --orderer $ORDERER"

    $output = docker run --rm --network blocktrace-net -v "${networkDir}:/network" -w /network hyperledger/fabric-tools:2.5 sh -c $cmd 2>&1
    $exitCode = $LASTEXITCODE
    $outputStr = $output | Out-String

    if ($exitCode -eq 0) {
        Write-Host "[OK] Approved by $MSP" -ForegroundColor Green
        return $true
    }

    Write-Host $outputStr -ForegroundColor Red
    Write-Host "[FAIL] Approval failed for $MSP" -ForegroundColor Red
    return $false
}

$ok = $true
$ok = $ok -and (Invoke-Approve -MSP "ForensicsOrgMSP" -Domain "forensics.blocktrace.com" -PeerAddress "peer0.forensics.blocktrace.com:7051" -Package $PackageId)
$ok = $ok -and (Invoke-Approve -MSP "PoliceOrgMSP" -Domain "police.blocktrace.com" -PeerAddress "peer0.police.blocktrace.com:9051" -Package $PackageId)
$ok = $ok -and (Invoke-Approve -MSP "CourtOrgMSP" -Domain "court.blocktrace.com" -PeerAddress "peer0.court.blocktrace.com:11051" -Package $PackageId)

if (-not $ok) {
    Write-Host "`n[FAIL] Approval failed!" -ForegroundColor Red
    exit 1
}

Write-Host "`nChecking commit readiness..." -ForegroundColor Yellow
$checkCmd = "export CORE_PEER_LOCALMSPID=ForensicsOrgMSP; " +
           "export CORE_PEER_ADDRESS=peer0.forensics.blocktrace.com:7051; " +
           "export CORE_PEER_MSPCONFIGPATH=/network/crypto-config/peerOrganizations/forensics.blocktrace.com/users/Admin@forensics.blocktrace.com/msp; " +
           "export CORE_PEER_TLS_ENABLED=true; " +
           "export CORE_PEER_TLS_ROOTCERT_FILE=/network/crypto-config/peerOrganizations/forensics.blocktrace.com/peers/peer0.forensics.blocktrace.com/tls/ca.crt; " +
           "peer lifecycle chaincode checkcommitreadiness " +
           "--channelID $CHANNEL_NAME --name evidence --version 1.0 --sequence 1 " +
           "--tls --cafile /network/crypto-config/ordererOrganizations/blocktrace.com/orderers/orderer.blocktrace.com/tls/ca.crt"

$readiness = docker run --rm --network blocktrace-net -v "${networkDir}:/network" -w /network hyperledger/fabric-tools:2.5 sh -c $checkCmd 2>&1 | Out-String
Write-Host $readiness

Write-Host "Committing chaincode to channel..." -ForegroundColor Yellow
$commitCmd = "export CORE_PEER_LOCALMSPID=ForensicsOrgMSP; " +
           "export CORE_PEER_ADDRESS=peer0.forensics.blocktrace.com:7051; " +
           "export CORE_PEER_MSPCONFIGPATH=/network/crypto-config/peerOrganizations/forensics.blocktrace.com/users/Admin@forensics.blocktrace.com/msp; " +
           "export CORE_PEER_TLS_ENABLED=true; " +
           "export CORE_PEER_TLS_ROOTCERT_FILE=/network/crypto-config/peerOrganizations/forensics.blocktrace.com/peers/peer0.forensics.blocktrace.com/tls/ca.crt; " +
           "peer lifecycle chaincode commit " +
           "--channelID $CHANNEL_NAME --name evidence --version 1.0 --sequence 1 " +
           "--tls --cafile /network/crypto-config/ordererOrganizations/blocktrace.com/orderers/orderer.blocktrace.com/tls/ca.crt " +
           "--ordererTLSHostnameOverride orderer.blocktrace.com --orderer $ORDERER " +
           "--peerAddresses peer0.forensics.blocktrace.com:7051 --tlsRootCertFiles /network/crypto-config/peerOrganizations/forensics.blocktrace.com/peers/peer0.forensics.blocktrace.com/tls/ca.crt " +
           "--peerAddresses peer0.police.blocktrace.com:9051 --tlsRootCertFiles /network/crypto-config/peerOrganizations/police.blocktrace.com/peers/peer0.police.blocktrace.com/tls/ca.crt " +
           "--peerAddresses peer0.court.blocktrace.com:11051 --tlsRootCertFiles /network/crypto-config/peerOrganizations/court.blocktrace.com/peers/peer0.court.blocktrace.com/tls/ca.crt"

$commitOut = docker run --rm --network blocktrace-net -v "${networkDir}:/network" -w /network hyperledger/fabric-tools:2.5 sh -c $commitCmd 2>&1
$commitExitCode = $LASTEXITCODE
$commitOutStr = $commitOut | Out-String

if ($commitExitCode -ne 0) {
    Write-Host $commitOutStr -ForegroundColor Red
    Write-Host "`n[FAIL] Commit failed!" -ForegroundColor Red
    exit 1
}

Write-Host "`n[OK] Chaincode committed successfully!" -ForegroundColor Green
Write-Host "`nQuerying committed chaincode..." -ForegroundColor Yellow
$queryCmd = "export CORE_PEER_LOCALMSPID=ForensicsOrgMSP; " +
           "export CORE_PEER_ADDRESS=peer0.forensics.blocktrace.com:7051; " +
           "export CORE_PEER_MSPCONFIGPATH=/network/crypto-config/peerOrganizations/forensics.blocktrace.com/users/Admin@forensics.blocktrace.com/msp; " +
           "export CORE_PEER_TLS_ENABLED=true; " +
           "export CORE_PEER_TLS_ROOTCERT_FILE=/network/crypto-config/peerOrganizations/forensics.blocktrace.com/peers/peer0.forensics.blocktrace.com/tls/ca.crt; " +
           "peer lifecycle chaincode querycommitted --channelID $CHANNEL_NAME --name evidence"

$committed = docker run --rm --network blocktrace-net -v "${networkDir}:/network" -w /network hyperledger/fabric-tools:2.5 sh -c $queryCmd 2>&1 | Out-String
Write-Host $committed

Write-Host "`n=== Success! ===" -ForegroundColor Green
Write-Host "Chaincode is now ready to use.`n" -ForegroundColor White
