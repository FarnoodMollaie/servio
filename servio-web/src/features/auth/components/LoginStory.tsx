import { route } from "../../../components/routes/route";
import { Link } from "react-router-dom";
import { CheckRounded, RestaurantRounded } from "@mui/icons-material";
import Brand from "../../../shared/ui/brand";
export default function LoginStory() {
  return (
    <div className="login-story">
      <Link to={route.homePath} className="brand-link">
        <Brand light />
      </Link>
      <div className="story-content">
        <span className="story-eyebrow">A LITTLE CALM IN THE KITCHEN</span>
        <h1>
          Good food.
          <br />
          Great service.
          <br />
          <span>All in one place.</span>
        </h1>
        <p>
          From the first order to the last plate, keep your restaurant running
          beautifully.
        </p>
        <div className="story-benefits">
          {[
            "Every order, organized",
            "Your menu, always up to date",
            "A clearer view of your restaurant",
          ].map((text) => (
            <span key={text}>
              <CheckRounded fontSize="small" />
              {text}
            </span>
          ))}
        </div>
      </div>
      <div className="story-footer">
        <RestaurantRounded />
        Made for the people behind the plate.
      </div>
      <div className="story-ring ring-one" />
      <div className="story-ring ring-two" />
    </div>
  );
}
