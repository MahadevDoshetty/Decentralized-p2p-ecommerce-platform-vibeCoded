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

  if (err) return <main style={{ padding: 16 }}>{err}</main>;
  if (!product) return <main style={{ padding: 16 }}>Loading…</main>;

  return (
    <main style={{ fontFamily: "system-ui, Arial", padding: 16, maxWidth: 900 }}>
      <h2>Product</h2>
      <div style={{ border: "1px solid #ddd", padding: 12 }}>
        <div>
          <b>{product.title}</b>
        </div>
        <div style={{ fontSize: 12, color: "#444" }}>
          Price: {product.priceEth} ETH • Seller: {product.seller}
        </div>
      </div>
      <p style={{ fontSize: 12, color: "#444" }}>
        Buying is on the home page (it creates an escrow and stores the orderId locally).
      </p>
      <button onClick={() => router.push("/")}>Back</button>
    </main>
  );
}

