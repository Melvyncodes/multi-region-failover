# Relay Desk
[Try the browser simulation](https://melvyncodes.github.io/multi-region-failover/)

Explore active/passive routing for an idempotent read (repeating it leaves the bulletin unchanged). Each request tries East first. Connection errors, non-success responses or an expired deadline move the request to West. If both fail the gateway returns HTTP 503. A recovered primary gets the next read. The browser reuses the routing function with checkboxes in place of servers. Its history is held in memory and capped at 12.

## Run the HTTP lab
Use Node 22+. Run `node server.mjs East` and open http://127.0.0.1:8780/read. Expect West, status 200 and two attempts. Stop with Ctrl+C. Run `node server.mjs East West` for total outage or `node server.mjs` for healthy origins. Ports 8781 and 8782 serve fixed copies of Bulletin 17. Only loopback interfaces are used. A 500 ms deadline applies to each upstream read. The modeled regions share one machine. There is no replication, write routing, DNS change or cloud deployment.

Run `node --test` for the four availability combinations and a real HTTP integration test covering timeout, failure and recovery. For the static interface run `py -m http.server 8000 --bind 127.0.0.1` and visit http://127.0.0.1:8000/. Read route.mjs, server.mjs and app.mjs in that order.

## Design references
IBM Carbon assigns colors by role and pairs IBM Plex Sans with Mono. The desk uses Carbon's #0f62fe action, #393939 region panels and a custom arrangement of dark graphite surfaces with light-blue request data. Locally installed Plex is preferred, followed by Segoe UI and Consolas. [Color tokens](https://carbondesignsystem.com/elements/color/tokens/) · [Typography](https://carbondesignsystem.com/elements/typography/overview/)

The UK Government Digital Service distinguishes focus from selection and labels state changes in words. Here a white focus ring stays visible on the dark console and route text records each outcome. [Functional colours](https://design-system.service.gov.uk/styles/colour/)