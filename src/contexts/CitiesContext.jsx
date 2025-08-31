import {
  createContext,
  useEffect,
  useContext,
  useReducer,
  useCallback,
} from "react";

const BASE_URL = "http://localhost:8000";
const CitiesContext = createContext();

const initialState = {
  cities: [],
  isLoading: false,
  currentCity: null,
  hasFetched: false,
};

function reducer(state, action) {
  switch (action.type) {
    case "loading":
      return { ...state, isLoading: true };

    case "cities/loaded":
      return {
        ...state,
        isLoading: false,
        cities: action.payload,
        hasFetched: true,
      };

    case "city/loaded":
      return { ...state, isLoading: false, currentCity: action.payload };

    case "city/created":
      return {
        ...state,
        isLoading: false,
        cities: [...state.cities, action.payload],
        currentCity: action.payload,
      };

    case "city/deleted":
      return {
        ...state,
        isLoading: false,
        cities: state.cities.filter((c) => c.id !== action.payload),
        currentCity:
          state.currentCity?.id === action.payload ? null : state.currentCity,
      };

    case "rejected":
      console.error("⚠️ Error:", action.payload);
      alert(action.payload);
      return { ...state, isLoading: false };

    default:
      throw new Error(`Unhandled action type: ${action.type}`);
  }
}

function CitiesProvider({ children }) {
  const [{ cities, isLoading, currentCity, hasFetched }, dispatch] = useReducer(
    reducer,
    initialState
  );

  // ✅ Fetch cities only once
  useEffect(() => {
    if (hasFetched) return;

    async function fetchCities() {
      try {
        dispatch({ type: "loading" });
        const res = await fetch(`${BASE_URL}/cities`);
        if (!res.ok) throw new Error("❌ Failed to fetch cities");

        const data = await res.json();
        dispatch({ type: "cities/loaded", payload: data });
      } catch (err) {
        dispatch({ type: "rejected", payload: err.message });
      }
    }

    fetchCities();
  }, [hasFetched]);

  // ✅ Memoized functions
  const getCity = useCallback(
    async (id) => {
      try {
        // Prevent refetch if currentCity already matches
        if (currentCity?.id === Number(id)) return;

        dispatch({ type: "loading" });

        const res = await fetch(`${BASE_URL}/cities/${id}`);
        if (!res.ok) throw new Error("❌ Failed to fetch city");

        const data = await res.json();
        dispatch({ type: "city/loaded", payload: data });
      } catch (err) {
        dispatch({ type: "rejected", payload: err.message });
      }
    },
    [currentCity]
  );

  const createCity = useCallback(async (newCity) => {
    try {
      dispatch({ type: "loading" });

      const res = await fetch(`${BASE_URL}/cities`, {
        method: "POST",
        body: JSON.stringify(newCity),
        headers: { "Content-type": "application/json" },
      });

      if (!res.ok) throw new Error("❌ Failed to create city");

      const data = await res.json();
      const cityToAdd = data.id ? data : { ...newCity, id: Date.now() };

      dispatch({ type: "city/created", payload: cityToAdd });
      return cityToAdd;
    } catch (err) {
      dispatch({ type: "rejected", payload: err.message });
      throw err;
    }
  }, []);

  const deleteCity = useCallback(async (id) => {
    try {
      dispatch({ type: "loading" });

      const res = await fetch(`${BASE_URL}/cities/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("❌ Failed to delete city");

      dispatch({ type: "city/deleted", payload: id });
    } catch (err) {
      dispatch({ type: "rejected", payload: err.message });
    }
  }, []);

  return (
    <CitiesContext.Provider
      value={{
        cities,
        isLoading,
        currentCity,
        getCity,
        createCity,
        deleteCity,
      }}
    >
      {children}
    </CitiesContext.Provider>
  );
}

function useCities() {
  const context = useContext(CitiesContext);
  if (!context)
    throw new Error("useCities must be used inside a CitiesProvider");
  return context;
}

export { CitiesProvider, useCities };
