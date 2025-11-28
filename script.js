const cityInput = document.querySelector(".input-search");
const searchBtn = document.querySelector(".search-button");
const notFoundSection = document.querySelector(".not-found");
const searchCitySection = document.querySelector(".search-city");
const weatherInfoSection = document.querySelector(".weather-info");

const tempTxt = document.querySelector(".temp-txt");
const countryTxt = document.querySelector(".country-txt ");
const conditionTxt = document.querySelector(".condition-txt");
const humidityValueTxt = document.querySelector(".humidity-value");
const windValueTxt = document.querySelector(".wind-value");
const weatherSummaryImg = document.querySelector(".weather-summary-img");
const currentDateTxt = document.querySelector(".current-date-txt");

const forecastItemsContainer = document.querySelector(
  ".forecast-items-container"
);

const apiKey = "0e802b96b88c7a24f98f3d0fa43a438e"; //api call for weather info
// when search btn clicked function updateweatherinfo start
searchBtn.addEventListener("click", () => {
  if (cityInput.value.trim() != "") {
    //if the input isnt empty start
    updateWeatherInfo(cityInput.value);
    cityInput.value = ""; //change the value of the input to empty after starting the code
    cityInput.blur(); // removes the focus from the input
  }
});
// initializing code whenever a key is pressed
cityInput.addEventListener("keydown", (event) => {
  if (event.key == "Enter" && cityInput.value.trim() != "") {
    //if enter key is presed start
    updateWeatherInfo(cityInput.value);
    cityInput.value = "";
    cityInput.blur();
  }
});
async function getFetchData(endPoint, city) {
  // async can use await it waits for api data
  const apiUrl = `https://api.openweathermap.org/data/2.5/${endPoint}?q=${city}&appid=${apiKey}&units=metric`;
  // api call link
  const response = await fetch(apiUrl);
  // wait the response data before returnig data as json
  return response.json();
}

function getWeatherIcon(id) {
  //changing the svg according to the weather json data
  if (id <= 232) return "thunderstorm.svg";
  if (id <= 321) return "drizzle.svg";
  if (id <= 531) return "rain.svg";
  if (id <= 622) return "snow.svg";
  if (id <= 781) return "atmosphere.svg";
  if (id <= 800) return "clear.svg";
  else return "clouds.svg";
}
function getCurrentDate() {
  const currentDate = new Date();
  const options = {
    // formatting date
    weekday: "short", // as mon thu
    day: "2-digit", // as 05 11 01
    month: "short", // as jun jul
  };
  return currentDate.toLocaleDateString("en-GB", options);
}

async function updateWeatherInfo(city) {
  const weatherData = await getFetchData("weather", city);
  if (weatherData.cod != 200) {
    // checks if the city availble according to data json
    showDisplaySection(notFoundSection);
    return;
  }
  // console.log(weatherData);
  // showDisplaySection(weatherInfoSection);
  const {
    // data call from json format
    name: country,
    main: { temp, humidity },
    weather: [{ id, main }],
    wind: { speed },
  } = weatherData;

  countryTxt.textContent = country;
  tempTxt.textContent = Math.round(temp) + " °C"; // math.round removes virgul numbers
  conditionTxt.textContent = main; // weather condition rain clouds
  humidityValueTxt.textContent = humidity + "%";
  windValueTxt.textContent = speed + "M/s";

  currentDateTxt.textContent = getCurrentDate();
  weatherSummaryImg.src = `assets/assets/weather/${getWeatherIcon(id)}`;

  await updateForecastsInfo(city); // 5day weather function call
  showDisplaySection(weatherInfoSection);
}

async function updateForecastsInfo(city) {
  const forecastData = await getFetchData("forecast", city);
  // calling the weather condition data for 5 days
  const timeTaken = "12:00:00"; // the time i want to show the weather condition
  const todayDate = new Date().toISOString().split("T")[0]; // change the date format and split date and time choosing date
  forecastItemsContainer.innerHTML = ""; // removes forecast items

  forecastData.list.forEach((forecastWeather) => {
    //for each forecast item
    if (
      forecastWeather.dt_txt.includes(timeTaken) && // show only weather condition on timetaken
      !forecastWeather.dt_txt.includes(todayDate) // dont show todaydate
    )
      updateForecastItems(forecastWeather);
  });
}

function updateForecastItems(weatherData) {
  const {
    dt_txt: date,
    weather: [{ id }],
    main: { temp },
  } = weatherData;
  const dateTaken = new Date(date);
  const dateOption = {
    day: "2-digit", // example 01 05 22
    month: "short", // example jun jul
  };
  const dateResult = dateTaken.toLocaleDateString("en-US", dateOption);
  const forecastItem = `
   <div class="forecast-items">
            <h5 class="forecast-item-date reg-txt">${dateResult}</h5>
            <img
              src="assets/assets/weather/${getWeatherIcon(id)}"
              alt="alt"
              class="forecast-item-img"
            />
            <h5 class="forecast-item-temp">${Math.round(temp)}°C</h5>
          </div>`;
  // one forecast item
  forecastItemsContainer.insertAdjacentHTML("beforeend", forecastItem); // adds html beforeend to forecastitem without changing it
}

function showDisplaySection(section) {
  [weatherInfoSection, searchCitySection, notFoundSection].forEach(
    (section) => (section.style.display = "none") //hide all section
  );
  section.style.display = "flex"; // display the section
}
