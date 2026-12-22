const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");
const retryEl = document.getElementById("retry");

function displayValue(value) {
  return value && String(value).trim() ? String(value) : "Not included in this lookup";
}

function setText(id, value) {
  document.getElementById(id).textContent = displayValue(value);
}

function showStatus(message, isError) {
  statusEl.hidden = false;
  statusEl.textContent = message;
  statusEl.classList.toggle("error", Boolean(isError));
}

function countryName(value) {
  if (!value) return "";
  if (String(value).length !== 2) return value;
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(String(value).toUpperCase()) || value;
  } catch (error) {
    return value;
  }
}

function validCoords(lat, lon) {
  const latitude = Number(lat);
  const longitude = Number(lon);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    return null;
  }
  return { latitude: latitude, longitude: longitude };
}

function mapUrl(lat, lon) {
  const coords = validCoords(lat, lon);
  if (!coords) return null;
  return (
    "https://www.google.com/maps?q=" +
    coords.latitude +
    "," +
    coords.longitude +
    "&z=11"
  );
}

function mapEmbedUrl(lat, lon) {
  const coords = validCoords(lat, lon);
  if (!coords) return null;
  return (
    "https://maps.google.com/maps?q=" +
    coords.latitude +
    "," +
    coords.longitude +
    "&z=11&output=embed"
  );
}

function showMap(lat, lon) {
  const mapCard = document.getElementById("map-card");
  const mapEmbed = document.getElementById("map-embed");
  const embed = mapEmbedUrl(lat, lon);
  if (!embed) {
    mapEmbed.removeAttribute("src");
    mapCard.hidden = true;
    return;
  }
  mapEmbed.src = embed;
  mapCard.hidden = false;
}

function render(data) {
  const city = data.city || "";
  const region = data.region || "";
  const country = countryName(data.country);
  const place = [city, region, country].filter(Boolean).join(", ");

  setText("ip", data.ip);
  document.getElementById("ip-type").textContent = data.type ? data.type + " address" : "";
  document.getElementById("place").textContent = place || "Location estimate unavailable";
  setText("city", city);
  setText("region", region);
  setText("postal", data.postal);
  setText("country", country);
  setText(
    "coords",
    data.latitude != null && data.longitude != null && data.latitude !== "" && data.longitude !== ""
      ? data.latitude + ", " + data.longitude
      : ""
  );
  setText("isp", data.isp);
  setText("org", data.org);
  setText("conn-type", data.connectionType);

  const mapWrap = document.getElementById("map-wrap");
  const mapLink = document.getElementById("map-link");
  const href = mapUrl(data.latitude, data.longitude);
  if (href) {
    mapLink.href = href;
    mapWrap.hidden = false;
  } else {
    mapLink.removeAttribute("href");
    mapWrap.hidden = true;
  }
  showMap(data.latitude, data.longitude);

  resultsEl.hidden = false;
  retryEl.hidden = true;
  showStatus("This is the connection information visible for this visit.");
}

async function fetchJson(url) {
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  if (!response.ok) {
    throw new Error("Lookup failed");
  }
  return response.json();
}

async function lookupFreeIpApi() {
  const data = await fetchJson("https://free.freeipapi.com/api/v1/json");
  if (!data || !data.ipAddress) {
    throw new Error("Lookup failed");
  }
  return {
    ip: data.ipAddress,
    type: data.ipVersion === 6 ? "IPv6" : "IPv4",
    city: data.cityName,
    region: data.regionName,
    postal: data.zipCode,
    country: data.countryName || data.countryCode,
    latitude: data.latitude,
    longitude: data.longitude,
    isp: data.asnOrganization,
    org: data.asn ? "AS" + data.asn + (data.asnOrganization ? " " + data.asnOrganization : "") : data.asnOrganization,
    connectionType: data.isProxy ? "Proxy flagged" : "No proxy flagged",
  };
}

async function lookupIpInfo() {
  const data = await fetchJson("https://ipinfo.io/json");
  if (!data || !data.ip || data.error) {
    throw new Error("Lookup failed");
  }
  const loc = typeof data.loc === "string" ? data.loc.split(",") : [];
  return {
    ip: data.ip,
    type: data.ip.includes(":") ? "IPv6" : "IPv4",
    city: data.city,
    region: data.region,
    postal: data.postal,
    country: data.country,
    latitude: loc[0],
    longitude: loc[1],
    isp: data.org,
    org: data.org,
    connectionType: "",
  };
}

async function lookupGeoJs() {
  const data = await fetchJson("https://get.geojs.io/v1/ip/geo.json");
  if (!data || !data.ip) {
    throw new Error("Lookup failed");
  }
  return {
    ip: data.ip,
    type: data.ip.includes(":") ? "IPv6" : "IPv4",
    city: data.city,
    region: data.region,
    postal: "",
    country: data.country,
    latitude: data.latitude,
    longitude: data.longitude,
    isp: data.organization_name || data.organization,
    org: data.organization,
    connectionType: "",
  };
}

async function lookupIpWho() {
  const data = await fetchJson("https://ipwho.is/");
  if (!data || data.success === false || !data.ip) {
    throw new Error("Lookup failed");
  }
  return {
    ip: data.ip,
    type: data.type,
    city: data.city,
    region: data.region,
    postal: data.postal,
    country: data.country,
    latitude: data.latitude,
    longitude: data.longitude,
    isp: data.connection && data.connection.isp,
    org: data.connection && data.connection.org,
    connectionType: data.connection && data.connection.type,
  };
}

async function loadConnection() {
  resultsEl.hidden = true;
  retryEl.hidden = true;
  document.getElementById("map-card").hidden = true;
  document.getElementById("map-embed").removeAttribute("src");
  showStatus("Looking up the connection that opened this page…");

  const lookups = [lookupFreeIpApi, lookupIpInfo, lookupGeoJs, lookupIpWho];
  for (const lookup of lookups) {
    try {
      render(await lookup());
      return;
    } catch (error) {
      // Try the next public lookup if this one is unavailable.
    }
  }

  showStatus(
    "The location lookup did not respond. Check the network connection and try again.",
    true
  );
  retryEl.hidden = false;
}

retryEl.addEventListener("click", loadConnection);
loadConnection();
