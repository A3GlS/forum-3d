# Event format v1

[Back to the project](../README.md) · [Complete example](../events/meetup.json) · [Runtime validator](../src/format.js)

## Smallest useful example

Save the following as `campus-day.json` and import it into Studio. This file adds one host, a desk and a guided stop. A map may also have an empty `staff` array and an empty `tour`.

```json
{
  "version": 1,
  "id": "campus-day",
  "name": "Campus Open Day",
  "venue": "Welcome Hall",
  "floors": [
    {
      "id": "lobby",
      "name": "Lobby",
      "width": 18,
      "depth": 12,
      "theme": "stone",
      "stands": [
        {"label":"Check-in","x":9,"y":7,"width":4,"depth":1.4,"gold":true}
      ],
      "objects": []
    }
  ],
  "roles": [
    {"id":"host","name":"Host","color":"#F6B94E","icon":"✦"}
  ],
  "staff": [
    {
      "id":"H1",
      "floor":"lobby",
      "role":"host",
      "location":"Welcome desk",
      "path":[[9,9]],
      "tasks":["Hand out badges."]
    }
  ],
  "tour":["H1"]
}
```

## Register an event

1. Put the file in `events/` with the same name as its ID, e.g. `events/campus-day.json`. Use a new filename. The catalog is stored separately as `events/catalog.json`.
2. Append `{"id":"campus-day","name":"Campus Open Day"}` to the catalog's `events` array. Optionally change `default` to `campus-day`. Keep the original examples registered if you use the included regression tests.
3. Run `npm test` and visit `http://127.0.0.1:8000/?event=campus-day&demo=1` on your local server. Commit the map and catalog together.

For a new event you can automate steps 1 and 2 with `npm run event:add -- ./campus-day.json`. To update a registered map, edit its existing JSON and keep its display name synchronized with the catalog.

## Coordinate system

Distances use metres. The origin is the top-left corner of the 2D plan. X increases to the right and Y toward the bottom. Coordinates of a stand or box indicate its center. Specify heights separately. Positive stand angles turn counterclockwise on the 2D plan. Keep the entire footprint inside the floor. The validator checks center points and dimension ranges. Overlapping objects and routes through walls still need a visual review.

## Required fields and limits

Use plain text without markup. Unknown keys are rejected. File size is limited to 1 MiB. IDs for events, roles and floors start with a lowercase letter and allow lowercase letters, digits and hyphens, up to 40 characters. The event ID `catalog` is reserved. Staff codes start with a letter and allow letters in either case, digits, underscores and hyphens, up to 20 characters. All IDs must be unique within their group.

| Field | Contract |
| --- | --- |
| `version`, `id`, `name`, `venue` | Version 1, event ID, display name up to 48 characters, venue up to 80 |
| `floors` | 1–8 floors. Each has an ID, name up to 24 characters, width and depth of 6–200, theme `stone` or `navy`, stands and objects |
| `roles` | 1–32 roles with `id`, `name`, `color` in #RRGGBB and a short plain-text `icon` |
| `staff` | 0–150 entries with `id`, `role`, `floor`, `location`, `path` and `tasks`. Optional `facing` is `north` or `south` |
| `path` | 1–64 [x,y] points. One point is stationary. A longer path moves back and forth in 3D. The plan shows the first point and path |
| `tasks` | 1–12 strings, up to 180 characters each |
| `tour` | 0–150 staff codes in visit order. Use an empty list to hide the tour control |

## Stands and objects

A stand requires `label`, `x`, `y`, `width` and `depth`. Optional `angle` is in degrees from −360 to 360. Set `gold` to true for a gold accent. Maximum 100 stands per floor and 200 per event.

Each floor accepts up to 180 scenery objects. Include the `type` field and the properties below.

| Type | Properties |
| --- | --- |
| `wall` | `from` and `to` are two different [x,y] points. Add `height` |
| `box` | `x`, `y`, `width`, `depth`, `height`, `material` and an optional vertical offset `bottom`. Materials include `wood`, `screen`, `rose`, `dark`, `white`, `table` and `carpet` |
| `column` | `x`, `y`, `radius`, `height` |
| `stairs` | `x`, `y`, `width`, `depth`. These are visual fixtures. Use the floor controls to switch levels |
| `seats` | `points` is a list of [x,y] pairs. Maximum 1,000 seats per floor |

## Validate in your own code

```js
import {parseEvent} from './src/format.js';

const event = parseEvent(await file.text());
console.log(event.name, event.floors.length);
```

The parser throws an error when validation fails, including the field path where possible. Use `validateEvent(object)` to validate an object you already parsed. The viewer accepts catalog IDs only. To inspect a local export, import it through Studio and choose **View in 3D**. A preview URL depends on tab storage and cannot be used as a public event link.
