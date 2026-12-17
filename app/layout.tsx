export const metadata = {
  title: "台灣食安法食品標籤計算器 MVP",
  description: "調理包失水吸油計算與 AI 拍照建檔工具",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-TW">
      <body style={{ margin: 0, fontFamily: "system-ui, -apple-system, sans-serif", backgroundColor: "#F3F4F6" }}>
        {children}
      </body>
    </html>
  );
}
