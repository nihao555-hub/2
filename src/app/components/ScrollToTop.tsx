import { useEffect } from "react";
import { useLocation } from "react-router";

/** 路由切换后将窗口滚动到顶部 */
export default function ScrollToTop() {
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search, hash]);

  return null;
}
