module.exports = function validateEvent(event) {

  const errors = [];

  if (!event.title || event.title.length < 3) {
    errors.push("Event title must be at least 3 characters");
  }

  if (!event.date) {
    errors.push("Event date is required");
  }

  if (!event.location) {
    errors.push("Event location is required");
  }

  if (event.price < 0) {
    errors.push("Price cannot be negative");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};
