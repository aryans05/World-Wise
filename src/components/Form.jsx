import { useEffect, useState } from "react";
import styles from "./Form.module.css";
import Button from "./Button";
import { useNavigate } from "react-router-dom";
import { useUrlPosition } from "../hooks/useUrlPosition";
import Spinner from "./Spinner";
import Message from "./Message";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useCities } from "../contexts/CitiesContext";

// ✅ Convert ISO country code (e.g. "US") into emoji flag
export function convertToEmoji(countryCode) {
  if (!countryCode) return "";
  const codePoints = countryCode
    .toUpperCase()
    .split("")
    .map((char) => 127397 + char.charCodeAt());
  return String.fromCodePoint(...codePoints);
}

const BASE_URL = "https://api.bigdatacloud.net/data/reverse-geocode-client";

function Form() {
  const [lat, lng] = useUrlPosition();
  const navigate = useNavigate();
  const { createCity, isLoading } = useCities();

  const [cityName, setCityName] = useState("");
  const [country, setCountry] = useState("");
  const [emoji, setEmoji] = useState("");
  const [date, setDate] = useState(null);
  const [notes, setNotes] = useState("");
  const [isLoadingGeocoding, setIsLoadingGeocoding] = useState(false);
  const [error, setError] = useState("");

  // ✅ Fetch city/country from API when lat/lng change
  useEffect(() => {
    if (!lat || !lng) return;

    async function fetchCityData() {
      try {
        setIsLoadingGeocoding(true);
        setError("");

        const res = await fetch(`${BASE_URL}?latitude=${lat}&longitude=${lng}`);
        const data = await res.json();

        if (!data.countryCode) {
          throw new Error("That doesn’t seem to be a valid city 😢");
        }

        setCityName(data.city || data.locality || "");
        setCountry(data.countryName || "");
        setEmoji(convertToEmoji(data.countryCode));
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setIsLoadingGeocoding(false);
      }
    }

    fetchCityData();
  }, [lat, lng]);

  // ✅ Save new city
  async function handleSubmit(e) {
    e.preventDefault();

    if (!cityName || !date) {
      setError("⚠️ Please fill in both city name and date before adding.");
      return;
    }

    const newCity = {
      cityName,
      country,
      emoji,
      date: date.toISOString(),
      notes,
      position: { lat: parseFloat(lat), lng: parseFloat(lng) },
    };

    try {
      const savedCity = await createCity(newCity);

      if (savedCity) {
        // ✅ navigate only after successful creation
        navigate("/app/cities", { replace: true });
      }
    } catch (err) {
      console.error("❌ Failed to save city:", err);
      setError("Could not save city. Please try again.");
    }
  }

  // ✅ Conditional UI states
  if (isLoadingGeocoding) return <Spinner />;
  if (!lat || !lng)
    return <Message message="👉 Start by clicking somewhere on the map" />;
  if (error) return <p className={styles.error}>{error}</p>;

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.row}>
        <label htmlFor="cityName">City name</label>
        <input
          id="cityName"
          onChange={(e) => setCityName(e.target.value)}
          value={cityName}
        />
        <span className={styles.flag}>{emoji}</span>
      </div>

      <div className={styles.row}>
        <label htmlFor="date">
          When did you go to {cityName || "this place"}?
        </label>
        <DatePicker
          id="date"
          selected={date}
          onChange={(date) => setDate(date)}
          dateFormat="yyyy-MM-dd"
          placeholderText="Select a date"
        />
      </div>

      <div className={styles.row}>
        <label htmlFor="notes">Notes about your trip</label>
        <textarea
          id="notes"
          onChange={(e) => setNotes(e.target.value)}
          value={notes}
        />
      </div>

      <div className={styles.buttons}>
        <Button type="primary" disabled={isLoading}>
          {isLoading ? "Adding..." : "Add"}
        </Button>

        {/* ✅ Back button with proper styling */}
        <Button
          type="back"
          onClick={(e) => {
            e.preventDefault();
            navigate("/app/cities", { replace: true });
          }}
        >
          Back
        </Button>
      </div>
    </form>
  );
}

export default Form;
