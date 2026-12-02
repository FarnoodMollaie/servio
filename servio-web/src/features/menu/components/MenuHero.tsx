import { Button } from "@mui/material";
import { RestaurantMenuRounded, SpaOutlined } from "@mui/icons-material";
import MenuIllustration from "./MenuIllustration";
export default function MenuHero() {
  return (
    <section className="menu-hero">
      <div className="menu-hero-copy">
        <span className="public-eyebrow">
          <span />
          FRESH FROM OUR KITCHEN
        </span>
        <h1>
          Good food.
          <br />
          <span>Good company.</span>
        </h1>
        <p>
          Something for every appetite.
          <br />
          Find your next favorite on our menu.
        </p>
        <Button
          variant="contained"
          size="large"
          href="#our-menu"
          startIcon={<RestaurantMenuRounded />}
        >
          Explore the menu
        </Button>
        <div className="hero-note">
          <SpaOutlined fontSize="small" />
          <span>Thoughtfully prepared. Happily shared.</span>
        </div>
      </div>
      <MenuIllustration />
    </section>
  );
}
