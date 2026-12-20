// Halcyon Reach controls: keyboard flight controls, menu keys, mouse steering
// (hold and drag) and touch buttons, unified into one input state per frame.

export class PilotInput {
  constructor(canvas) {
    this.keys = new Set();
    this.pressed = new Set();
    this.mouseSteer = { active: false, dx: 0, dy: 0 };
    window.addEventListener("keydown", (event) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "Tab"].includes(event.code)) event.preventDefault();
      if (!this.keys.has(event.code)) this.pressed.add(event.code);
      this.keys.add(event.code);
    });
    window.addEventListener("keyup", (event) => this.keys.delete(event.code));
    canvas.addEventListener("pointerdown", (event) => {
      this.mouseSteer = { active: true, dx: 0, dy: 0, x: event.clientX, y: event.clientY };
    });
    window.addEventListener("pointermove", (event) => {
      if (!this.mouseSteer.active) return;
      this.mouseSteer.dx = (event.clientX - this.mouseSteer.x) / 140;
      this.mouseSteer.dy = (event.clientY - this.mouseSteer.y) / 140;
    });
    window.addEventListener("pointerup", () => { this.mouseSteer.active = false; this.mouseSteer.dx = 0; this.mouseSteer.dy = 0; });
    document.querySelectorAll("#touch-controls button").forEach((button) => {
      const code = button.dataset.key;
      button.addEventListener("pointerdown", () => { this.keys.add(code); this.pressed.add(code); });
      button.addEventListener("pointerup", () => this.keys.delete(code));
      button.addEventListener("pointerleave", () => this.keys.delete(code));
    });
  }

  down(...codes) { return codes.some((code) => this.keys.has(code)); }
  justPressed(...codes) { return codes.some((code) => this.pressed.has(code)); }
  endFrame() { this.pressed.clear(); }

  flightControls() {
    return {
      throttleUp: this.down("KeyW", "ShiftLeft", "ShiftRight"),
      throttleDown: this.down("KeyS", "ControlLeft"),
      pitchUp: this.down("ArrowUp") || this.mouseSteer.dy < -0.25,
      pitchDown: this.down("ArrowDown") || this.mouseSteer.dy > 0.25,
      bankLeft: this.down("ArrowLeft", "KeyA") || this.mouseSteer.dx < -0.25,
      bankRight: this.down("ArrowRight", "KeyD") || this.mouseSteer.dx > 0.25,
      rudderLeft: this.down("KeyQ"),
      rudderRight: this.down("KeyE"),
    };
  }
}

export const CONTROL_HELP = [
  "W/S throttle", "Arrows or A/D pitch and bank", "Q/E rudder", "F flaps", "G gear",
  "B brakes", "C camera (chase / cockpit / tower)", "M map", "P pause", "N mute",
  "Mouse: hold and drag to steer", "Enter select · Esc back",
];
