import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useWallet } from "../context/WalletContext";
import { connectWallet, getEscrowContract, toWei } from "../lib/eth";
import { shortAddr } from "../lib/utils";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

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
  const { account, setAccount, loading, setLoading } = useWallet();
  const [products, setProducts] = useState([]);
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

      const orderId = Date.now();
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
    <>
      <section className="hero">
        <h1>Trade peer-to-peer, settle on-chain</h1>
        <p>
          List products, buy with escrowed ETH, and release funds when delivery is confirmed.
        </p>
      </section>

      {err ? <div className="alert alert--error">{err}</div> : null}

      <section className="section">
        <h2 className="section__title">List a product</h2>
        <p className="section__hint">Seller address is your connected wallet.</p>
        <div className="card">
          <form onSubmit={createProduct} className="form-row">
            <input
              className="input input--grow"
              placeholder="Product title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
            <input
              className="input input--narrow"
              placeholder="Price (ETH)"
              value={newPriceEth}
              onChange={(e) => setNewPriceEth(e.target.value)}
            />
            <button type="submit" className="btn btn--primary" disabled={loading || !newTitle.trim()}>
              Create listing
            </button>
          </form>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">Marketplace</h2>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => refresh()} disabled={loading}>
            Refresh
          </button>
        </div>

        <div className="grid grid--products">
          {products.map((p) => (
            <article key={p.id} className="card card--interactive product-card">
              <div className="product-card__top">
                <div>
                  <h3 className="card__title">{p.title}</h3>
                  <div className="card__meta">
                    <span>Seller {shortAddr(p.seller)}</span>
                  </div>
                </div>
                <span className="price-badge">{p.priceEth} ETH</span>
              </div>
              <div className="card__actions">
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => buyProduct(p)}
                  disabled={loading}
                >
                  Buy with escrow
                </button>
                <Link href={`/product/${p.id}`} className="btn btn--ghost btn--sm">
                  Details
                </Link>
              </div>
            </article>
          ))}
        </div>
        {products.length === 0 ? (
          <div className="empty-state">No products yet. Be the first to list something.</div>
        ) : null}
      </section>

      <section className="section">
        <h2 className="section__title">My escrows</h2>
        <p className="section__hint">
          After buying, the order ID is saved in this browser so you can confirm delivery or withdraw.
        </p>

        <div className="grid">
          {escrowsList.map((o) => (
            <article key={o.orderId} className="card">
              <h3 className="card__title">{o.title}</h3>
              <div className="card__meta">
                <span className="price-badge" style={{ margin: 0 }}>
                  {o.priceEth} ETH
                </span>
                <span>
                  orderId <code>{o.orderId}</code>
                </span>
                <span>buyer {shortAddr(o.buyer)}</span>
                <span>seller {shortAddr(o.seller)}</span>
              </div>
              <div className="escrow-actions">
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => confirmDelivery(o.orderId)}
                  disabled={loading}
                >
                  Confirm delivery
                </button>
                <button
                  type="button"
                  className="btn btn--success"
                  onClick={() => withdraw(o.orderId)}
                  disabled={loading}
                >
                  Withdraw
                </button>
              </div>
            </article>
          ))}
        </div>
        {escrowsList.length === 0 ? (
          <div className="empty-state">No local escrows yet. Purchase a product to start one.</div>
        ) : null}
      </section>
    </>
  );
}
