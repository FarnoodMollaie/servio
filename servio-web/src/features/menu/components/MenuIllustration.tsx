import { RestaurantMenuRounded } from "@mui/icons-material";
export default function MenuIllustration() {
  return (
    <div className="menu-hero-art" aria-hidden="true">
      <div className="art-orbit orbit-outer" />
      <div className="art-orbit orbit-inner" />
      <span className="art-small-leaf leaf-one" />
      <span className="art-small-leaf leaf-two" />
      <div className="art-plate">
        <div className="art-bowl">
          <span className="food-leaf food-leaf-a" />
          <span className="food-leaf food-leaf-b" />
          <span className="food-leaf food-leaf-c" />
          <span className="food-leaf food-leaf-d" />
          <span className="food-leaf food-leaf-e" />
          <span className="food-leaf food-leaf-f" />
          <span className="food-leaf food-leaf-g" />
          <span className="food-leaf food-leaf-h" />
          <span className="food-tomato tomato-one" />
          <span className="food-tomato tomato-two" />
          <span className="food-tomato tomato-three" />
          <span className="food-cheese cheese-one" />
          <span className="food-cheese cheese-two" />
          <span className="food-cheese cheese-three" />
          <span className="food-seed seed-one" />
          <span className="food-seed seed-two" />
        </div>
      </div>
      <div className="art-label">
        <span className="art-label-icon">
          <RestaurantMenuRounded />
        </span>
        <div>
          <strong>Made with care</strong>
          <span>Served with a smile</span>
        </div>
      </div>
      <span className="art-spark spark-one">✳</span>
      <span className="art-spark spark-two">✳</span>
    </div>
  );
}
