import { Link } from "react-router";

import { PAGE_ROUTE_PATH } from "../../config";
import { logo } from "../assets";

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-background">
      <div className="mx-auto w-[calc(100%-32px)] max-w-7xl py-10">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <Link to={PAGE_ROUTE_PATH.HOME} className="shrink-0">
            <img src={logo} alt="Eashop" className="h-13 w-auto" />
          </Link>
        </div>
        <hr className="mt-8 border-primary-text/20" />
        <div className="mt-4 text-right text-sm text-primary-text/50">
          &copy;{currentYear} Eashop. All right reserved
        </div>
      </div>
    </footer>
  );
}

export default Footer;
