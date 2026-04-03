
const apiKey = 'f611ba93e255d0714a0dffe1e75b3513';

const searchBtn = document.getElementById('search-btn');
const geoBtn = document.getElementById('geo-btn');
const cityInput = document.getElementById('city-input');
const weatherContent = document.getElementById('weather-content');
const loader = document.getElementById('loader');
const errorMsg = document.getElementById('error-msg');

// Helper to show/hide sections
function showLoading() {
    loader.style.display = 'block';
    weatherContent.style.opacity = '0';
    errorMsg.style.display = 'none';
}

function hideLoading() {
    loader.style.display = 'none';
    weatherContent.style.opacity = '1';
}

// Fetch Logic
async function getWeather(url) {
    showLoading();
    try {
        const response = await fetch(url);
        const data = await response.json();
        console.log(data);
        if (data.cod !== 200) {
            throw new Error(data.message);
        }
        
        updateUI(data);
        getForecast(data.coord.lat, data.coord.lon);
    } catch (err) {
        console.error(err);
        hideLoading();
        weatherContent.style.display = 'none';
        errorMsg.style.display = 'block';
    }
}

function updateUI(data) {
    hideLoading();
    weatherContent.style.display = 'block';
    errorMsg.style.display = 'none';

    document.getElementById('city-name').innerText = data.name;
    document.getElementById('temp').innerText = `${Math.round(data.main.temp)}°C`;
    document.getElementById('description').innerText = data.weather[0].description;
    document.getElementById('humidity').innerText = `${data.main.humidity}%`;
    document.getElementById('wind').innerText = `${data.wind.speed} km/h`;
    document.getElementById('weather-icon').src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;
    
    // Dynamic Background using a more reliable high-res image source
    const condition = data.weather[0].main;
    document.body.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url('https://images.unsplash.com/photo-1504150559433-c4aee2d5f921?auto=format&fit=crop&w=1600&q=80&keywords=${condition}')`;
}

async function getForecast(lat, lon) {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`);
    const data = await res.json();
    const forecastList = document.getElementById('forecast-list');
    forecastList.innerHTML = '';
    
    const dailyData = data.list.filter(item => item.dt_txt.includes("12:00:00"));
    dailyData.forEach(day => {
        const date = new Date(day.dt * 1000);
        forecastList.innerHTML += `
            <div class="forecast-item">
                <p>${date.toLocaleDateString('en-US', { weekday: 'short' })}</p>
                <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png">
                <span>${Math.round(day.main.temp)}°</span>
            </div>`;
    });
}

// Events
searchBtn.addEventListener('click', () => {
    getWeather(`https://api.openweathermap.org/data/2.5/weather?q=${cityInput.value}&units=metric&appid=${apiKey}`);
});

geoBtn.addEventListener('click', () => {
    navigator.geolocation.getCurrentPosition(pos => {
        getWeather(`https://api.openweathermap.org/data/2.5/weather?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&units=metric&appid=${apiKey}`);
    });
});

// Load default city on start
window.onload = () => getWeather(`https://api.openweathermap.org/data/2.5/weather?q=New York&units=metric&appid=${apiKey}`);