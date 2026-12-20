# Third-party notices

The repository's MIT license covers original contributions. It does not replace upstream licenses, terms of use, or rights in third-party content.

## Bundled calendar data

[Nepali Date](../widgets/092-nepali-date/) extracts and reformats Bikram Sambat month lengths into a JavaScript table.

| Years (BS) | Source | License |
| --- | --- | --- |
| 2075–2090 | [medic/bikram-sambat core table](https://github.com/medic/bikram-sambat/blob/aeaa7b88332384bddeea98c2445308d437966641/js/src/index.js) | [Apache License 2.0](licenses/bikram-sambat-Apache-2.0.txt) |
| 2091–2095 | [npdatetime v0.2.4 CSV](https://github.com/4mritGiri/npdatetime/blob/v0.2.4/data/calendar_bs.csv), Copyright (c) 2026 Amrit Giri | [MIT](licenses/npdatetime-MIT.txt) |

All 21 rows were compared against these exact source tables. The standalone Nepali Date JavaScript includes complete copies of the repository MIT, upstream Apache-2.0 and upstream MIT licenses in a trailing comment. Preserve that comment and the source notices when redistributing; the copies are also linked above. The values for future years are projections, not a guarantee of the official calendar.

## Bundled translations and quotations

See the [data sources](data-sources.md#public-domain-scripture-translations) and the individual widget READMEs for editions and translators. The public-domain assessment for older published texts is US-specific. [Quote of the Day](../widgets/041-quote-of-the-day/) uses older translations including [Aubrey Stewart and D. P. Chase](../widgets/041-quote-of-the-day/README.md#source-editions-for-seneca-and-aristotle), both of whom died more than a century ago. Verify local rights before redistribution. The World English Bible text is dedicated to the public domain; its name is a trademark and should not identify modified wording.

## Live forecasts

- [Umbrella Today](../widgets/002-umbrella-today/) uses [Open-Meteo](https://open-meteo.com/).
- [Air Check](../widgets/003-air-check/) uses [Open-Meteo](https://open-meteo.com/) and the [Copernicus Atmosphere Monitoring Service](https://atmosphere.copernicus.eu/).

Weather and air-quality data are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), subject to the providers' [attribution guidance](https://open-meteo.com/en/licence). Both widgets derive summaries and visualizations from the source forecast. Open-Meteo's free hosted API is subject to separate [non-commercial terms and rate limits](https://open-meteo.com/en/terms). An open data license is not permission to use the free hosted API commercially.

Both widgets include an attribution link in every render family, with the provider name(s) included in the readout. Home Screen credits name CC BY 4.0; compact Lock Screen credits link to the same resource. Umbrella Today links to the [Open-Meteo license page](https://open-meteo.com/en/licence); Air Check links to the [air-quality API documentation](https://open-meteo.com/en/docs/air-quality-api), which identifies CAMS and links to the license. The additional provider domain is used for user-tapped links only, with no change to forecast requests. The repository’s offline runtime harness rejects fetches to the link-only domain; the host app’s manifest itself lists hosts without a separate link-only permission.

The linked credit and display names are covered by offline tests, not a physical iOS rendering test. Confirm the credit is legible, not clipped, and opens correctly on the intended devices (especially circular and inline Lock Screen layouts) before release. Gallery previews were captured before the credit update; their captions provide the source and license while updated physical-device captures are pending.
