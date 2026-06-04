export const ESCROW_ABI = [
  {
    "type": "function",
    "name": "createEscrow",
    "stateMutability": "payable",
    "inputs": [
      { "name": "orderId", "type": "uint256" },
      { "name": "seller", "type": "address" }
    ],
    "outputs": []
  },
  {
    "type": "function",
    "name": "confirmDelivery",
    "stateMutability": "nonpayable",
    "inputs": [{ "name": "orderId", "type": "uint256" }],
    "outputs": []
  },
  {
    "type": "function",
    "name": "withdraw",
    "stateMutability": "nonpayable",
    "inputs": [{ "name": "orderId", "type": "uint256" }],
    "outputs": []
  },
  {
    "type": "function",
    "name": "escrows",
    "stateMutability": "view",
    "inputs": [{ "name": "", "type": "uint256" }],
    "outputs": [
      { "name": "buyer", "type": "address" },
      { "name": "seller", "type": "address" },
      { "name": "amount", "type": "uint256" },
      { "name": "confirmed", "type": "bool" },
      { "name": "withdrawn", "type": "bool" }
    ]
  },
  {
    "type": "event",
    "name": "EscrowCreated",
    "inputs": [
      { "name": "orderId", "type": "uint256", "indexed": true },
      { "name": "buyer", "type": "address", "indexed": true },
      { "name": "seller", "type": "address", "indexed": true },
      { "name": "amount", "type": "uint256", "indexed": false }
    ],
    "anonymous": false
  }
];

