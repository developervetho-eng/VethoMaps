const map = new maplibregl.Map({
  container: 'map',
  style: 'https://tiles.openfreemap.org/styles/liberty',
  center: [71.5249, 34.0151],
  zoom: 12
});

map.addControl(
  new maplibregl.NavigationControl({ showCompass: true }),
  'top-right'
);

const message = document.getElementById('message');

function showMessage(text) {
  message.textContent = text;
  message.style.display = 'block';
}

document.getElementById('zoomIn').onclick = () => map.zoomIn();
document.getElementById('zoomOut').onclick = () => map.zoomOut();

document.getElementById('locateButton').onclick = () => {
  if (!navigator.geolocation) {
    showMessage('Location is not available on this device.');
    return;
  }

  showMessage('Finding your location...');

  navigator.geolocation.getCurrentPosition(
    position => {
      const center = [
        position.coords.longitude,
        position.coords.latitude
      ];

      map.flyTo({ center, zoom: 16 });

      new maplibregl.Marker({ color: '#102b50' })
        .setLngLat(center)
        .addTo(map);

      showMessage('Your location found.');
    },
    () => showMessage('Could not access location. Check app permissions.')
  );
};

async function searchPlace() {
  const query = document.getElementById('searchInput').value.trim();

  if (!query) {
    showMessage('Enter a place to search.');
    return;
  }

  showMessage('Searching...');

  try {
    const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q='
      + encodeURIComponent(query);

    const response = await fetch(url, {
      headers: { 'Accept': 'application/json' }
    });

    if (!response.ok) throw new Error('Search unavailable');

    const results = await response.json();

    if (!results.length) {
      showMessage('No matching place found.');
      return;
    }

    const place = results[0];
    const center = [
      Number(place.lon),
      Number(place.lat)
    ];

    map.flyTo({ center, zoom: 15 });

    new maplibregl.Marker({ color: '#102b50' })
      .setLngLat(center)
      .setPopup(new maplibregl.Popup().setText(place.display_name))
      .addTo(map)
      .togglePopup();

    showMessage(place.display_name);
  } catch (error) {
    showMessage('Search failed. Please try again.');
  }
}

document.getElementById('searchButton').onclick = searchPlace;

document.getElementById('searchInput').addEventListener('keydown', event => {
  if (event.key === 'Enter') searchPlace();
});
