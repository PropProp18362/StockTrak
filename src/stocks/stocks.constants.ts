export interface StockGatewayConfig {
  throttleMs: number;
  heartbeatIntervalMs: number;
}

export interface StockStreamConfig {
  simulate: boolean;
  simulationIntervalMs: number;
}

export const STOCK_GATEWAY_CONFIG = 'STOCK_GATEWAY_CONFIG';
export const STOCK_STREAM_CONFIG = 'STOCK_STREAM_CONFIG';

export const DEFAULT_STOCK_GATEWAY_CONFIG: StockGatewayConfig = {
  throttleMs: 500,
  heartbeatIntervalMs: 15000
};

export const DEFAULT_STOCK_STREAM_CONFIG: StockStreamConfig = {
  simulate: process.env.NODE_ENV !== 'test',
  simulationIntervalMs: 2500
};
