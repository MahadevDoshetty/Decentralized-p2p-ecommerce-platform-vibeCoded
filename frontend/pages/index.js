import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { connectWallet, getEscrowContract, hasMetaMask, toWei } from "../lib/eth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

function shortAddr(a) {
  if (!a) return "";
  return `${a.slice(0, 6)}…${a.slice(-4)}`;
}

function loadLocalEscrows() {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem("escrows") || "{}");
  } catch {
    return {};
  }
}

function saveLocalEscrows(map) {
  localStorage.setItem("escrows", JSON.stringify(map));
}

export default function Home() {
  const [account, setAccount] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const [newTitle, setNewTitle] = useState("");
  const [newPriceEth, setNewPriceEth] = useState("0.01");

  const [localEscrows, setLocalEscrows] = useState({});
  const localEscrowsForProduct = useMemo(() => localEscrows, [localEscrows]);

  useEffect(() => {
    setLocalEscrows(loadLocalEscrows());
  }, []);

  async function refresh() {
    setErr("");
    const res = await fetch(`${API_URL}/products`);
    const data = await res.json();
    setProducts(data);
  }

  useEffect(() => {
    refresh().catch((e) => setErr(e.message || "Failed to load products"));
  }, []);

  async function onConnect() {
    setErr("");
    const { address } = await connectWallet();
    setAccount(address);
  }

  async function createProduct(e) {
    e.preventDefault();
    setErr("");
    if (!account) {
      setErr("Connect wallet first (seller address is your wallet).");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          priceEth: newPriceEth,
          seller: account
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to create");
      setNewTitle("");
      await refresh();
    } catch (e2) {
      setErr(e2.message || "Failed to create");
    } finally {
      setLoading(false);
    }
  }

  async function buyProduct(p) {
    setErr("");
    if (!account) {
      setErr("Connect wallet first (buyer).");
      return;
    }
    if (!process.env.NEXT_PUBLIC_CONTRACT_ADDRESS) {
      setErr("Set NEXT_PUBLIC_CONTRACT_ADDRESS in frontend/.env.local");
      return;
    }
    setLoading(true);
    try {
      const { signer, address } = await connectWallet();
      setAccount(address);

      const orderId = Date.now(); // minimal unique-ish id
      const contract = getEscrowContract(signer);
      const tx = await contract.createEscrow(orderId, p.seller, {
        value: toWei(p.priceEth)
      });
      await tx.wait();

      const map = loadLocalEscrows();
      map[orderId] = {
        orderId,
        productId: p.id,
        title: p.title,
        priceEth: p.priceEth,
        buyer: address,
        seller: p.seller,
        createdAt: new Date().toISOString()
      };
      saveLocalEscrows(map);
      setLocalEscrows(map);
    } catch (e2) {
      setErr(e2.shortMessage || e2.message || "Buy failed");
    } finally {
      setLoading(false);
    }
  }

  async function confirmDelivery(orderId) {
    setErr("");
    setLoading(true);
    try {
      const { signer, address } = await connectWallet();
      setAccount(address);
      const contract = getEscrowContract(signer);
      const tx = await contract.confirmDelivery(orderId);
      await tx.wait();
    } catch (e2) {
      setErr(e2.shortMessage || e2.message || "Confirm failed");
    } finally {
      setLoading(false);
    }
  }

  async function withdraw(orderId) {
    setErr("");
    setLoading(true);
    try {
      const { signer, address } = await connectWallet();
      setAccount(address);
      const contract = getEscrowContract(signer);
      const tx = await contract.withdraw(orderId);
      await tx.wait();
    } catch (e2) {
      setErr(e2.shortMessage || e2.message || "Withdraw failed");
    } finally {
      setLoading(false);
    }
  }

  const escrowsList = Object.values(localEscrowsForProduct).sort(
    (a, b) => (b.orderId || 0) - (a.orderId || 0)
  );

  return (
    <main style={{ fontFamily: "system-ui, Arial", padding: 16, maxWidth: 900 }}>
      <h2>Decentralized P2P E-Commerce (MVP)</h2>

      <div style={{ marginBottom: 12 }}>
        {!hasMetaMask() ? (
          <b>MetaMask not detected.</b>
        ) : (
          <button onClick={onConnect} disabled={loading}>
            {account ? `Wallet: ${shortAddr(account)}` : "Connect MetaMask"}
          </button>
        )}
        <span style={{ marginLeft: 12, fontSize: 12 }}>
          Contract:{" "}
          {process.env.NEXT_PUBLIC_CONTRACT_ADDRESS
            ? shortAddr(process.env.NEXT_PUBLIC_CONTRACT_ADDRESS)
            : "(not set)"}
        </span>
      </div>

      {err ? (
        <div style={{ padding: 8, background: "#fee", border: "1px solid #f99" }}>
          {err}
        </div>
      ) : null}

      <section style={{ marginTop: 18 }}>
        <h3>List a product (seller)</h3>
        <form onSubmit={createProduct} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input
            placeholder="Title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            style={{ padding: 8, minWidth: 240 }}
          />
          <input
            placeholder="Price (ETH)"
            value={newPriceEth}
            onChange={(e) => setNewPriceEth(e.target.value)}
            style={{ padding: 8, width: 140 }}
          />
          <button type="submit" disabled={loading || !newTitle.trim()}>
            Create
          </button>
        </form>
        <div style={{ fontSize: 12, marginTop: 6 }}>
          Seller address is your connected wallet.
        </div>
      </section>

      <section style={{ marginTop: 18 }}>
        <h3>Products</h3>
        <button onClick={() => refresh()} disabled={loading}>
          Refresh
        </button>
        <div style={{ marginTop: 10, display: "grid", gap: 10 }}>
          {products.map((p) => (
            <div key={p.id} style={{ border: "1px solid #ddd", padding: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <div>
                  <b>{p.title}</b>
                  <div style={{ fontSize: 12, color: "#444" }}>
                    Price: {p.priceEth} ETH • Seller: {shortAddr(p.seller)}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <button onClick={() => buyProduct(p)} disabled={loading}>
                    Buy (escrow)
                  </button>
                  <Link href={`/product/${p.id}`}>Details</Link>
                </div>
              </div>
            </div>
          ))}
          {products.length === 0 ? <div>No products yet.</div> : null}
        </div>
      </section>

      <section style={{ marginTop: 18 }}>
        <h3>My local escrows (from this browser)</h3>
        <div style={{ fontSize: 12, marginBottom: 8 }}>
          After buying, the app stores the generated <b>orderId</b> in localStorage so you can
          confirm/withdraw.
        </div>
        <div style={{ display: "grid", gap: 10 }}>
          {escrowsList.map((o) => (
            <div key={o.orderId} style={{ border: "1px solid #ddd", padding: 12 }}>
              <div>
                <b>{o.title}</b> • {o.priceEth} ETH
              </div>
              <div style={{ fontSize: 12, color: "#444" }}>
                orderId: <code>{o.orderId}</code> • buyer: {shortAddr(o.buyer)} • seller:{" "}
                {shortAddr(o.seller)}
              </div>
              <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
                <button onClick={() => confirmDelivery(o.orderId)} disabled={loading}>
                  Confirm delivery (buyer)
                </button>
                <button onClick={() => withdraw(o.orderId)} disabled={loading}>
                  Withdraw (seller)
                </button>
              </div>
            </div>
          ))}
          {escrowsList.length === 0 ? <div>No local escrows yet.</div> : null}
        </div>
      </section>
    </main>
  );
}

