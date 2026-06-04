import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function ProductDetails() {
  const router = useRouter();
  const { id } = router.query;
  const [product, setProduct] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!id) return;
    (async () => {
      setErr("");
      const res = await fetch(`${API_URL}/products/${id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Not found");
      setProduct(data);
    })().catch((e) => setErr(e.message || "Failed"));
  }, [id]);

  if (err) {
    return (
      <>
        <Link href="/" className="back-link">
          ← Back to marketplace
        </Link>
        <div className="alert alert--error">{err}</div>
      </>
    );
  }

  if (!product) {
    return (
      <div className="loading-screen">
        <div className="spinner" aria-hidden />
        <span>Loading product…</span>
      </div>
    );
  }

  return (
    <>
      <Link href="/" className="back-link">
        ← Back to marketplace
      </Link>

      <section className="hero" style={{ marginBottom: 28 }}>
        <h1>{product.title}</h1>
        <p>Product listing #{product.id}</p>
      </section>

      <div className="card product-detail">
        <p className="product-detail__price">{product.priceEth} ETH</p>
        <div className="card__meta">
          <span>Seller</span>
        </div>
        <p className="product-detail__seller">{product.seller}</p>
        <p className="section__hint" style={{ marginTop: 20 }}>
          Purchases are made from the home page. Buying creates an on-chain escrow and stores the
          order ID in this browser.
        </p>
        <div className="card__actions">
          <Link href="/" className="btn btn--primary">
            Go to marketplace
          </Link>
        </div>
      </div>
    </>
  );
}
