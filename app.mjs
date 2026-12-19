import {routeRead} from "./route.mjs";
const history = document.querySelector("#history");
let sequence = 0;
document.querySelector("form").onsubmit = async event => {
  event.preventDefault();
  const result = await routeRead(region => {
    if (!document.getElementById(region).checked) throw Error("Offline");
    return "Bulletin 17";
  });
  const item = document.createElement("li");
  const label = document.createElement("strong");
  label.textContent = "#" + ++sequence + " · " + result.status + " · " + (result.value ?? "No delivery");
  item.append(label,document.createTextNode(result.attempts.join(" → ")));
  history.prepend(item);
  if (history.children.length > 12) history.lastElementChild.remove();
  document.querySelector("#empty").hidden = true;
};