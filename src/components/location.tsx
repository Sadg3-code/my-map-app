import * as Location from "expo-location";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";

type Coords = Location.LocationObjectCoords;
type Value = { location: Coords | null; error: string | null };

const LocationContext = createContext<Value>({ location: null, error: null });

export function LocationProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<Coords | null>(null);
  const [error, setError] = useState<string | null>(null);

  /*useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Location permission denied");
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      setLocation(pos.coords);
    })();
  }, []);
*/
useEffect(() => {
  (async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      console.log("PROVIDER permission:", status);
      if (status !== "granted") {
        setError("Location permission denied");
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      console.log("PROVIDER position:", pos.coords);
      setLocation(pos.coords);
    } catch (e) {
      console.log("PROVIDER error:", e);
      setError(String(e));
    }
  })();
}, []);

  return (
    <LocationContext.Provider value={{ location, error }}>
      {children}
    </LocationContext.Provider>
  );
}

export default function useLocation() {
  return useContext(LocationContext);
}