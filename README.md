# Shift Calendar

A TRMNL calendar for one or two repeating shift schedules. In landscape, full and half-vertical views show two weeks starting today. Half-horizontal and quadrant views show one week. Portrait doubles these ranges to four and two weeks respectively.

![Calendar with shift icons](assets/icons.png)

## Setup

Import `shift-calendar.zip` as a private plugin. Upload `assets/shift-calendar.png` separately for the icon. Choose one or two schedules and replace the fictional examples with short names or initials.

Icons are the default. A sun means day, sunrise means early, sunset means late, a moon means night and a cup means off. Each layout includes a key in icon mode. Choose **Shift display → Text** for labels.

![Text layout](assets/preview.png)

For each person, pick a date when the first letter of their pattern applies. The pattern repeats forward and backward from that date. Each letter represents one calendar day. Spaces and commas are optional.

| Code | Shift |
| --- | --- |
| D | Day |
| E | Early |
| L | Late |
| N | Night |
| O | Off |

For example, `DDNN OOOO` gives Alex two day shifts, two nights and four days off. Sam uses `DDDDD OO` starting on a Monday for a Monday–Friday schedule.

The calendar uses your TRMNL account time zone and searches up to 366 days for the next day off and full Saturday–Sunday weekend off. In two-person mode both schedules must show O. A night shift is recorded on its start date, so a day marked off may include the end of the previous night shift. The plugin uses no external calendar service.

## Test and package

Run from the repository root with Node.js, Ruby with Liquid and Minitest, and zip installed.

```sh
node --test test/*.cjs
ruby test/import.rb
zip -jq shift-calendar.zip src/settings.yml src/*.liquid
unzip -tq shift-calendar.zip
```
