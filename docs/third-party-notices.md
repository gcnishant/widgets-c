# Third-party notices

The repository's MIT license covers original contributions. It does not replace upstream licenses, terms of use, or rights in third-party content.

## Bundled calendar data

[Nepali Date](../widgets/092-nepali-date/) extracts and reformats Bikram Sambat month lengths into a JavaScript table.

| Years (BS) | Source | License |
| --- | --- | --- |
| 2075–2090 | [medic/bikram-sambat core table](https://github.com/medic/bikram-sambat/blob/aeaa7b88332384bddeea98c2445308d437966641/js/src/index.js) | [Apache License 2.0](licenses/bikram-sambat-Apache-2.0.txt) |
| 2091–2095 | [npdatetime v0.2.4 CSV](https://github.com/4mritGiri/npdatetime/blob/v0.2.4/data/calendar_bs.csv), Copyright (c) 2026 Amrit Giri | [MIT](licenses/npdatetime-MIT.txt) |

All 21 rows were compared against these exact source tables. No date values or calculation code were changed in this attribution update. Keep the applicable license texts and notices with redistributed copies. The values for future years are projections, not a guarantee of the official calendar.

## Bundled translations and quotations

See the [data sources](data-sources.md#public-domain-scripture-translations) and the individual widget READMEs for editions and translators. The public-domain assessment for older published texts is US-specific; in particular, the Richard M. Gummere and W. D. Ross translations used by [Quote of the Day](../widgets/041-quote-of-the-day/) may remain protected in other jurisdictions. Verify local rights before redistribution. The World English Bible text is dedicated to the public domain; its name is a trademark and should not identify modified wording.

## Live forecasts

- [Umbrella Today](../widgets/002-umbrella-today/) uses [Open-Meteo](https://open-meteo.com/).
- [Air Check](../widgets/003-air-check/) uses [Open-Meteo](https://open-meteo.com/) and the [Copernicus Atmosphere Monitoring Service](https://atmosphere.copernicus.eu/).

Weather and air-quality data are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), subject to the providers' [attribution guidance](https://open-meteo.com/en/licence). Both widgets derive summaries and visualizations from the source forecast. Open-Meteo's free hosted API is subject to separate [non-commercial terms and rate limits](https://open-meteo.com/en/terms). An open data license is not permission to use the free hosted API commercially.

The current widget credit is shown on selected larger layouts. Before public distribution, verify that the on-device attribution, source links and license information satisfy the provider's requirements in every layout. The links in this document are not a substitute for required in-widget attribution.
