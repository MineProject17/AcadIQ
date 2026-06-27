export interface Shipment {
  id: string;
  tracking: string;
  origin: string;
  originLat: number;
  originLng: number;
  destination: string;
  destLat: number;
  destLng: number;
  carrier: string;
  status: "In Transit" | "Pending" | "Delayed" | "Delivered";
  priority: "Critical" | "High" | "Medium" | "Low";
  value: number;
  supplierId: string;
  itemsCount: number;
  currentLat: number;
  currentLng: number;
  riskScore: number;
  threatName: string;
  distanceToThreat: number | null;
  supplierName: string;
  supplierReliability: number;
}

export interface WeatherZone {
  key: string;
  id: string;
  name: string;
  type: "Hurricane" | "Blizzard" | "PortStrike" | "Geopolitical";
  centerLat: number;
  centerLng: number;
  radiusKm: number;
  severity: "Extreme" | "Severe" | "Moderate";
}

export interface Supplier {
  id: string;
  name: string;
  location: string;
  lat: number;
  lng: number;
  reliability: number;
  category: string;
  riskTier: "Low" | "Medium" | "High";
}

export interface PerfMetrics {
  timeMs: number;
  throughput: number;
  costPerMillion: number;
  energyWh: number;
  speedup?: number;
}

export interface AggregationDestination {
  destination: string;
  count: number;
  value: number;
  avgRisk: number;
}

export interface AggregationCarrier {
  carrier: string;
  totalCount: number;
  disruptedCount: number;
  disruptionRate: number;
  totalValue: number;
}

export interface ActionItem {
  shipmentId: string;
  priority: "Critical" | "High" | "Medium" | "Low";
  origin: string;
  destination: string;
  value: number;
  carrier: string;
  riskScore: number;
  disruption: string;
  supplierName: string;
  alternativeRoute: string;
}

export interface AnalysisResponse {
  metadata: {
    totalRows: number;
    sampleRows: number;
    activeThreatsCount: number;
  };
  performance: {
    cpu: PerfMetrics;
    gpu: PerfMetrics;
  };
  aggregations: {
    byDestination: AggregationDestination[];
    byCarrier: AggregationCarrier[];
  };
  sampleShipments: Shipment[];
  criticalActions: ActionItem[];
}

export interface ChatMessage {
  id: string;
  sender: "user" | "copilot";
  text: string;
  timestamp: string;
}
