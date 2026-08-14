import { Outlet, useLocation } from "react-router";
import Header from "./Header";
import Footer from "./Footer";
import ScrollToTop from "./ScrollToTop";
import CustomerServiceFab from "./CustomerServiceFab";

export default function Root() {
  const { pathname } = useLocation();
  const isLiff = pathname.startsWith("/line/liff");
  const showFooter = pathname !== "/contact" && !isLiff;

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <div className="flex flex-col min-h-screen min-h-[100dvh] font-sans bg-white text-neutral-900 overflow-x-hidden">
      <ScrollToTop />
      <Header />
      <main className="flex-grow overflow-x-hidden">
        <Outlet />
      </main>
      {/* key：路由切换时重置 Footer 内 Motion 状态，避免 whileInView/variants 卡在 opacity:0 */}
      {showFooter ? <Footer key={pathname} /> : null}
      {isLiff ? null : <CustomerServiceFab />}
    </div>
  );
}
