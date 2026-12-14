import { Receptionist } from "./receptionist.js";

const receptionist = new Receptionist();
const outcome = receptionist.handle({
  message: "I would like to book a product demo",
  confidence: 0.92,
  customerName: "Example Customer",
  requestedDate: "2027-01-15T15:00:00Z",
});

console.log(JSON.stringify(outcome, null, 2));
