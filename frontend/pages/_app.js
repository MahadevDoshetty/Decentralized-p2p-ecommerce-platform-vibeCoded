import { DM_Sans, JetBrains_Mono } from "next/font/google";
import "../styles/globals.css";
import Layout from "../components/Layout";
import { AuthProvider } from "../context/AuthContext";
import { WalletProvider } from "../context/WalletContext";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans"
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono"
});

export default function App({ Component, pageProps }) {
  return (
    <div className={`${dmSans.variable} ${jetbrainsMono.variable}`}>
      <AuthProvider>
        <WalletProvider>
          <Layout>
            <Component {...pageProps} />
          </Layout>
        </WalletProvider>
      </AuthProvider>
    </div>
  );
}
