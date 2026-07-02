import { Link, Outlet } from "@tanstack/react-router";
import { useState } from "react";
import { Stethoscope, Menu, X, ArrowRight } from "lucide-react";

import "../medilink-ui.css";

const navItems = [
  { to: "/", label: "Accueil" },
  { to: "/services", label: "Services" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteLayout() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="min-vh-100 d-flex flex-column bg-light">
      <header className="medilink-navbar fixed-top w-100 d-flex align-items-center">
        <div className="container">
          <nav className="navbar navbar-expand-lg p-0 w-100 d-flex align-items-center justify-content-between">
            <Link
              to="/"
              className="navbar-brand fw-bold d-flex align-items-center gap-2 m-0"
              aria-label="MediLink"
            >
              <div className="medilink-brand-icon">
                <Stethoscope size={20} strokeWidth={2.5} />
              </div>
              <span className="medilink-brand-text fs-4">MediLink</span>
            </Link>

            <button
              className="navbar-toggler border-0 p-2 shadow-none d-lg-none"
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              aria-expanded={isOpen}
              aria-label="Ouvrir/fermer la navigation"
            >
              {isOpen ? (
                <X size={24} className="text-dark" />
              ) : (
                <Menu size={24} className="text-dark" />
              )}
            </button>

            <div
              className={`collapse navbar-collapse d-lg-flex ${
                isOpen ? "show bg-white p-3 rounded-4 shadow-lg border mt-2 position-absolute w-100 end-0" : ""
              }`}
              id="medilink-navbar"
              style={isOpen ? { top: "60px", zIndex: 1050 } : undefined}
            >
              <ul className="navbar-nav ms-auto mb-2 mb-lg-0 align-items-start align-items-lg-center gap-2 gap-lg-1">
                {navItems.map((n) => (
                  <li className="nav-item w-100 w-lg-auto" key={n.to}>
                    <Link
                      to={n.to}
                      onClick={() => setIsOpen(false)}
                      activeOptions={{ exact: true }}
                      className="nav-link medilink-navlink fw-semibold px-3 py-2 rounded-3"
                      activeProps={{
                        className: "nav-link medilink-navlink medilink-navlink-active fw-bold px-3 py-2 rounded-3 text-primary",
                      }}
                    >
                      {n.label}
                    </Link>
                  </li>
                ))}

                <li className="nav-item ms-lg-2 mt-2 mt-lg-0 w-100 w-lg-auto">
                  <Link
                    to="/contact"
                    onClick={() => setIsOpen(false)}
                    className="btn medilink-cta fw-semibold d-inline-flex align-items-center gap-2"
                    activeOptions={{ exact: false }}
                  >
                    Orientation
                    <ArrowRight size={16} />
                  </Link>
                </li>
              </ul>
            </div>
          </nav>
        </div>
      </header>

      <main className="medilink-main flex-grow-1">
        <Outlet />
      </main>

      <footer className="medilink-footer border-top mt-auto">
        <div className="container py-5">
          <div className="row g-4 align-items-center justify-content-between">
            <div className="col-12 col-md-6 text-center text-md-start">
              <div className="d-flex align-items-center justify-content-center justify-content-md-start gap-2 mb-2">
                <div className="medilink-brand-icon" style={{ width: "30px", height: "30px", borderRadius: "8px" }}>
                  <Stethoscope size={16} />
                </div>
                <span className="fw-bold text-dark fs-5">MediLink</span>
              </div>
              <p className="text-muted small mb-0">
                © {new Date().getFullYear()} MediLink. Tous droits réservés. Orientation médicale rapide en zone rurale.
              </p>
            </div>
            <div className="col-12 col-md-6">
              <div className="d-flex flex-wrap justify-content-center justify-content-md-end gap-4">
                <a href="#" className="text-decoration-none medilink-footer-link fw-medium small">
                  Mentions légales
                </a>
                <a
                  href="mailto:contact@medilink.sn"
                  className="text-decoration-none medilink-footer-link fw-medium small"
                >
                  contact@medilink.sn
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}


