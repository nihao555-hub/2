import { Link, useLocation } from "react-router";
import { Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "motion/react";
import LanguageSwitcher from "./LanguageSwitcher";
import BrandLogo from "./BrandLogo";

const NavMotionLink = motion.create(Link);

export default function Header() {
  const { t } = useTranslation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  const navLinks = [
    { labelKey: "nav.services", path: "/services" },
    { labelKey: "nav.cases", path: "/cases" },
    { labelKey: "nav.enterprises", path: "/enterprises" },
    { labelKey: "nav.member", path: "/contact" },
    { labelKey: "nav.about", path: "/team" },
  ];

  const headerBg =
    isScrolled || location.pathname !== "/"
      ? "bg-brand-elevated border-b border-white/10"
      : "bg-transparent";

  const headerFocusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-transparent";

  return (
    <header className={`fixed top-0 left-0 right-0 w-full z-50 transition-colors duration-300 ${headerBg}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-[max(0px,env(safe-area-inset-top))]">
        <div className="flex justify-between items-center min-h-[4rem] sm:h-20 gap-2 sm:gap-4">
          <NavMotionLink
            to="/"
            className="flex items-center shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 460, damping: 28 }}
          >
            <BrandLogo />
          </NavMotionLink>

          <div className="hidden md:flex items-center gap-6 flex-1 justify-end">
            <nav className="flex flex-wrap justify-end gap-x-6 gap-y-2">
              {navLinks.map((link) => (
                <NavMotionLink
                  key={link.path}
                  to={link.path}
                  className="text-gray-300 hover:text-white px-1 py-2 text-sm font-medium transition-colors whitespace-nowrap inline-block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand-elevated"
                  whileHover={{ y: -2 }}
                  transition={{ type: "spring", stiffness: 420, damping: 26 }}
                >
                  {t(link.labelKey)}
                </NavMotionLink>
              ))}
            </nav>
            <LanguageSwitcher />
          </div>

          <div className="md:hidden flex items-center gap-2 shrink-0">
            <LanguageSwitcher />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`text-gray-300 hover:text-white p-2 rounded-md min-h-[44px] min-w-[44px] flex items-center justify-center ${headerFocusRing}`}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? t("a11y.menuClose") : t("a11y.menuOpen")}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileMenuOpen ? (
          <motion.div
            key="mobile-nav"
            className="md:hidden bg-brand-elevated border-t border-white/10 overflow-hidden max-h-[min(70vh,calc(100dvh-5rem))] overflow-y-auto overscroll-contain"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              className="px-2 pt-2 pb-3 space-y-1 sm:px-3"
              initial="collapsed"
              animate="open"
              variants={{
                open: { transition: { staggerChildren: 0.05, delayChildren: 0.02 } },
                collapsed: {},
              }}
            >
              {navLinks.map((link) => (
                <motion.div
                  key={link.path}
                  variants={{
                    open: { opacity: 1, x: 0 },
                    collapsed: { opacity: 0, x: -10 },
                  }}
                  transition={{ duration: 0.22 }}
                >
                  <Link
                    to={link.path}
                    className="flex items-center text-gray-300 hover:text-white px-3 py-3 rounded-md text-base font-medium min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-gold"
                  >
                    {t(link.labelKey)}
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
