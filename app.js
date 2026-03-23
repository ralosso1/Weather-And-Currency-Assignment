//cache date for 10 mins
const CACHE_EXPIRATION_MS = 600000;

//Weather api

async function fetchWeather() {
    const weatherCon = document.getElementById('weather-display');
    const city = "Calgary";
    const cacheKey = 'calgaryWeather';

    //Checking local data
    const cachedData = localStorage.getItem(cacheKey);
    if (cachedData) {
        const parsedData = JSON.parse(cachedData);
        const timeElapsed = Date.now() - parsedData.timestamp;

        //if data is still good no need for api call
        if (timeElapsed < CACHE_EXPIRATION_MS) {
            console.log("Using cached data");
            displayWeather(parsedData.data, parsedData.timestamp);
            return;
        }
    }

    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${config.WEATHER_API_KEY}`;
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("fetch failed");
        }

        const data = await response.json();
        const currentTime = Date.now();

        // storing new data in localStorage
        localStorage.setItem(cacheKey, JSON.stringify({
            data: data,
            timestamp: currentTime
        }));

        // this is to display
        displayWeather(data, currentTime);

    } catch (error) {
        weatherCon.innerHTML = `<p style="color:red;">Error: ${error.message}</p>`;
    }
}

function displayWeather(data, timestamp) {
    const weatherCon = document.getElementById('weather-display');
    const date = new Date(timestamp).toLocaleString();

    const temp = data.main.temp;
    const description = data.weather[0].description;

    weatherCon.innerHTML = `
        <p><strong>Temperature:</strong> ${temp}°C</p>
        <p><strong>Conditions:</strong> ${description}</p>
        <p><small>Last updated: ${date}</small></p>
    `;
}

//currency excahnge

async function fetchExchangeRate(baseCur, afterCur) {
    const cacheKey = `exchange_${baseCur}`;
    let rates = null;

    // checking local storage 
    const cachedData = localStorage.getItem(cacheKey);
    if (cachedData) {
        const parsedData = JSON.parse(cachedData);
        if (Date.now() - parsedData.timestamp < CACHE_EXPIRATION_MS) {
            console.log("cached currency rates.");
            rates = parsedData.data.conversion_rates;
        }
    }

    //for new rates 
    if (!rates) {
        try {
            const url = `https://v6.exchangerate-api.com/v6/${config.CURRENCY_API_KEY}/latest/${baseCur}`;
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error("Currency data fetch failed");
            }

            const data = await response.json();

            //This is to store rates in our base currency 
            localStorage.setItem(cacheKey, JSON.stringify({
                data: data,
                timestamp: Date.now()
            }));

            rates = data.conversion_rates;
        } catch (error) {
            document.getElementById('currency-display').innerHTML = `<p style="color:red;">Error: ${error.message}</p>`;
            return null;
        }
    }

    // get the specific after currency rate
    return rates[afterCur];
}

document.getElementById('convert-btn').addEventListener('click', async () => {
    const amount = document.getElementById('amount').value;
    const from = document.getElementById('from-currency').value;
    const to = document.getElementById('to-currency').value;
    const displayElement = document.getElementById('currency-display');

    //making sure the numbers inputed works
    if (!amount || amount <= 0) {
        displayElement.innerHTML = "<p>Enter a value greater than 0</p>";
        return;
    }
    
    //fetch function
    const rate = await fetchExchangeRate(from, to);

    //successfully got a rat and doing the math
    if (rate) {
        const converted = (amount * rate).toFixed(2);

        displayElement.innerHTML = `
            <h3>${amount} ${from} = ${converted} ${to}</h3>
            <p><small>Exchange Rate: 1 ${from} = ${rate.toFixed(4)} ${to}</small></p>
        `;
    }
});

//Initialize 
window.onload = fetchWeather;