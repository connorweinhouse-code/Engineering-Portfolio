/* Project data. Dates drive both the light trails in the header and the line above each project.
   start / end are "YYYY-MM". Leave end out while a project is ongoing.
   id is the project's anchor on the page. fields must match keys in FIELDS.
   marks are dated milestones, drawn as dots on the trail.
   stat replaces the preview picture when a project has none. */
var NOW = "2026-12";

var FIELDS = {
  bio:  {name:"Biomedical devices", note:"Clinical workflow analysis, device design, and product-quality testing."},
  mech: {name:"Mechanical", note:"SolidWorks, Fusion 360, fabrication drawings, change control, and mechanisms."},
  aero: {name:"Aerospace", note:"Climate-control hardware and documentation for defense programs."},
  robo: {name:"Robotics", note:"Competition robots designed, built, and iterated on a season clock, plus team leadership."},
  comp: {name:"Computational", note:"Python, geospatial satellite data, model calibration, and uncertainty analysis."},
  soft: {name:"Software", note:"Full-stack web apps, APIs, databases, and live sync between devices."},
  lead: {name:"Leadership", note:"Teams I founded or led."}
};

var PROJECTS = [
  {id:"robotics", title:"FTC and VEX robotics", start:"2022-10", end:"2026-05", fields:["robo","mech","lead"],
   summary:"Led a 15-student mechanical design team through two robots, and co-founded an independent VEX team.",
   role:"Lead engineer, FTC 19198. Co-founder, VEX 54545X", tools:"Mechanism design, CAD, 3D-printed parts, odometry",
   result:"3rd at SoCal Regionals, 2024 VEX Judges Award", image:"img/ftc-robot-front.jpg", pos:"50% 45%"},
  {id:"sweeper", title:"Bike-lane sweeper", start:"2023-10", end:"2026-04", fields:["mech","robo","lead"],
   summary:"A debris-clearing device for protected bike lanes too narrow for street sweepers, designed by a 13-student team.",
   role:"Founder and leader, Lemelson-MIT InvenTeam", tools:"Fusion 360, sensor selection, patent search, trade study",
   result:"4 miles of lanes with LA city officials", image:"img/sweeper-concept.jpg", pos:"50% 52%"},
  {id:"tutoring", title:"Mathematics Scholars’ Initiative", start:"2024-08", end:"2026-05", fields:["lead"],
   summary:"Weekly math tutoring for underprivileged students ages 7 to 18.",
   role:"Founder and outreach lead", tools:"Recruiting, scheduling, curriculum support",
   result:"13 volunteer tutors, 20+ students", stat:["13","volunteer tutors"]},
  {id:"applied", title:"Applied Companies internship", start:"2025-06", end:"2025-08", fields:["mech","aero"],
   summary:"Fabrication documents, model cleanup, and engineering changes for military climate-control units across four defense programs.",
   role:"Engineering intern, aerospace and mechanical", tools:"SolidWorks, ECNs, fabrication lists, model simplification",
   result:"14 design errors caught, 90+ drawings", stat:["90+","SolidWorks drawings"]},
  {id:"cram", title:"CRAM blood-product device", start:"2025-09", fields:["bio","mech"], marks:[["2026-10","Presented at AABB 2026"]],
   summary:"A motorized roller that replaces manual blood-bag massaging in cryo production. Piloted at the UCLA Blood & Platelet Center.",
   role:"Co-founder, co-inventor, owner", tools:"CAD, rack-and-pinion drive, custom PCB, Arduino, QC study",
   result:"About 8 hours a week saved, 5 of 5 pools passed QC", image:"img/cram-front-cutaway.jpg", fit:true},
  {id:"wildfire", title:"Palisades Fire spread model", start:"2025-09", fields:["comp"], marks:[["2025-10","arXiv preprint posted"]],
   summary:"A cellular automaton that reproduces the fire's final burn scar from vegetation, wind, and slope. Under peer review at Fire Technology.",
   role:"First author, with Jameson Augustin", tools:"Python, GeoPandas, NumPy, Sentinel-2, ERA5, VIIRS",
   result:"F1 0.711, 86% recall, 1.22 s per run", image:"img/wf-dnbr.png", fit:true, white:true},
  {id:"iv-pole", title:"Outdoor IV pole", start:"2026-09", fields:["bio","mech"],
   summary:"A wheelchair-attachable IV pole that lets hospitalized children spend time outdoors. Heading into hospital compliance testing.",
   role:"Physical design, planning, client coordination", tools:"SolidWorks, rapid prototyping, user testing",
   result:"All 5 design criteria met, attaches in 82 s", stat:["82 s","to attach to a wheelchair"]},
  {id:"gait", title:"Gait tracker", start:"2026-09", end:"2026-12", fields:["comp","bio"],
   summary:"A team-built tool that measures how a person walks from a micro:bit worn on the lower back.",
   role:"Tilt analysis", tools:"Python, micro:bit, accelerometer data",
   result:"All milestones complete", stat:["Tilt","analysis of a person’s walk"]},
  {id:"pos", title:"Restaurant POS", start:"2026-12", end:"2026-12", fields:["soft"],
   summary:"A phone app for servers and a live kitchen display that stay in sync, even when the Wi-Fi drops.",
   role:"Solo build, engineering take-home", tools:"React, Tailwind, FastAPI, PostgreSQL, WebSockets",
   result:"Live sync, offline-safe, built in about 10 days", image:"img/pos-kitchen-phone.jpg", pos:"0% 100%"},
  {id:"portfolio", title:"This website", start:"2026-09", fields:["soft"],
   summary:"A portfolio drawn as a long exposure, in plain HTML, CSS and JavaScript.",
   role:"Direction, content, and build", tools:"HTML, CSS, JavaScript, SVG, canvas, Netlify",
   result:"No framework, no build step", image:"img/photo/pch-dusk.jpg", pos:"30% 80%"}
];
