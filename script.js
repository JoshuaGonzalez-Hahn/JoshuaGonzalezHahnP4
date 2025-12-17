document.addEventListener("DOMContentLoaded", function () {
  const csunMap = document.querySelector(".csun-map");
  const feedback1 = document.getElementById("feedback1");
  const feedback2 = document.getElementById("feedback2");
  const feedback3 = document.getElementById("feedback3");
  const feedback4 = document.getElementById("feedback4");
  const feedback5 = document.getElementById("feedback5");
  const summary = document.getElementById("summary");

  if (!csunMap) return;

  // Only show first question at start
  $("#q1").show();
  $("#q2, #q3, #q4, #q5").hide();
  $("#summary").hide();

  // Animation for correct answer. Move up and down
  function animationCorrect(elem) {
    $(elem)
      .css("position", "relative")
      // Up
      .animate({ top: "-10px" }, 170)
      // Down
      .animate({ top: "10px" }, 170)
      // Up
      .animate({ top: "-10px" }, 150)
      // Back to original
      .animate({ top: "0px" }, 150);
  }

  // Animation for wrong answer. Move left and right
  function animationWrong(elem) {
    $(elem)
      .css("position", "relative")
      // Left
      .animate({ left: "-10px" }, 170)
      // Right
      .animate({ left: "10px" }, 170)
      // Left
      .animate({ left: "-10px" }, 150)
      // Back to original
      .animate({ left: "0px" }, 150);
  }

  // Defining the Chicano House bounds.
  const chicanoBounds = {
    north: 34.24257,
    south: 34.24243,
    east: -118.529806,
    west: -118.530146,
  };

  // Defining the University Library bounds.
  const libraryBounds = {
    north: 34.24040802043435,
    south: 34.23978228996865,
    east: -118.52861740608633,
    west: -118.53004778174109,
  };

  // Defining the Citrus Hall bounds.
  const citrusHallBounds = {
    north: 34.2391574310728,
    south: 34.2389155190486,
    east: -118.52761962434526,
    west: -118.52859938889114,
  };

  // Defining the Jacaranda Hall bounds.
  const jacarandaBounds = {
    north: 34.24204999992134,
    south: 34.240996871416536,
    east: -118.52781274339194,
    west: -118.52951133994482,
  };

  // Defining the Live Oak Hall bounds.
  const liveOakBounds = {
    north: 34.23841830331387,
    south: 34.238158650868124,
    east: -118.52763035318121,
    west: -118.5288354232815,
  };

  // Create and object array that stores the locations, bounds, and feedback elements
  const locations = [
    { name: "Chicano House", bounds: chicanoBounds, feedback: feedback1 },
    { name: "University Library", bounds: libraryBounds, feedback: feedback2 },
    { name: "Citrus Hall", bounds: citrusHallBounds, feedback: feedback3 },
    { name: "Jacaranda Hall", bounds: jacarandaBounds, feedback: feedback4 },
    { name: "Live Oak Hall", bounds: liveOakBounds, feedback: feedback5 },
  ];

  // Get total questions
  const totalQuestions = locations.length;
  // Initialize counters
  let currentIndex = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  // Rectangle to show correct area
  let answerRect = null;

  // Make sure innerMap is ready
  const ensureMapReady = () => {
    const map = csunMap.innerMap;
    if (!map) {
      // Try again on the next frame if not ready yet
      requestAnimationFrame(ensureMapReady);
      return;
    }

    // Completely freeze interaction
    map.setOptions({
      // Disable scroll, zoom, or pan
      gestureHandling: "none",
      // Remove the + and - buttons
      zoomControl: false,
      // Remove mouse wheel
      scrollwheel: false,
      // Double clicking wont zoom
      disableDoubleClickZoom: true,
      // No dragging
      draggable: false,
      // No arrow key panning
      keyboardShortcuts: false,
      // No full screen option
      fullscreenControl: false,
      // No map type options
      mapTypeControl: false,
      // No street view
      streetViewControl: false,
      // Ensure all default UI is disabled
      disableDefaultUI: true,
    });

    // Lock center and zoom. Prevent map camera controls from working.
    const lockedCenter = { lat: 34.2403, lng: -118.529 };
    const lockedZoom = 17;
    map.setCenter(lockedCenter);
    map.setZoom(lockedZoom);

    map.addListener("center_changed", () => {
      map.setCenter(lockedCenter);
    });

    map.addListener("zoom_changed", () => {
      map.setZoom(lockedZoom);
    });

    // listen for double-clicks and get lat/lng
    map.addListener("dblclick", function (event) {
      // Get lat/lng of double-click
      const lat = event.latLng.lat();
      const lng = event.latLng.lng();

      // Check in log for coordinates initially clicked
      console.log("User double-clicked at:", lat, lng);

      // if (feedback) {
      //   feedback.textContent =
      //     `You guessed at: ${lat.toFixed(6)}, ${lng.toFixed(6)} `;
      // }

      const loc = locations[currentIndex];
      const b = loc.bounds;
      const feedback = loc.feedback;

      // Check if guess is inside the rectangle area
      const isInside =
        lat <= b.north && lat >= b.south && lng <= b.east && lng >= b.west;

      // Draw the correct area in green or red
      const color = isInside ? "green" : "red";
      new google.maps.Rectangle({
        map: map,
        bounds: b,
        strokeColor: color,
        strokeWeight: 2,
        fillColor: color,
        fillOpacity: 0.7,
      });

      // Update this location's feedback line
      // Show correct/wrong message and help with styling
      if (feedback) {
        feedback.textContent = isInside
          ? "Your answer is correct!"
          : "Sorry, that's the wrong location!";
        // Remove previous classes to have clean state
        feedback.classList.remove("correct", "wrong");
        // Add appropriate class for feedback, for styling.
        feedback.classList.add(isInside ? "correct" : "wrong");
        // Trigger animation for correct and wrong answers
        if (isInside) {
          animationCorrect(feedback);
        } else {
          animationWrong(feedback);
        }
      }

      // Update counters
      if (isInside) {
        correctCount++;
      } else {
        incorrectCount++;
      }

      currentIndex++;

      // Move to next question or show summary if last question
      if (currentIndex < totalQuestions) {
        const nextIndex = currentIndex + 1;
        // Show next question
        $("#q" + nextIndex).show();
      } else {
        $("#summary")
          .text(
            `${correctCount} Correct, ${
              totalQuestions - correctCount
            } Incorrect`
          )
          .show();
      }
    });
  };

  ensureMapReady();
});
