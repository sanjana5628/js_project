
const STORAGE_KEY = "trip:trips";

function getTrips() {
  try {
    const savedTrips = localStorage.getItem(STORAGE_KEY);
    const trips = savedTrips ? JSON.parse(savedTrips) : [];

    return Array.isArray(trips) ? trips : [];
  } catch (error) {
    console.error("Could not load saved trips:", error);
    return [];
  }
}

function saveTrips(trips) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
    return true;
  } catch (error) {
    console.error("Could not save trips:", error);
    alert("Your changes could not be saved. Please check your browser storage.");
    return false;
  }
}
