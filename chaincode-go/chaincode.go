package main

import (
    "encoding/json"
    "fmt"
    "time"

    "github.com/hyperledger/fabric-chaincode-go/v2/pkg/cid"
    "github.com/hyperledger/fabric-contract-api-go/v2/contractapi"
)

// AmmunitionBatch represents an ammunition batch tracked on-ledger.
type AmmunitionBatch struct {
    ID                 string            `json:"id"`
    Manufacturer       string            `json:"manufacturer"`
    Caliber            string            `json:"caliber"`
    Quantity           int               `json:"quantity"`
    ManufactureDate    string            `json:"manufactureDate"`
    Status             string            `json:"status"` // Registered, Certified, InTransit, InDepot, Issued, Maintenance, Recycled, Disposed
    CurrentOwnerMSP    string            `json:"currentOwnerMSP"`
    CustodyHistory     []CustodyRecord   `json:"custodyHistory"`
    Metadata           map[string]string `json:"metadata,omitempty"`
}

// CustodyRecord captures transfer history entries.
type CustodyRecord struct {
    FromMSP   string `json:"fromMSP"`
    ToMSP     string `json:"toMSP"`
    Timestamp string `json:"timestamp"`
    Reason    string `json:"reason"`
}

// SmartContract defines the chaincode
type SmartContract struct {
    contractapi.Contract
}

func getClientMSP(ctx contractapi.TransactionContextInterface) (string, error) {
    id, err := cid.New(ctx.GetStub())
    if err != nil {
        return "", err
    }
    msp, err := id.GetMSPID()
    if err != nil {
        return "", err
    }
    return msp, nil
}

// RegisterBatch creates a new ammunition batch on the ledger.
func (s *SmartContract) RegisterBatch(ctx contractapi.TransactionContextInterface, id, manufacturer, caliber string, quantity int, manufactureDate string) error {
    exists, err := s.BatchExists(ctx, id)
    if err != nil {
        return err
    }
    if exists {
        return fmt.Errorf("batch %s already exists", id)
    }

    msp, err := getClientMSP(ctx)
    if err != nil {
        return err
    }

    batch := AmmunitionBatch{
        ID:              id,
        Manufacturer:    manufacturer,
        Caliber:         caliber,
        Quantity:        quantity,
        ManufactureDate: manufactureDate,
        Status:          "Registered",
        CurrentOwnerMSP: msp,
        CustodyHistory:  []CustodyRecord{},
        Metadata:        map[string]string{},
    }

    bytes, err := json.Marshal(batch)
    if err != nil {
        return err
    }
    return ctx.GetStub().PutState(id, bytes)
}

// CertifyQuality stores certification details in private data and updates status.
func (s *SmartContract) CertifyQuality(ctx contractapi.TransactionContextInterface, id string) error {
    batch, err := s.ReadBatch(ctx, id)
    if err != nil {
        return err
    }
    // Store a simple certification flag in private collection accessible to appropriate orgs
    cert := map[string]any{"certified": true, "ts": time.Now().UTC().Format(time.RFC3339)}
    certBytes, _ := json.Marshal(cert)
    // collection name must exist in collections_config.json
    if err := ctx.GetStub().PutPrivateData("collection_quality", id, certBytes); err != nil {
        return err
    }
    batch.Status = "Certified"
    return s.putBatch(ctx, batch)
}

// TransferCustody transfers batch ownership between org MSPs.
func (s *SmartContract) TransferCustody(ctx contractapi.TransactionContextInterface, id, toMSP, reason string) error {
    batch, err := s.ReadBatch(ctx, id)
    if err != nil {
        return err
    }
    fromMSP, err := getClientMSP(ctx)
    if err != nil {
        return err
    }
    if batch.CurrentOwnerMSP != fromMSP {
        return fmt.Errorf("only current owner %s can transfer, caller is %s", batch.CurrentOwnerMSP, fromMSP)
    }
    batch.CurrentOwnerMSP = toMSP
    batch.Status = "InTransit"
    batch.CustodyHistory = append(batch.CustodyHistory, CustodyRecord{FromMSP: fromMSP, ToMSP: toMSP, Timestamp: time.Now().UTC().Format(time.RFC3339), Reason: reason})
    return s.putBatch(ctx, batch)
}

// Receive marks an in-transit batch as received by the current owner (caller MSP).
func (s *SmartContract) Receive(ctx contractapi.TransactionContextInterface, id string, location string) error {
    batch, err := s.ReadBatch(ctx, id)
    if err != nil {
        return err
    }
    msp, err := getClientMSP(ctx)
    if err != nil {
        return err
    }
    if batch.CurrentOwnerMSP != msp {
        return fmt.Errorf("batch not addressed to MSP %s", msp)
    }
    batch.Status = "InDepot"
    if batch.Metadata == nil { batch.Metadata = map[string]string{} }
    batch.Metadata["lastKnownLocation"] = location
    return s.putBatch(ctx, batch)
}

// IssueToField marks batch as issued to field units.
func (s *SmartContract) IssueToField(ctx contractapi.TransactionContextInterface, id string, unit string) error {
    batch, err := s.ReadBatch(ctx, id)
    if err != nil { return err }
    batch.Status = "Issued"
    if batch.Metadata == nil { batch.Metadata = map[string]string{} }
    batch.Metadata["issuedTo"] = unit
    batch.Metadata["issuedAt"] = time.Now().UTC().Format(time.RFC3339)
    return s.putBatch(ctx, batch)
}

// UpdateSensorStatus writes sensor readings to a private collection.
func (s *SmartContract) UpdateSensorStatus(ctx contractapi.TransactionContextInterface, id string, readingJSON string) error {
    // Validate batch exists
    _, err := s.ReadBatch(ctx, id)
    if err != nil { return err }
    // Persist raw reading in sensors collection
    return ctx.GetStub().PutPrivateData("collection_sensors", id+":"+time.Now().UTC().Format(time.RFC3339Nano), []byte(readingJSON))
}

// MarkMaintenance updates status to Maintenance.
func (s *SmartContract) MarkMaintenance(ctx contractapi.TransactionContextInterface, id string, note string) error {
    batch, err := s.ReadBatch(ctx, id)
    if err != nil { return err }
    batch.Status = "Maintenance"
    if batch.Metadata == nil { batch.Metadata = map[string]string{} }
    batch.Metadata["maintenanceNote"] = note
    return s.putBatch(ctx, batch)
}

// ApproveDisposal updates status to Disposed.
func (s *SmartContract) ApproveDisposal(ctx contractapi.TransactionContextInterface, id string, authRef string) error {
    batch, err := s.ReadBatch(ctx, id)
    if err != nil { return err }
    batch.Status = "Disposed"
    if batch.Metadata == nil { batch.Metadata = map[string]string{} }
    batch.Metadata["disposalAuth"] = authRef
    batch.Metadata["disposedAt"] = time.Now().UTC().Format(time.RFC3339)
    return s.putBatch(ctx, batch)
}

// ReadBatch returns the batch state by id.
func (s *SmartContract) ReadBatch(ctx contractapi.TransactionContextInterface, id string) (*AmmunitionBatch, error) {
    bytes, err := ctx.GetStub().GetState(id)
    if err != nil { return nil, err }
    if bytes == nil { return nil, fmt.Errorf("batch %s does not exist", id) }
    var batch AmmunitionBatch
    if err := json.Unmarshal(bytes, &batch); err != nil { return nil, err }
    return &batch, nil
}

// BatchExists checks ledger for the id.
func (s *SmartContract) BatchExists(ctx contractapi.TransactionContextInterface, id string) (bool, error) {
    bytes, err := ctx.GetStub().GetState(id)
    if err != nil { return false, err }
    return bytes != nil, nil
}

// QueryByOwner returns batches owned by an MSP.
func (s *SmartContract) QueryByOwner(ctx contractapi.TransactionContextInterface, ownerMSP string) ([]*AmmunitionBatch, error) {
    query := fmt.Sprintf(`{"selector":{"currentOwnerMSP":"%s"}}`, ownerMSP)
    return s.queryBatches(ctx, query)
}

// QueryByStatus returns batches by status.
func (s *SmartContract) QueryByStatus(ctx contractapi.TransactionContextInterface, status string) ([]*AmmunitionBatch, error) {
    query := fmt.Sprintf(`{"selector":{"status":"%s"}}`, status)
    return s.queryBatches(ctx, query)
}

func (s *SmartContract) queryBatches(ctx contractapi.TransactionContextInterface, query string) ([]*AmmunitionBatch, error) {
    it, err := ctx.GetStub().GetQueryResult(query)
    if err != nil { return nil, err }
    defer it.Close()
    var results []*AmmunitionBatch
    for it.HasNext() {
        kv, err := it.Next()
        if err != nil { return nil, err }
        var batch AmmunitionBatch
        if err := json.Unmarshal(kv.Value, &batch); err != nil { return nil, err }
        results = append(results, &batch)
    }
    return results, nil
}

func (s *SmartContract) putBatch(ctx contractapi.TransactionContextInterface, batch *AmmunitionBatch) error {
    bytes, err := json.Marshal(batch)
    if err != nil { return err }
    return ctx.GetStub().PutState(batch.ID, bytes)
}

func main() {
    chaincode, err := contractapi.NewChaincode(new(SmartContract))
    if err != nil {
        panic(fmt.Sprintf("Error create chaincode: %s", err))
    }
    if err := chaincode.Start(); err != nil {
        panic(fmt.Sprintf("Error starting chaincode: %s", err))
    }
}


