import CityItem from "./CityItem";
import styles from "./CityList.module.css";
import Spinner from "./Spinner";
import Message from "./Message";
import { useCities } from "../contexts/CitiesContext";

function CityList() {
  const { cities, isLoading } = useCities();

  // Show spinner while loading
  if (isLoading) return <Spinner />;

  // Handle empty list
  if (!cities || cities.length === 0) {
    return (
      <Message message="⚠️ No cities found. Try adding one by clicking on the map!" />
    );
  }

  // Render list of cities
  return (
    <ul className={styles.cityList}>
      {cities.map((city) => (
        <CityItem city={city} key={city.id} />
      ))}
    </ul>
  );
}

export default CityList;
