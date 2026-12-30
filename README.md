# TravelMate – Travel Planner and Trip Budget

## Project overview
TravelMate is an individual, browser-based travel planning application. It helps users create trips, organize day-wise activities, save places to visit, manage packing lists, record expenses, visualize spending, search trips and export trip data.

## Technologies
- HTML5 – page structure and forms
- CSS3 – responsive layout and styling
- Vanilla JavaScript – application logic and interactions
- Browser Local Storage – persistent trip data
- JSON – local data structure and export format

## Run locally
1. Extract the project ZIP.
2. Open the `TTP` folder in Visual Studio Code.
3. Open `index.html` with the VS Code Live Server extension, or open it directly in a modern browser.
4. Create a trip to begin. The application stores information in the browser's Local Storage.

## Features
### Trip management
- Create, edit, open and delete trips.
- Store destination, dates, duration, travellers, currency, planned budget and optional cover image.
- Trip duration is calculated automatically.

### Day-wise itinerary and activities
- Creates one itinerary card for each trip day.
- Add, edit and delete activities with time, location, estimated cost and notes.

### Places to visit
- Save a place name, visit date, location, estimated cost and notes.
- Edit and delete saved places.
- Visit dates are validated against the trip dates.

### Packing checklist
- Add packing items and assign categories.
- Mark items as packed or not packed.
- Delete items and view packed-item progress.

### Budget and expenses
- Add, edit and delete expenses.
- Categorize expenses as Food, Transport, Hotel, Shopping, Activities or Other.
- View planned budget, total spent, remaining budget and number of expenses.
- View a category-wise spending bar chart.

### Search, sorting and export
- Search trips by trip name or destination.
- Sort trips by newest, name, start date or budget.
- Download a selected trip's data as JSON.
- Print the selected trip dashboard using the browser print dialog.

## Project structure
```text
TTP/
├── index.html
├── css/
│   ├── style.css
│   └── responsive.css
├── js/
│   ├── app.js
│   ├── storage.js
│   └── ui.js
├── data/
│   └── seed.json
├── assets/
│   └── image/
│       └── icons/
└── README.md
```

## Data and privacy
Trip information is stored in the browser's Local Storage on the device and browser where it was created. It is not automatically synchronized between devices or browsers. Clearing browser site data can remove locally stored trips. Export important trips as JSON for backup.

## Testing checklist
- [ ] Create a trip and verify the duration.
- [ ] Edit a trip and confirm the changes remain after refresh.
- [ ] Add, edit and delete an activity.
- [ ] Add, edit and delete a place to visit.
- [ ] Add packing items, mark them packed and delete an item.
- [ ] Add, edit and delete expenses.
- [ ] Check spending totals and category chart.
- [ ] Search and sort trips.
- [ ] Download trip JSON and open the downloaded file.
- [ ] Test the layout on desktop and mobile widths.
- [ ] Check the browser developer console for errors.

## Limitations and future scope
- Data is stored locally; there is no user login or cloud synchronization.
- Maps, live booking, weather, and online collaboration are not included.
- Future improvements could include map links, cloud accounts, shared itineraries, PDF export and richer charts.

## Project type
Individual Web Development Project

## Development tool
Visual Studio Code
