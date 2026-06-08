import Link from "next/link";
import { useAuth } from "../context/AuthContext";
import { useWallet } from "../context/WalletContext";
import { shortAddr } from "../lib/utils";

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const { account, onConnect, loading, hasWallet } = useWallet();
  const contractAddr = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="site-header__inner">
          <Link href="/" className="brand">
            <span className="brand__icon" aria-hidden>
              ◈
            </span>
            P2P Market
            <span className="brand__tag">MVP</span>
          </Link>

          <div className="header-actions">
            {user ? (
              <>
                <span className="user-pill" title={user.email}>
                  {user.name}
                </span>
                <button type="button" className="btn btn--ghost btn--sm" onClick={logout}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn btn--ghost btn--sm">
                  Log in
                </Link>
                <Link href="/signup" className="btn btn--primary btn--sm">
                  Sign up
                </Link>
              </>
            )}

            {contractAddr ? (
              <div className="contract-pill" title={contractAddr}>
                <span>Escrow</span> {shortAddr(contractAddr)}
              </div>
            ) : null}

            {!hasWallet ? (
              <span
                className="alert alert--warn"
                style={{ margin: 0, padding: "6px 12px", fontSize: "0.8rem" }}
              >
                MetaMask not detected
              </span>
            ) : (
              <button
                type="button"
                className={`btn wallet-btn ${account ? "btn--secondary" : "btn--primary"}`}
                onClick={onConnect}
                disabled={loading}
              >
                {account ? shortAddr(account) : "Connect wallet"}
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="main-content">{children}</div>

      <footer className="site-footer">
        Decentralized peer-to-peer commerce with on-chain escrow
      </footer>
    </div>
  );
}
