/* Project data. Dates drive both the light trails in the header and the line above each project.
   start / end are "YYYY-MM". Leave end out while a project is ongoing.
   id is the project's anchor on the page. fields must match keys in FIELDS. */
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
  {id:"robotics",  title:"FTC and VEX robotics", start:"2022-10", end:"2026-05", fields:["robo","mech","lead"], fact:"3rd at FTC SoCal Regionals. 2024 VEX Judges Award."},
  {id:"sweeper",   title:"Bike-lane sweeper", start:"2023-10", end:"2026-04", fields:["mech","robo","lead"], fact:"Lemelson-MIT InvenTeam of 13 students, 4 miles of bike lanes."},
  {id:"tutoring",  title:"Mathematics Scholars’ Initiative", start:"2024-08", end:"2026-05", fields:["lead"], fact:"13 volunteer tutors, more than 20 students a week."},
  {id:"applied",   title:"Applied Companies internship", start:"2025-06", end:"2025-08", fields:["mech","aero"], fact:"7 climate-control units in 8 weeks, 14 design errors caught."},
  {id:"cram",      title:"CRAM blood-product device", start:"2025-09", fields:["bio","mech"], fact:"Provisional patent. Replaces about 8 hours a week of manual work."},
  {id:"wildfire",  title:"Palisades Fire spread model", start:"2025-09", fields:["comp"], fact:"First-author preprint, under peer review at Fire Technology."},
  {id:"iv-pole",   title:"Outdoor IV pole", start:"2026-09", fields:["bio","mech"], fact:"Met all 5 design criteria. Heading into hospital compliance testing."},
  {id:"gait",      title:"Gait tracker", start:"2026-09", end:"2026-12", fields:["comp","bio"], fact:"micro:bit motion data, analyzed in Python. Complete."},
  {id:"pos",       title:"Real-time restaurant POS", start:"2026-12", end:"2026-12", fields:["soft"], fact:"Live sync between phones and a kitchen display, built in about ten days."},
  {id:"portfolio", title:"This website", start:"2026-09", fields:["soft"], fact:"Hand-kept HTML, CSS and JavaScript, no framework."}
];
