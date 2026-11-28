// - exercises (their ids: their position, from 1)
// - category: 1 Strength, 2 Cardio, 3 Flexibility, 4 Balance
// - muscle: 1 Chest, 2 Back, 3 Shoulders, 4 Arms, 5 Legs, 6 Glutes, 7 Core, 8 Full body
// - equipment: 1 Bodyweight, 2 Barbell, 3 Dumbbells, 4 Kettlebell, 5 Machine,
//   6 Cable, 7 Bands, 8 Treadmill, 9 Bike, 10 Rower
export const exercise = [
  {
    name: "Bench press",
    category: 1,
    muscle: 1,
    equipment: 2,
    notes:
      "Lower the bar to the chest, press up. Feet flat, shoulder blades back.",
  },
  {
    name: "Squat",
    category: 1,
    muscle: 5,
    equipment: 2,
    notes: "Bar on the upper back, hips back and down, knees over the toes.",
  },
  {
    name: "Deadlift",
    category: 1,
    muscle: 2,
    equipment: 2,
    notes: "Flat back, push the floor away, hips and shoulders rise together.",
  },
  {
    name: "Overhead press",
    category: 1,
    muscle: 3,
    equipment: 2,
    notes: "Press the bar from the shoulders to overhead, core tight.",
  },
  {
    name: "Pull-up",
    category: 1,
    muscle: 2,
    equipment: 1,
    notes: "From a dead hang, pull the chin over the bar.",
  },
  {
    name: "Dumbbell curl",
    category: 1,
    muscle: 4,
    equipment: 3,
    notes: "Elbows close to the body, no swinging.",
  },
  {
    name: "Plank",
    category: 1,
    muscle: 7,
    equipment: 1,
    notes: "Straight line from head to heels, hold.",
  },
  {
    name: "Lunges",
    category: 1,
    muscle: 5,
    equipment: 3,
    notes: "Step forward, both knees at 90°, push back.",
  },
  {
    name: "Kettlebell swing",
    category: 1,
    muscle: 6,
    equipment: 4,
    notes:
      "Hinge at the hips, snap them forward to swing the bell to chest height.",
  },
  { name: "Running", category: 2, muscle: 8, equipment: 8 },
  { name: "Rowing", category: 2, muscle: 8, equipment: 10 },
  { name: "Cycling", category: 2, muscle: 5, equipment: 9 },
  {
    name: "Yoga flow",
    category: 3,
    muscle: 8,
    equipment: 1,
    notes: "Sun salutations, hip openers and twists.",
  },
  {
    name: "Single-leg stand",
    category: 4,
    muscle: 5,
    equipment: 1,
    notes: "Stand on one leg, eyes closed for more challenge.",
  },
];
