import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  fetchWeather,
  fetchMonthlyClimate,
  fetchVisaRequirement,
  fetchExchangeRate,
} from "../api/weather";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

// ─── fetchWeather ─────────────────────────────────────────────────────────────

describe("fetchWeather", () => {
  it("returns current weather data on success", async () => {
    const mockCurrent = {
      temperature_2m: 18.5,
      weather_code: 1,
      wind_speed_10m: 12.3,
      relative_humidity_2m: 65,
    };
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ current: mockCurrent }),
    });

    const result = await fetchWeather(59.91, 10.75);
    expect(result).toEqual(mockCurrent);
  });

  it("includes lat and lon in the request URL", async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ current: {} }),
    });

    await fetchWeather(48.85, 2.35);
    const [url] = fetch.mock.calls[0];
    expect(url).toContain("latitude=48.85");
    expect(url).toContain("longitude=2.35");
  });

  it("throws when the response is not ok", async () => {
    fetch.mockResolvedValueOnce({ ok: false });
    await expect(fetchWeather(0, 0)).rejects.toThrow("Weather fetch failed");
  });
});

// ─── fetchMonthlyClimate ──────────────────────────────────────────────────────

describe("fetchMonthlyClimate", () => {
  it("returns daily climate data on success", async () => {
    const mockDaily = {
      time: ["2023-01-01"],
      temperature_2m_max: [5],
      temperature_2m_min: [-1],
      precipitation_sum: [3.2],
    };
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ daily: mockDaily }),
    });

    const result = await fetchMonthlyClimate(59.91, 10.75);
    expect(result).toEqual(mockDaily);
  });

  it("requests the previous full year's data", async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ daily: {} }),
    });

    await fetchMonthlyClimate(48.85, 2.35);
    const [url] = fetch.mock.calls[0];
    const lastYear = new Date().getFullYear() - 1;
    expect(url).toContain(`start_date=${lastYear}-01-01`);
    expect(url).toContain(`end_date=${lastYear}-12-31`);
  });

  it("includes lat and lon in the request URL", async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ daily: {} }),
    });

    await fetchMonthlyClimate(35.68, 139.69);
    const [url] = fetch.mock.calls[0];
    expect(url).toContain("latitude=35.68");
    expect(url).toContain("longitude=139.69");
  });

  it("throws when the response is not ok", async () => {
    fetch.mockResolvedValueOnce({ ok: false });
    await expect(fetchMonthlyClimate(0, 0)).rejects.toThrow(
      "Climate fetch failed"
    );
  });
});

// ─── fetchVisaRequirement ─────────────────────────────────────────────────────

describe("fetchVisaRequirement", () => {
  it("returns the visa requirement string on success", async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ requirement: "visa-free" }),
    });

    const result = await fetchVisaRequirement("Germany", "Japan");
    expect(result).toBe("visa-free");
  });

  it("URL-encodes passport and destination country names", async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ requirement: "visa required" }),
    });

    await fetchVisaRequirement("United States", "Saudi Arabia");
    const [url] = fetch.mock.calls[0];
    expect(url).toContain("United%20States");
    expect(url).toContain("Saudi%20Arabia");
  });

  it("returns null when the response is not ok", async () => {
    fetch.mockResolvedValueOnce({ ok: false });
    const result = await fetchVisaRequirement("X", "Y");
    expect(result).toBeNull();
  });

  it("returns null when requirement field is absent", async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({}),
    });

    const result = await fetchVisaRequirement("France", "Brazil");
    expect(result).toBeNull();
  });
});

// ─── fetchExchangeRate ────────────────────────────────────────────────────────

describe("fetchExchangeRate", () => {
  it("returns 1 without fetching when currencies are the same", async () => {
    const result = await fetchExchangeRate("USD", "USD");
    expect(result).toBe(1);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("returns 1 without fetching when fromCode is missing", async () => {
    const result = await fetchExchangeRate(null, "EUR");
    expect(result).toBe(1);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("returns 1 without fetching when toCode is missing", async () => {
    const result = await fetchExchangeRate("USD", null);
    expect(result).toBe(1);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("returns the exchange rate on success", async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ rates: { EUR: 0.92 } }),
    });

    const result = await fetchExchangeRate("USD", "EUR");
    expect(result).toBe(0.92);
  });

  it("uses the fromCode as the base currency in the URL", async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ rates: { JPY: 157.3 } }),
    });

    await fetchExchangeRate("USD", "JPY");
    const [url] = fetch.mock.calls[0];
    expect(url).toContain("/USD");
  });

  it("returns null when the response is not ok", async () => {
    fetch.mockResolvedValueOnce({ ok: false });
    const result = await fetchExchangeRate("USD", "EUR");
    expect(result).toBeNull();
  });

  it("returns null when toCode is not in the rates object", async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ rates: {} }),
    });

    const result = await fetchExchangeRate("USD", "XYZ");
    expect(result).toBeNull();
  });
});
