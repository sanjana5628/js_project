
document.addEventListener("DOMContentLoaded", function () {
  const tripForm = document.getElementById("tripForm");
  const startDateInput = document.getElementById("startDate");
  const endDateInput = document.getElementById("endDate");
  const durationInput = document.getElementById("duration");
  const tripList = document.getElementById("tripList");
  const dashboard = document.getElementById("tripDashboard");
  const dashboardContent = document.getElementById("dashboardContent");
  const backButton = document.getElementById("backToTrips");
  const saveTripButton = document.getElementById("saveTripButton");
  const cancelEditButton = document.getElementById("cancelEditButton");
  const clearTripButton = document.getElementById("clearTripButton");

  let trips = getTrips();
  let editingTripId = null;

  function calculateDuration(start, end) {
    const startDate = new Date(start + "T00:00:00");
    const endDate = new Date(end + "T00:00:00");

    return Math.floor(
      (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
    ) + 1;
  }

  function updateDuration() {
    const start = startDateInput.value;
    const end = endDateInput.value;

    if (!start || !end) {
      durationInput.value = "";
      return;
    }

    const duration = calculateDuration(start, end);

    durationInput.value = duration < 1
      ? "Invalid date range"
      : duration + (duration === 1 ? " day" : " days");
  }

  function createId(prefix) {
    return window.crypto && crypto.randomUUID
      ? prefix + "-" + crypto.randomUUID()
      : prefix + "-" + Date.now() + "-" + Math.random().toString(16).slice(2);
  }

  function createTripDays(start, duration, oldDays) {
    const days = [];
    const firstDate = new Date(start + "T00:00:00");
    const previousDays = Array.isArray(oldDays) ? oldDays : [];

    for (let index = 0; index < duration; index++) {
      const currentDate = new Date(firstDate);
      currentDate.setDate(firstDate.getDate() + index);

      const year = currentDate.getFullYear();
      const month = String(currentDate.getMonth() + 1).padStart(2, "0");
      const day = String(currentDate.getDate()).padStart(2, "0");
      const dateString = year + "-" + month + "-" + day;

      const existingDay = previousDays.find(function (oldDay) {
        return oldDay.date === dateString;
      });

      days.push({
        id: existingDay ? existingDay.id : createId("day"),
        dayNumber: index + 1,
        date: dateString,
        activities: existingDay && Array.isArray(existingDay.activities)
          ? existingDay.activities
          : []
      });
    }

    return days;
  }

  function getTravellerNames() {
    const travellerText = document.getElementById("travellers").value;

    const names = travellerText
      .split("\n")
      .map(function (person) {
        return person.trim();
      })
      .filter(Boolean);

    const uniqueNames = [...new Set(
      names.map(function (person) {
        return person.toLowerCase();
      })
    )];

    return uniqueNames.map(function (lowerName) {
      const originalName = names.find(function (person) {
        return person.toLowerCase() === lowerName;
      });

      return {
        id: createId("traveller"),
        name: originalName
      };
    });
  }

  function setEditingMode(isEditing) {
    editingTripId = isEditing ? editingTripId : null;

    document.getElementById("tripFormHeading").textContent =
      isEditing ? "Edit Your Trip" : "Create a New Trip";

    document.getElementById("tripFormDescription").textContent =
      isEditing
        ? "Update your trip details and save your changes."
        : "Enter your trip details to begin planning.";

    saveTripButton.textContent = isEditing ? "Save Changes" : "Create Trip";
    cancelEditButton.hidden = !isEditing;
    clearTripButton.hidden = isEditing;
  }

  function resetTripForm() {
    editingTripId = null;
    tripForm.reset();
    durationInput.value = "";
    endDateInput.min = "";
    setEditingMode(false);
  }

  function startEditingTrip(tripId) {
    const trip = trips.find(function (item) {
      return item.id === tripId;
    });

    if (!trip) {
      alert("Trip not found.");
      return;
    }

    editingTripId = tripId;

    document.getElementById("tripName").value = trip.name || "";
    document.getElementById("destination").value = trip.destination || "";
    startDateInput.value = trip.start || "";
    endDateInput.value = trip.end || "";
    endDateInput.min = trip.start || "";
    durationInput.value =
      trip.duration + (trip.duration === 1 ? " day" : " days");

    document.getElementById("budget").value = trip.budget ?? "";
    document.getElementById("currency").value = trip.currency || "INR";

    document.getElementById("travellers").value =
      Array.isArray(trip.travellers)
        ? trip.travellers.map(function (person) {
            return person.name;
          }).join("\n")
        : "";

    document.getElementById("coverImage").value = trip.cover || "";

    setEditingMode(true);

    document.getElementById("create-trip").hidden = false;
    document.getElementById("features").hidden = false;
    document.getElementById("about").hidden = false;
    dashboard.hidden = true;
    document.getElementById("my-trips").hidden = false;

    document.getElementById("create-trip").scrollIntoView({
      behavior: "smooth"
    });
  }

  function showDashboard(tripId) {
    const selectedTrip = trips.find(function (trip) {
      return trip.id === tripId;
    });

    if (!selectedTrip) {
      alert("Trip not found.");
      return;
    }

    if (!Array.isArray(selectedTrip.days) || selectedTrip.days.length === 0) {
      selectedTrip.days = createTripDays(
        selectedTrip.start,
        selectedTrip.duration,
        []
      );

      saveTrips(trips);
    }

    if (!Array.isArray(selectedTrip.expenses)) {
      selectedTrip.expenses = [];
      saveTrips(trips);
    }

    selectedTrip.days.forEach(function (day) {
      if (!Array.isArray(day.activities)) {
        day.activities = [];
      }
    });

    dashboard.dataset.tripId = tripId;
    displayDashboard(selectedTrip);

    dashboard.hidden = false;
    document.getElementById("my-trips").hidden = true;
    document.getElementById("create-trip").hidden = true;
    document.getElementById("features").hidden = true;
    document.getElementById("about").hidden = true;

    dashboard.scrollIntoView({ behavior: "smooth" });
  }

  function showTripsPage() {
    dashboard.hidden = true;
    document.getElementById("my-trips").hidden = false;
    document.getElementById("create-trip").hidden = false;
    document.getElementById("features").hidden = false;
    document.getElementById("about").hidden = false;

    resetTripForm();
    dashboardContent.replaceChildren();
    displayTrips();

    document.getElementById("my-trips").scrollIntoView({
      behavior: "smooth"
    });
  }

  startDateInput.addEventListener("change", function () {
    endDateInput.min = startDateInput.value;
    updateDuration();
  });

  endDateInput.addEventListener("change", updateDuration);

  tripForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("tripName").value.trim();
    const destination = document.getElementById("destination").value.trim();
    const start = startDateInput.value;
    const end = endDateInput.value;
    const budget = Number(document.getElementById("budget").value);
    const currency = document.getElementById("currency").value;
    const cover = document.getElementById("coverImage").value.trim();

    if (!name || !destination || !start || !end) {
      alert("Please fill in all required trip details.");
      return;
    }

    const duration = calculateDuration(start, end);

    if (duration < 1) {
      alert("End date must be the same as or later than the start date.");
      return;
    }

    if (!Number.isFinite(budget) || budget < 0) {
      alert("Please enter a valid budget.");
      return;
    }

    const travellers = getTravellerNames();

    if (editingTripId) {
      const tripIndex = trips.findIndex(function (trip) {
        return trip.id === editingTripId;
      });

      if (tripIndex === -1) {
        alert("The trip you are editing could not be found.");
        resetTripForm();
        return;
      }

      const oldTrip = trips[tripIndex];

      const updatedTrip = {
        ...oldTrip,
        name: name,
        destination: destination,
        start: start,
        end: end,
        duration: duration,
        travellers: travellers,
        budget: budget,
        currency: currency,
        cover: cover,
        days: createTripDays(start, duration, oldTrip.days)
      };

      trips[tripIndex] = updatedTrip;

      if (!saveTrips(trips)) {
        trips[tripIndex] = oldTrip;
        return;
      }

      alert("Your trip has been updated successfully!");
      resetTripForm();
      displayTrips();

      if (!dashboard.hidden) {
        showDashboard(updatedTrip.id);
      } else {
        document.getElementById("my-trips").scrollIntoView({
          behavior: "smooth"
        });
      }

      return;
    }

    const newTrip = {
      id: createId("trip"),
      name: name,
      destination: destination,
      start: start,
      end: end,
      duration: duration,
      travellers: travellers,
      budget: budget,
      currency: currency,
      cover: cover,
      days: createTripDays(start, duration, []),
      places: [],
      packing: [],
      expenses: []
    };

    trips.push(newTrip);

    if (!saveTrips(trips)) {
      trips.pop();
      return;
    }

    resetTripForm();
    displayTrips();

    alert("Your trip has been created successfully!");

    document.getElementById("my-trips").scrollIntoView({
      behavior: "smooth"
    });
  });

  tripForm.addEventListener("reset", function () {
    if (editingTripId) {
      setTimeout(function () {
        resetTripForm();
      }, 0);
    }
  });

  cancelEditButton.addEventListener("click", function () {
    resetTripForm();
    document.getElementById("my-trips").scrollIntoView({
      behavior: "smooth"
    });
  });

  clearTripButton.addEventListener("click", function () {
    resetTripForm();
  });

  tripList.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const tripId = button.dataset.tripId;
    const action = button.dataset.action;

    if (action === "open") {
      showDashboard(tripId);
      return;
    }

    if (action === "edit") {
      startEditingTrip(tripId);
      return;
    }

    if (action === "delete") {
      const confirmed = confirm("Are you sure you want to delete this trip?");

      if (!confirmed) return;

      const oldTrips = trips;
      trips = trips.filter(function (trip) {
        return trip.id !== tripId;
      });

      if (!saveTrips(trips)) {
        trips = oldTrips;
        return;
      }

      displayTrips();
    }
  });

  dashboardContent.addEventListener("submit", function (event) {
    const form = event.target.closest(".activity-form");

    if (!form) return;

    event.preventDefault();

    const trip = trips.find(function (item) {
      return item.id === dashboard.dataset.tripId;
    });

    if (!trip) {
      alert("Trip not found.");
      return;
    }

    const day = trip.days.find(function (item) {
      return item.id === form.dataset.dayId;
    });

    if (!day) {
      alert("Trip day not found.");
      return;
    }

    const formData = new FormData(form);
    const title = String(formData.get("title") || "").trim();
    const time = String(formData.get("time") || "");
    const location = String(formData.get("location") || "").trim();
    const costText = String(formData.get("cost") || "").trim();
    const notes = String(formData.get("notes") || "").trim();
    const activityId = String(formData.get("activityId") || "");

    const cost = costText === "" ? 0 : Number(costText);

    if (!title) {
      alert("Please enter an activity name.");
      return;
    }

    if (!Number.isFinite(cost) || cost < 0) {
      alert("Please enter a valid activity cost.");
      return;
    }

    const oldActivities = day.activities.slice();

    if (activityId) {
      const activityIndex = day.activities.findIndex(function (activity) {
        return activity.id === activityId;
      });

      if (activityIndex === -1) {
        alert("Activity not found.");
        return;
      }

      day.activities[activityIndex] = {
        ...day.activities[activityIndex],
        title: title,
        time: time,
        location: location,
        cost: cost,
        notes: notes
      };
    } else {
      day.activities.push({
        id: createId("activity"),
        title: title,
        time: time,
        location: location,
        cost: cost,
        notes: notes
      });
    }

    if (!saveTrips(trips)) {
      day.activities = oldActivities;
      return;
    }

    displayDashboard(trip);
  });

  dashboardContent.addEventListener("click", function (event) {
    const cancelButton = event.target.closest("[data-activity-cancel]");

    if (cancelButton) {
      const form = cancelButton.closest(".activity-form");

      if (form) {
        form.reset();
        form.elements.activityId.value = "";
        form.querySelector(".activity-form-heading").textContent =
          "Add an Activity";
        form.querySelector('button[type="submit"]').textContent =
          "Add Activity";
        cancelButton.hidden = true;
      }

      return;
    }

    const button = event.target.closest("button[data-activity-action]");

    if (!button) return;

    const trip = trips.find(function (item) {
      return item.id === dashboard.dataset.tripId;
    });

    if (!trip) return;

    const day = trip.days.find(function (item) {
      return item.id === button.dataset.dayId;
    });

    if (!day) return;

    const activityId = button.dataset.activityId;
    const action = button.dataset.activityAction;

    const activity = day.activities.find(function (item) {
      return item.id === activityId;
    });

    if (!activity) return;

    if (action === "edit") {
      const card = button.closest(".day-card");
      const form = card.querySelector(".activity-form");

      form.elements.title.value = activity.title || "";
      form.elements.time.value = activity.time || "";
      form.elements.location.value = activity.location || "";
      form.elements.cost.value = activity.cost ?? 0;
      form.elements.notes.value = activity.notes || "";
      form.elements.activityId.value = activity.id;

      form.querySelector(".activity-form-heading").textContent =
        "Edit Activity";

      form.querySelector('button[type="submit"]').textContent =
        "Save Activity";

      form.querySelector("[data-activity-cancel]").hidden = false;

      form.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    if (action === "delete") {
      const confirmed = confirm(
        "Are you sure you want to delete this activity?"
      );

      if (!confirmed) return;

      const oldActivities = day.activities.slice();

      day.activities = day.activities.filter(function (item) {
        return item.id !== activityId;
      });

      if (!saveTrips(trips)) {
        day.activities = oldActivities;
        return;
      }

      displayDashboard(trip);
    }
  });


  // Add, edit and delete trip expenses.
  dashboardContent.addEventListener("submit", function (event) {
    const form = event.target.closest(".expense-form");
    if (!form) return;
    event.preventDefault();

    const trip = trips.find(function (item) {
      return item.id === dashboard.dataset.tripId;
    });
    if (!trip) return;
    if (!Array.isArray(trip.expenses)) trip.expenses = [];

    const data = new FormData(form);
    const title = String(data.get("title") || "").trim();
    const amount = Number(data.get("amount"));
    const date = String(data.get("date") || "");
    const category = String(data.get("category") || "Other");
    const notes = String(data.get("notes") || "").trim();
    const expenseId = String(data.get("expenseId") || "");

    if (!title || !date || !Number.isFinite(amount) || amount <= 0) {
      alert("Please enter an expense name, a valid amount and a date.");
      return;
    }
    if (date < trip.start || date > trip.end) {
      alert("Expense date must be within your trip dates.");
      return;
    }

    const oldExpenses = trip.expenses.slice();
    if (expenseId) {
      const index = trip.expenses.findIndex(function (item) {
        return item.id === expenseId;
      });
      if (index === -1) return;
      trip.expenses[index] = { ...trip.expenses[index], title, amount, date, category, notes };
    } else {
      trip.expenses.push({
        id: createId("expense"), title, amount, date, category, notes
      });
    }

    if (!saveTrips(trips)) {
      trip.expenses = oldExpenses;
      return;
    }
    displayDashboard(trip);
    document.getElementById("expenseSection").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  dashboardContent.addEventListener("click", function (event) {
    const cancel = event.target.closest("[data-expense-cancel]");
    if (cancel) {
      const form = cancel.closest(".expense-form");
      form.reset();
      form.elements.expenseId.value = "";
      form.querySelector(".expense-form-heading").textContent = "Add an Expense";
      form.querySelector('button[type="submit"]').textContent = "Add Expense";
      cancel.hidden = true;
      return;
    }

    const button = event.target.closest("button[data-expense-action]");
    if (!button) return;
    const trip = trips.find(function (item) {
      return item.id === dashboard.dataset.tripId;
    });
    if (!trip || !Array.isArray(trip.expenses)) return;

    const expense = trip.expenses.find(function (item) {
      return item.id === button.dataset.expenseId;
    });
    if (!expense) return;

    if (button.dataset.expenseAction === "edit") {
      const form = dashboardContent.querySelector(".expense-form");
      form.elements.title.value = expense.title;
      form.elements.amount.value = expense.amount;
      form.elements.date.value = expense.date;
      form.elements.category.value = expense.category;
      form.elements.notes.value = expense.notes || "";
      form.elements.expenseId.value = expense.id;
      form.querySelector(".expense-form-heading").textContent = "Edit Expense";
      form.querySelector('button[type="submit"]').textContent = "Save Expense";
      form.querySelector("[data-expense-cancel]").hidden = false;
      form.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    if (button.dataset.expenseAction === "delete") {
      if (!confirm("Are you sure you want to delete this expense?")) return;
      const oldExpenses = trip.expenses.slice();
      trip.expenses = trip.expenses.filter(function (item) {
        return item.id !== expense.id;
      });
      if (!saveTrips(trips)) {
        trip.expenses = oldExpenses;
        return;
      }
      displayDashboard(trip);
      document.getElementById("expenseSection").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  backButton.addEventListener("click", showTripsPage);

  document.getElementById("homeLink").addEventListener("click", function () {
    if (!dashboard.hidden) {
      showTripsPage();
    }
  });

  // Connect the four feature cards to their actual project sections.
  const featureGrid = document.querySelector(".feature-grid");

  featureGrid.addEventListener("click", function (event) {
    const card = event.target.closest(".feature-card");
    if (!card) return;

    const feature = card.dataset.feature;

    if (feature === "plan") {
      resetTripForm();
      dashboard.hidden = true;
      document.getElementById("features").hidden = false;
      document.getElementById("my-trips").hidden = false;
      document.getElementById("create-trip").hidden = false;
      document.getElementById("about").hidden = false;
      document.getElementById("create-trip").scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
      return;
    }

    if (trips.length === 0) {
      alert("Please create a trip first. You will be taken to the trip form.");
      document.getElementById("create-trip").scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
      return;
    }

    // Open the most recently saved trip for itinerary/activity shortcuts.
    const latestTrip = trips[trips.length - 1];
    showDashboard(latestTrip.id);

    if (feature === "itinerary") {
      setTimeout(function () {
        const itinerary = dashboardContent.querySelector(".itinerary-heading");
        if (itinerary) itinerary.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    }

    if (feature === "activities") {
      setTimeout(function () {
        const firstDay = dashboardContent.querySelector(".day-card");
        if (firstDay) firstDay.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    }

    if (feature === "places" || feature === "packing") {
      setTimeout(function () {
        const target = document.getElementById(feature === "places" ? "placesSection" : "packingSection");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    }

    if (feature === "budget") {
      setTimeout(function () {
        const expenseSection = dashboardContent.querySelector(".expense-section");
        if (expenseSection) expenseSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    }
  });


  const tripSearchInput = document.getElementById("tripSearch");
  const tripSortInput = document.getElementById("tripSort");
  if (tripSearchInput) tripSearchInput.addEventListener("input", displayTrips);
  if (tripSortInput) tripSortInput.addEventListener("change", displayTrips);

  // Save places to visit.
  dashboardContent.addEventListener("submit", function (event) {
    const form = event.target.closest(".places-form");
    if (!form) return;
    event.preventDefault();
    const trip = trips.find(item => item.id === dashboard.dataset.tripId);
    if (!trip) return;
    if (!Array.isArray(trip.places)) trip.places = [];
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const date = String(data.get("date") || "");
    const location = String(data.get("location") || "").trim();
    const cost = Number(data.get("cost") || 0);
    const notes = String(data.get("notes") || "").trim();
    const placeId = String(data.get("placeId") || "");
    if (!name || !Number.isFinite(cost) || cost < 0) {
      alert("Enter a place name and a valid estimated cost.");
      return;
    }
    if (date && (date < trip.start || date > trip.end)) {
      alert("The visit date must be within your trip dates.");
      return;
    }
    const oldPlaces = trip.places.slice();
    if (placeId) {
      const index = trip.places.findIndex(item => item.id === placeId);
      if (index < 0) return;
      trip.places[index] = { ...trip.places[index], name, date, location, cost, notes };
    } else {
      trip.places.push({ id: createId("place"), name, date, location, cost, notes });
    }
    if (!saveTrips(trips)) { trip.places = oldPlaces; return; }
    displayDashboard(trip);
    document.getElementById("placesSection").scrollIntoView({behavior:"smooth",block:"start"});
  });

  // Edit/delete places and tick/delete packing items.
  dashboardContent.addEventListener("click", function (event) {
    const placeButton = event.target.closest("[data-place-action]");
    if (placeButton) {
      const trip = trips.find(item => item.id === dashboard.dataset.tripId);
      if (!trip || !Array.isArray(trip.places)) return;
      const place = trip.places.find(item => item.id === placeButton.dataset.placeId);
      if (!place) return;
      if (placeButton.dataset.placeAction === "edit") {
        const form = dashboardContent.querySelector(".places-form");
        form.elements.placeId.value = place.id;
        form.elements.name.value = place.name || "";
        form.elements.date.value = place.date || "";
        form.elements.location.value = place.location || "";
        form.elements.cost.value = place.cost || 0;
        form.elements.notes.value = place.notes || "";
        form.querySelector('button[type="submit"]').textContent = "Save Place";
        form.querySelector("[data-cancel-place]").hidden = false;
        form.scrollIntoView({behavior:"smooth",block:"center"});
      } else if (placeButton.dataset.placeAction === "delete") {
        if (!confirm("Delete this place?")) return;
        const old = trip.places.slice();
        trip.places = trip.places.filter(item => item.id !== place.id);
        if (!saveTrips(trips)) { trip.places = old; return; }
        displayDashboard(trip);
      }
      return;
    }

    const cancelPlace = event.target.closest("[data-cancel-place]");
    if (cancelPlace) {
      const form = cancelPlace.closest(".places-form");
      form.reset(); form.elements.placeId.value = "";
      form.querySelector('button[type="submit"]').textContent = "Add Place";
      cancelPlace.hidden = true;
      return;
    }

    const packingButton = event.target.closest("[data-packing-action]");
    if (packingButton) {
      const trip = trips.find(item => item.id === dashboard.dataset.tripId);
      if (!trip || !Array.isArray(trip.packing)) return;
      const item = trip.packing.find(entry => entry.id === packingButton.dataset.packingId);
      if (!item) return;
      const old = trip.packing.map(entry => ({...entry}));
      if (packingButton.dataset.packingAction === "toggle") {
        item.packed = packingButton.checked;
      } else if (packingButton.dataset.packingAction === "delete") {
        trip.packing = trip.packing.filter(entry => entry.id !== item.id);
      }
      if (!saveTrips(trips)) { trip.packing = old; return; }
      displayDashboard(trip);
      document.getElementById("packingSection").scrollIntoView({behavior:"smooth",block:"start"});
    }
  });

  dashboardContent.addEventListener("submit", function (event) {
    const form = event.target.closest(".packing-form");
    if (!form) return;
    event.preventDefault();
    const trip = trips.find(item => item.id === dashboard.dataset.tripId);
    if (!trip) return;
    if (!Array.isArray(trip.packing)) trip.packing = [];
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const category = String(data.get("category") || "Other");
    if (!name) return;
    trip.packing.push({id:createId("packing"), name, category, packed:false});
    if (!saveTrips(trips)) { trip.packing.pop(); return; }
    displayDashboard(trip);
    document.getElementById("packingSection").scrollIntoView({behavior:"smooth",block:"start"});
  });

  dashboardContent.addEventListener("click", function (event) {
    if (event.target.id === "downloadTripButton") {
      const trip = trips.find(item => item.id === dashboard.dataset.tripId);
      if (!trip) return;
      const blob = new Blob([JSON.stringify(trip, null, 2)], {type:"application/json"});
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = (trip.name || "travelmate-trip").toLowerCase().replace(/[^a-z0-9]+/g,"-") + ".json";
      document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
    }
    if (event.target.id === "printTripButton") window.print();
  });

  displayTrips();

  console.log("TravelMate complete project is ready.");

});
