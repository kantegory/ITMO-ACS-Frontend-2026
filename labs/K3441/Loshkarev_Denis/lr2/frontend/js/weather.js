async function loadWeather() {
    const widget = document.getElementById('weatherWidget');
    if (!widget) return;

    try {
        const res = await fetch(
            'https://api.open-meteo.com/v1/forecast?latitude=59.93&longitude=30.32&current_weather=true'
        );
        const data = await res.json();
        const temp = data.current_weather.temperature;
        widget.innerHTML = `<i class="bi bi-cloud-sun"></i> СПб: ${temp}°C`;
    } catch (e) {
        widget.textContent = 'СПб: --';
        console.error('Не удалось загрузить погоду', e);
    }
}

document.addEventListener('DOMContentLoaded', loadWeather);