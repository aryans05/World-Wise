import { Link } from "react-router-dom";
import { useMemo } from "react";
import styles from "./CityItem.module.css";
import { useCities } from "../contexts/CitiesContext";
import { convertToEmoji } from "./Form"; // ⬅️ reuse the helper

const formatDate = (date) =>
  new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));

function CityItem({ city }) {
  const { currentCity, deleteCity } = useCities();
  const { cityName, emoji, countryCode, date, id, position } = city;

  const formattedDate = useMemo(() => formatDate(date), [date]);

  // ✅ Always ensure real flag emoji
  const flag = countryCode ? convertToEmoji(countryCode) : emoji;

  const handleDelete = (e) => {
    e.preventDefault();
    deleteCity(id);
  };

  return (
    <li
      className={`${styles.cityItem}${
        id === currentCity?.id ? ` ${styles["cityItem--active"]}` : ""
      }`}
    >
      <Link
        to={`/app/cities/${id}?lat=${position.lat}&lng=${position.lng}`}
        className={styles.cityLink}
      >
        <span className={styles.emoji}>{flag}</span>
        <h3 className={styles.name}>{cityName}</h3>
        <time className={styles.date}>({formattedDate})</time>
      </Link>

      <button
        className={styles.deleteBtn}
        onClick={handleDelete}
        aria-label={`Delete ${cityName}`}
      >
        &times;
      </button>
    </li>
  );
}

export default CityItem;
