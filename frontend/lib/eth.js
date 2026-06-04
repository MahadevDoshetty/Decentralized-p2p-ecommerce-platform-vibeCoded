import { BrowserProvider, Contract, parseEther } from "ethers";
import { ESCROW_ABI } from "./escrowAbi";

export function hasMetaMask() {
  return typeof window !== "undefined" && typeof window.ethereum !== "undefined";
}

export async function connectWallet() {
  if (!hasMetaMask()) throw new Error("MetaMask not found");
  const provider = new BrowserProvider(window.ethereum);
  await provider.send("eth_requestAccounts", []);
  const signer = await provider.getSigner();
  const address = await signer.getAddress();
  return { provider, signer, address };
}

export function getEscrowContract(signerOrProvider) {
  const address = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
  if (!address) throw new Error("Missing NEXT_PUBLIC_CONTRACT_ADDRESS");
  return new Contract(address, ESCROW_ABI, signerOrProvider);
}

export function toWei(priceEth) {
  return parseEther(priceEth);
}

