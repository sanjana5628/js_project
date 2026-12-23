
const DEFAULT_TRIP_IMAGE =
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900";

function formatDate(dateString) {
  if (!dateString) return "Date not selected";

  const date = new Date(dateString + "T00:00:00");

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function formatMoney(amount, currency) {
  const number = Number(amount) || 0;

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 2
    }).format(number);
  } catch (error) {
    return number.toFixed(2) + " " + (currency || "INR");
  }
}

function createSafeImage(imageUrl, altText, className) {
  const image = document.createElement("img");

  image.src = imageUrl || DEFAULT_TRIP_IMAGE;
  image.alt = altText || "Trip destination";
  image.className = className;

  image.addEventListener("error", function () {
    image.src = DEFAULT_TRIP_IMAGE;
  });

  return image;
}

function displayTrips() {
  const tripList = document.getElementById("tripList");
  let trips = getTrips();
  const search = (document.getElementById("tripSearch")?.value || "").trim().toLowerCase();
  const sort = document.getElementById("tripSort")?.value || "newest";

  trips = trips.filter(function (trip) {
    return (trip.name || "").toLowerCase().includes(search) ||
      (trip.destination || "").toLowerCase().includes(search);
  });

  if (sort === "name") trips.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  if (sort === "start") trips.sort((a, b) => (a.start || "").localeCompare(b.start || ""));
  if (sort === "budget") trips.sort((a, b) => Number(b.budget || 0) - Number(a.budget || 0));
  if (sort === "newest") trips.reverse();

  const count = document.getElementById("tripResultCount");
  if (count) count.textContent = trips.length + (trips.length === 1 ? " trip found" : " trips found");

  tripList.replaceChildren();

  if (trips.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent =
      "You haven't created any trips yet. Create your first trip above!";
    tripList.appendChild(empty);
    return;
  }

  trips.forEach(function (trip) {
    const card = document.createElement("article");
    card.className = "trip-card";

    const image = createSafeImage(
      trip.cover,
      trip.destination,
      "trip-card-image"
    );

    const content = document.createElement("div");
    content.className = "trip-card-content";

    const title = document.createElement("h3");
    title.textContent = trip.name;

    const destination = document.createElement("p");
    destination.textContent = "📍 " + trip.destination;

    const dates = document.createElement("p");
    dates.textContent =
      "📅 " + formatDate(trip.start) + " – " + formatDate(trip.end);

    const duration = document.createElement("p");
    duration.textContent =
      "🗓️ " + trip.duration + (trip.duration === 1 ? " day" : " days");

    const budget = document.createElement("p");
    budget.textContent =
      "💰 " + formatMoney(trip.budget, trip.currency);

    const actions = document.createElement("div");
    actions.className = "trip-card-actions";

    const openButton = document.createElement("button");
    openButton.type = "button";
    openButton.className = "primary-button";
    openButton.textContent = "Open Dashboard";
    openButton.dataset.action = "open";
    openButton.dataset.tripId = trip.id;

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "edit-button";
    editButton.textContent = "Edit Trip";
    editButton.dataset.action = "edit";
    editButton.dataset.tripId = trip.id;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Delete Trip";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.tripId = trip.id;

    actions.append(openButton, editButton, deleteButton);
    content.append(title, destination, dates, duration, budget, actions);
    card.append(image, content);
    tripList.appendChild(card);
  });
}

function createStat(labelText, valueText) {
  const card = document.createElement("div");
  card.className = "stat-card";

  const label = document.createElement("span");
  label.textContent = labelText;

  const value = document.createElement("strong");
  value.textContent = valueText;

  card.append(label, value);
  return card;
}

function displayDashboard(trip) {
  const dashboardContent = document.getElementById("dashboardContent");
  dashboardContent.replaceChildren();

  const hero = document.createElement("section");
  hero.className = "dashboard-hero";

  const cover = createSafeImage(
    trip.cover,
    trip.destination,
    "dashboard-cover"
  );

  const details = document.createElement("div");
  details.className = "dashboard-details";

  const title = document.createElement("h2");
  title.textContent = trip.name;

  const destination = document.createElement("p");
  destination.textContent = "📍 Destination: " + trip.destination;

  const dates = document.createElement("p");
  dates.textContent =
    "📅 " + formatDate(trip.start) + " – " + formatDate(trip.end);

  const travellers = document.createElement("p");
  const travellerNames = Array.isArray(trip.travellers)
    ? trip.travellers.map(function (person) {
        return person.name;
      }).join(", ")
    : "";

  travellers.textContent =
    "👥 Travellers: " + (travellerNames || "Not added");

  const stats = document.createElement("div");
  stats.className = "dashboard-stats";

  stats.append(
    createStat(
      "Trip Duration",
      trip.duration + (trip.duration === 1 ? " day" : " days")
    ),
    createStat(
      "Total Budget",
      formatMoney(trip.budget, trip.currency)
    ),
    createStat(
      "Travellers",
      String(Array.isArray(trip.travellers) ? trip.travellers.length : 0)
    )
  );

  details.append(title, destination, dates, travellers, stats);
  hero.append(cover, details);

  const itineraryHeading = document.createElement("div");
  itineraryHeading.className = "itinerary-heading";

  const heading = document.createElement("h3");
  heading.textContent = "Your Day-wise Itinerary";

  const description = document.createElement("p");
  description.textContent =
    "Add activities to each day of your trip. You can edit or delete them whenever you need.";

  itineraryHeading.append(heading, description);

  const dayGrid = document.createElement("div");
  dayGrid.className = "day-grid";

  const days = Array.isArray(trip.days) ? trip.days : [];

  days.forEach(function (day, index) {
    if (!Array.isArray(day.activities)) {
      day.activities = [];
    }

    const card = document.createElement("article");
    card.className = "day-card";
    card.dataset.dayId = day.id;

    const dayTitle = document.createElement("h4");
    dayTitle.textContent = "Day " + (index + 1);

    const dayDate = document.createElement("p");
    dayDate.className = "day-date";
    dayDate.textContent = formatDate(day.date);

    const activityList = document.createElement("div");
    activityList.className = "activity-list";

    if (day.activities.length === 0) {
      const empty = document.createElement("p");
      empty.className = "no-activities";
      empty.textContent = "No activities added yet. Add your first activity below.";
      activityList.appendChild(empty);
    } else {
      day.activities.forEach(function (activity) {
        const item = document.createElement("div");
        item.className = "activity-item";

        const activityTitle = document.createElement("h5");
        activityTitle.textContent = activity.title;

        const time = document.createElement("p");
        time.textContent = "🕒 " + (activity.time || "Time not specified");

        const location = document.createElement("p");
        location.textContent = "📍 " + (activity.location || "Location not specified");

        const cost = document.createElement("p");
        cost.textContent =
          "💰 " + formatMoney(activity.cost, trip.currency);

        item.append(activityTitle, time, location, cost);

        if (activity.notes) {
          const notes = document.createElement("p");
          notes.textContent = "📝 " + activity.notes;
          item.appendChild(notes);
        }

        const actions = document.createElement("div");
        actions.className = "activity-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "activity-edit";
        editButton.textContent = "Edit";
        editButton.dataset.activityAction = "edit";
        editButton.dataset.dayId = day.id;
        editButton.dataset.activityId = activity.id;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "activity-delete";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.activityAction = "delete";
        deleteButton.dataset.dayId = day.id;
        deleteButton.dataset.activityId = activity.id;

        actions.append(editButton, deleteButton);
        item.appendChild(actions);
        activityList.appendChild(item);
      });
    }

    const form = document.createElement("form");
    form.className = "activity-form";
    form.dataset.dayId = day.id;

    const formHeading = document.createElement("h5");
    formHeading.className = "activity-form-heading";
    formHeading.textContent = "Add an Activity";

    const grid = document.createElement("div");
    grid.className = "activity-form-grid";

    grid.append(
      createActivityField("Activity Name", "title", "text", "Example: Beach visit", true),
      createActivityField("Time", "time", "time", "", false),
      createActivityField("Place / Location", "location", "text", "Example: Baga Beach", false),
      createActivityField("Estimated Cost", "cost", "number", "Example: 500", false)
    );

    const notesGroup = document.createElement("div");
    notesGroup.className = "form-group activity-notes";

    const notesLabel = document.createElement("label");
    notesLabel.textContent = "Notes";

    const notesInput = document.createElement("textarea");
    notesInput.name = "notes";
    notesInput.rows = 2;
    notesInput.placeholder = "Any additional details (optional)";

    notesGroup.append(notesLabel, notesInput);
    grid.appendChild(notesGroup);

    const hiddenId = document.createElement("input");
    hiddenId.type = "hidden";
    hiddenId.name = "activityId";

    const formActions = document.createElement("div");
    formActions.className = "activity-form-actions";

    const saveButton = document.createElement("button");
    saveButton.type = "submit";
    saveButton.className = "primary-button";
    saveButton.textContent = "Add Activity";

    const cancelButton = document.createElement("button");
    cancelButton.type = "button";
    cancelButton.className = "secondary-button";
    cancelButton.textContent = "Cancel Edit";
    cancelButton.hidden = true;
    cancelButton.dataset.activityCancel = "true";

    formActions.append(saveButton, cancelButton);
    form.append(formHeading, grid, hiddenId, formActions);

    card.append(dayTitle, dayDate, activityList, form);
    dayGrid.appendChild(card);
  });

  const expenseSection = createExpenseSection(trip);
  const expenseChart = createExpenseChart(trip);
  const placesSection = createPlacesSection(trip);
  const packingSection = createPackingSection(trip);
  const exportSection = createExportSection();
  dashboardContent.append(
    hero, itineraryHeading, dayGrid, placesSection, packingSection,
    expenseSection, expenseChart, exportSection
  );
}


function createPlacesSection(trip) {
  if (!Array.isArray(trip.places)) trip.places = [];
  const section = document.createElement("section");
  section.className = "planner-panel places-section";
  section.id = "placesSection";
  section.innerHTML = `
    <h3>Places to Visit</h3>
    <p class="panel-intro">Keep a list of attractions, restaurants and locations you want to explore.</p>
    <form class="places-form feature-data-form">
      <input type="hidden" name="placeId">
      <div class="feature-form-grid">
        <label>Place name<input name="name" required maxlength="100" placeholder="Example: Baga Beach"></label>
        <label>Visit date<input name="date" type="date" min="${trip.start}" max="${trip.end}"></label>
        <label>Location / address<input name="location" placeholder="Example: North Goa"></label>
        <label>Estimated cost<input name="cost" type="number" min="0" step="0.01" placeholder="0"></label>
      </div>
      <label class="full-label">Notes<textarea name="notes" rows="2" placeholder="Opening hours, booking details, etc."></textarea></label>
      <div class="inline-actions"><button class="primary-button" type="submit">Add Place</button><button class="secondary-button" type="button" data-cancel-place hidden>Cancel Edit</button></div>
    </form>
    <div class="places-list"></div>`;
  const list = section.querySelector(".places-list");
  if (!trip.places.length) {
    list.innerHTML = '<p class="empty-inline">No places added yet. Add a place you want to visit.</p>';
  } else {
    trip.places.forEach(place => {
      const item = document.createElement("article");
      item.className = "planner-list-item";
      const info = document.createElement("div");
      const title = document.createElement("h4");
      title.textContent = place.name;
      const detail = document.createElement("p");
      detail.textContent = [place.location, place.date ? formatDate(place.date) : "", place.cost ? formatMoney(place.cost, trip.currency) : "", place.notes].filter(Boolean).join(" • ");
      info.append(title, detail);
      const actions = document.createElement("div");
      actions.className = "activity-actions";
      const edit = document.createElement("button");
      edit.type = "button"; edit.className = "activity-edit"; edit.textContent = "Edit";
      edit.dataset.placeAction = "edit"; edit.dataset.placeId = place.id;
      const del = document.createElement("button");
      del.type = "button"; del.className = "activity-delete"; del.textContent = "Delete";
      del.dataset.placeAction = "delete"; del.dataset.placeId = place.id;
      actions.append(edit, del); item.append(info, actions); list.append(item);
    });
  }
  return section;
}

function createPackingSection(trip) {
  if (!Array.isArray(trip.packing)) trip.packing = [];
  const section = document.createElement("section");
  section.className = "planner-panel packing-section";
  section.id = "packingSection";
  section.innerHTML = `
    <h3>Packing Checklist</h3>
    <p class="panel-intro">Add what you need to pack and tick each item when it is ready.</p>
    <form class="packing-form feature-data-form">
      <div class="feature-form-grid">
        <label>Item name<input name="name" required maxlength="100" placeholder="Example: Phone charger"></label>
        <label>Category<select name="category"><option>Essentials</option><option>Clothing</option><option>Toiletries</option><option>Electronics</option><option>Documents</option><option>Other</option></select></label>
      </div>
      <div class="inline-actions"><button class="primary-button" type="submit">Add Item</button></div>
    </form>
    <div class="packing-progress"></div>
    <div class="packing-list"></div>`;
  const done = trip.packing.filter(item => item.packed).length;
  section.querySelector(".packing-progress").textContent = done + " of " + trip.packing.length + " items packed";
  const list = section.querySelector(".packing-list");
  if (!trip.packing.length) {
    list.innerHTML = '<p class="empty-inline">Your packing list is empty. Add your first item.</p>';
  } else {
    trip.packing.forEach(itemData => {
      const row = document.createElement("div");
      row.className = "packing-item" + (itemData.packed ? " is-packed" : "");
      const label = document.createElement("label");
      const check = document.createElement("input");
      check.type = "checkbox"; check.checked = Boolean(itemData.packed);
      check.dataset.packingAction = "toggle"; check.dataset.packingId = itemData.id;
      const text = document.createElement("span");
      text.textContent = itemData.name + " · " + (itemData.category || "Other");
      label.append(check, text);
      const del = document.createElement("button");
      del.type = "button"; del.className = "activity-delete"; del.textContent = "Delete";
      del.dataset.packingAction = "delete"; del.dataset.packingId = itemData.id;
      row.append(label, del); list.append(row);
    });
  }
  return section;
}

function createExpenseChart(trip) {
  const section = document.createElement("section");
  section.className = "planner-panel chart-section";
  section.id = "expenseChartSection";
  const heading = document.createElement("h3");
  heading.textContent = "Expense Visualization";
  const intro = document.createElement("p");
  intro.className = "panel-intro";
  intro.textContent = "See how your recorded expenses are distributed by category.";
  const expenses = Array.isArray(trip.expenses) ? trip.expenses : [];
  const totals = {};
  expenses.forEach(item => {
    const category = item.category || "Other";
    totals[category] = (totals[category] || 0) + Number(item.amount || 0);
  });
  const chart = document.createElement("div");
  chart.className = "category-chart";
  const max = Math.max(1, ...Object.values(totals));
  if (!Object.keys(totals).length) {
    const empty = document.createElement("p");
    empty.className = "empty-inline";
    empty.textContent = "Add expenses to see your spending chart.";
    chart.append(empty);
  } else {
    Object.entries(totals).sort((a,b) => b[1]-a[1]).forEach(([category, amount]) => {
      const row = document.createElement("div");
      row.className = "chart-row";
      const label = document.createElement("div");
      label.className = "chart-label";
      const name = document.createElement("strong"); name.textContent = category;
      const value = document.createElement("span"); value.textContent = formatMoney(amount, trip.currency);
      label.append(name, value);
      const track = document.createElement("div"); track.className = "chart-track";
      const bar = document.createElement("div"); bar.className = "chart-bar";
      bar.style.width = (amount / max * 100) + "%";
      track.append(bar); row.append(label, track); chart.append(row);
    });
  }
  section.append(heading, intro, chart);
  return section;
}

function createExportSection() {
  const section = document.createElement("section");
  section.className = "planner-panel export-section";
  section.id = "exportSection";
  section.innerHTML = `
    <h3>Export Trip Details</h3>
    <p class="panel-intro">Download a JSON copy of this trip or print a clean trip summary.</p>
    <div class="inline-actions">
      <button type="button" class="primary-button" id="downloadTripButton">Download Trip JSON</button>
      <button type="button" class="secondary-button" id="printTripButton">Print Trip Summary</button>
    </div>`;
  return section;
}

function createActivityField(labelText, name, type, placeholder, required) {
  const group = document.createElement("div");
  group.className = "form-group";

  const label = document.createElement("label");
  label.textContent = labelText;

  const input = document.createElement("input");
  input.type = type;
  input.name = name;
  input.placeholder = placeholder;

  if (type === "number") {
    input.min = "0";
    input.step = "0.01";
  }

  if (required) {
    input.required = true;
  }

  group.append(label, input);
  return group;
}


function createExpenseSection(trip) {
  if (!Array.isArray(trip.expenses)) trip.expenses = [];

  const section = document.createElement("section");
  section.className = "expense-section";
  section.id = "expenseSection";

  const heading = document.createElement("h3");
  heading.textContent = "Manage Trip Expenses";

  const intro = document.createElement("p");
  intro.className = "expense-intro";
  intro.textContent = "Record what you spend during your trip and keep track of your remaining budget.";

  const spent = trip.expenses.reduce(function (total, expense) {
    return total + (Number(expense.amount) || 0);
  }, 0);
  const budget = Number(trip.budget) || 0;
  const remaining = budget - spent;

  const summary = document.createElement("div");
  summary.className = "expense-summary";
  summary.append(
    createStat("Planned Budget", formatMoney(budget, trip.currency)),
    createStat("Total Spent", formatMoney(spent, trip.currency)),
    createStat("Remaining", formatMoney(remaining, trip.currency)),
    createStat("Number of Expenses", String(trip.expenses.length))
  );

  const form = document.createElement("form");
  form.className = "expense-form";
  form.id = "expenseForm";

  const formHeading = document.createElement("h4");
  formHeading.className = "expense-form-heading";
  formHeading.textContent = "Add an Expense";

  const grid = document.createElement("div");
  grid.className = "expense-form-grid";

  grid.append(
    createExpenseField("Expense Name", "title", "text", "Example: Hotel booking", true),
    createExpenseField("Amount", "amount", "number", "Example: 1500", true),
    createExpenseField("Date", "date", "date", "", true)
  );

  const categoryGroup = document.createElement("div");
  categoryGroup.className = "form-group";
  const categoryLabel = document.createElement("label");
  categoryLabel.textContent = "Category";
  const category = document.createElement("select");
  category.name = "category";
  ["Food", "Transport", "Hotel", "Shopping", "Activities", "Other"].forEach(function (value) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    category.appendChild(option);
  });
  categoryGroup.append(categoryLabel, category);
  grid.appendChild(categoryGroup);

  const notesGroup = document.createElement("div");
  notesGroup.className = "form-group expense-notes";
  const notesLabel = document.createElement("label");
  notesLabel.textContent = "Notes (optional)";
  const notes = document.createElement("textarea");
  notes.name = "notes";
  notes.rows = 2;
  notes.placeholder = "Add details about this expense";
  notesGroup.append(notesLabel, notes);
  grid.appendChild(notesGroup);

  const hiddenId = document.createElement("input");
  hiddenId.type = "hidden";
  hiddenId.name = "expenseId";

  const actions = document.createElement("div");
  actions.className = "expense-form-actions";
  const saveButton = document.createElement("button");
  saveButton.type = "submit";
  saveButton.className = "primary-button";
  saveButton.textContent = "Add Expense";
  const cancelButton = document.createElement("button");
  cancelButton.type = "button";
  cancelButton.className = "secondary-button";
  cancelButton.textContent = "Cancel Edit";
  cancelButton.hidden = true;
  cancelButton.dataset.expenseCancel = "true";
  actions.append(saveButton, cancelButton);
  form.append(formHeading, grid, hiddenId, actions);

  const listHeading = document.createElement("h4");
  listHeading.className = "expense-list-heading";
  listHeading.textContent = "Expense History";

  const list = document.createElement("div");
  list.className = "expense-list";

  if (trip.expenses.length === 0) {
    const empty = document.createElement("p");
    empty.className = "no-expenses";
    empty.textContent = "No expenses added yet. Add your first expense above.";
    list.appendChild(empty);
  } else {
    trip.expenses.forEach(function (expense) {
      const item = document.createElement("article");
      item.className = "expense-item";
      const info = document.createElement("div");
      const name = document.createElement("h5");
      name.textContent = expense.title;
      const details = document.createElement("p");
      details.textContent = expense.category + " • " + formatDate(expense.date) + (expense.notes ? " • " + expense.notes : "");
      info.append(name, details);
      const amount = document.createElement("strong");
      amount.className = "expense-amount";
      amount.textContent = formatMoney(expense.amount, trip.currency);
      const buttons = document.createElement("div");
      buttons.className = "expense-actions";
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "activity-edit";
      edit.textContent = "Edit";
      edit.dataset.expenseAction = "edit";
      edit.dataset.expenseId = expense.id;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "activity-delete";
      remove.textContent = "Delete";
      remove.dataset.expenseAction = "delete";
      remove.dataset.expenseId = expense.id;
      buttons.append(edit, remove);
      item.append(info, amount, buttons);
      list.appendChild(item);
    });
  }

  section.append(heading, intro, summary, form, listHeading, list);
  return section;
}

function createExpenseField(labelText, name, type, placeholder, required) {
  const group = document.createElement("div");
  group.className = "form-group";
  const label = document.createElement("label");
  label.textContent = labelText;
  const input = document.createElement("input");
  input.type = type;
  input.name = name;
  input.placeholder = placeholder;
  if (type === "number") {
    input.min = "0.01";
    input.step = "0.01";
  }
  if (required) input.required = true;
  group.append(label, input);
  return group;
}
