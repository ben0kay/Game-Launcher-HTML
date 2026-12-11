
"use strict";
// Add more recipes to this array. All ingredient quantities are for baseServings.
const recipes=[{
 id:"sage-beef-egg-burritos",title:"Sage, Beef & Egg Breakfast Burritos",category:"Breakfast",
 description:"Savoury sage-seasoned beef, a thin omelette layer and cheddar inside a toasted wholewheat tortilla. A compact breakfast made for batch prep.",
 tags:["Meal prep","High protein","Air fryer","Freezer friendly"],baseServings:5,yieldSingular:"burrito",yieldPlural:"burritos",minutes:30,calories:500,protein:35,
 ingredients:[
 {group:"Main ingredients",qty:450,unit:"g",name:"Lean ground beef"},
 {group:"Main ingredients",qty:6,unit:"",name:"Large eggs",round:"wholeUp",singular:"Large egg"},
 {group:"Main ingredients",qty:5,unit:"",name:"Medium-large wholewheat tortillas",round:"wholeUp",singular:"Medium-large wholewheat tortilla"},
 {group:"Main ingredients",qty:100,unit:"g",name:"Grated cheddar"},
 {group:"Main ingredients",qty:1,unit:"",name:"Medium potatoes (optional)",singular:"Medium potato (optional)",round:"quarter"},
 {group:"Main ingredients",qty:1,unit:"",name:"Small onions",singular:"Small onion",round:"quarter"},
 {group:"Main ingredients",qty:1,unit:"",name:"Red bell peppers",singular:"Red bell pepper",round:"quarter"},
 {group:"Seasonings",qty:1.5,unit:"tsp",name:"Dried rubbed sage"},
 {group:"Seasonings",qty:.5,unit:"tsp",name:"Garlic powder"},
 {group:"Seasonings",qty:.5,unit:"tsp",name:"Smoked paprika"},
 {group:"Seasonings",qty:.5,unit:"tsp",name:"Salt"},
 {group:"Seasonings",qty:.5,unit:"tsp",name:"Black pepper"},
 {group:"Seasonings",qty:1,unit:"tsp",name:"Olive oil"}],
 steps:[
 ["Make the sage beef","Finely dice the onion and pepper. Brown with the ground beef, sage, garlic powder, smoked paprika, salt and pepper. Cook to 160°F (71°C), then drain excess fat."],
 ["Cook the potato (optional)","Dice into small cubes, toss with some of the olive oil and air fry at 390°F (199°C) for 12–15 minutes until tender. Reserve a little oil for the egg pan."],
 ["Cook a thin omelette","Beat the eggs together in a bowl. Heat a lightly oiled non-stick frying pan over medium-low heat. Pour in one burrito’s share of the beaten eggs and swirl into a thin, round layer roughly the size of a tortilla. Let the underside set; do not scramble."],
 ["Add the tortilla & flip","While the top of the egg is still slightly moist, lay one wholewheat tortilla directly on top and press gently so it sticks to the egg. Once the egg is firm enough, flip the egg and tortilla together using a wide spatula. Cook briefly with the tortilla underneath until the egg is fully set. Slide onto a plate, egg side up. Repeat for each tortilla."],
 ["Fill the egg-lined tortillas","Let the fillings cool slightly. Place an equal portion of cooked sage beef, cheddar and optional potato down the centre of each tortilla, on top of the omelette layer. Leave room at the edges so the burritos can close tightly."],
 ["Wrap & store","Fold the sides in, roll tightly and wrap each burrito separately. Refrigerate or freeze promptly, within two hours of cooking."]],
 reheat:{temperature:"325°F / 163°C",fridge:"8–12 min",frozen:"20–30 min",note:"Remove storage wrapping, turn halfway and check that the centre reaches 165°F (74°C). Times are estimates; thick burritos may take longer. Thaw overnight in the fridge for a quicker reheat."},
 stepTimers:{1:[12,15]},reheatTimers:{fridge:[8,12],frozen:[20,30]},weeklyPlan:true,storage:"Refrigerate at 4°C or below for up to 3–4 days. Freeze portions that will be eaten later. For a five-day working week, refrigerate the first three and freeze the last two. Thaw in the fridge overnight.",
 art:"burrito",image:"images/recipes/sage-beef-egg-burritos.webp"
}];
const art={
 burrito:'<svg viewBox="0 0 320 150" aria-hidden="true"><defs><linearGradient id="wrap" x2="1" y2="1"><stop stop-color="#f5d79e"/><stop offset="1" stop-color="#ac7441"/></linearGradient></defs><ellipse cx="160" cy="115" rx="116" ry="22" fill="#17241f" opacity=".5"/><g transform="translate(42 15) rotate(-12 95 62)"><rect x="9" y="24" width="191" height="83" rx="40" fill="#8f5b35"/><rect x="9" y="20" width="191" height="83" rx="40" fill="url(#wrap)"/><path d="M33 34Q63 53 43 92M68 23Q103 46 82 98M106 22Q139 46 125 100" fill="none" stroke="#9c6942" stroke-width="3" opacity=".55"/><ellipse cx="195" cy="62" rx="31" ry="41" fill="#f0d49d" stroke="#d6a565" stroke-width="5"/><ellipse cx="195" cy="62" rx="25" ry="33" fill="#774a31"/><g fill="#f6c85f"><circle cx="184" cy="48" r="9"/><circle cx="205" cy="59" r="9"/><circle cx="191" cy="79" r="10"/></g><g fill="#8ba86a"><circle cx="201" cy="39" r="5"/><circle cx="176" cy="66" r="5"/><circle cx="209" cy="79" r="5"/></g><g fill="#bc6444"><circle cx="187" cy="60" r="5"/><circle cx="198" cy="91" r="5"/></g><path d="M177 53l12 10m6 9 14-9m-17-22 12 7" stroke="#ffe19b" stroke-width="3" stroke-linecap="round"/></g><path d="M258 112q20-18 35-10-12 16-35 10Zm0 0q-9-20-25-18 4 16 25 18Z" fill="#8fae7a"/></svg>'
};
