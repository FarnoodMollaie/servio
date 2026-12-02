import { Button } from "@mui/material";
import { Link } from "react-router-dom";
import Brand from "../brand";
import { EmptyState } from "../feedback";
import { route } from "../../../components/routes/route";
export default function NotFound() {
  return (
    <main id="main-content" className="mx-auto max-w-xl p-8">
      <Brand />
      <EmptyState
        title="A little off the menu"
        description="The page you’re looking for doesn’t exist."
        action={
          <Button variant="contained" component={Link} to={route.homePath}>
            Back to the menu
          </Button>
        }
      />
    </main>
  );
}
