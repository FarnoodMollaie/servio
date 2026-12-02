import { route } from "../../../components/routes/route";
import { Button } from "@mui/material";
import { Link } from "react-router-dom";
import Brand from "../../../shared/ui/brand";
export default function PublicMenuHeader() {
  return (
    <header className="public-header">
      <Link
        to={route.homePath}
        className="brand-link"
        aria-label="Servio menu home"
      >
        <Brand />
      </Link>
      <nav aria-label="Public navigation">
        <a href="#our-menu" className="public-nav-active">
          Our menu
        </a>
        <Button variant="outlined" component={Link} to={route.loginPath}>
          Team sign in
        </Button>
      </nav>
    </header>
  );
}
