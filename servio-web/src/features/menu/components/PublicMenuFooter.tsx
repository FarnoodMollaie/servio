import { route } from "../../../components/routes/route";
import { Link } from "react-router-dom";
import Brand from "../../../shared/ui/brand";
export default function PublicMenuFooter() {
  return (
    <footer className="public-footer">
      <Brand />
      <p>Good food brings people together.</p>
      <Link to={route.loginPath}>Restaurant workspace</Link>
    </footer>
  );
}
