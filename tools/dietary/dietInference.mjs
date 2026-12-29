/**
 * Likely diet tags for a dish the menu doesn't label: a guess from strong
 * clues only. A guess is always published as "likely", never as "marked",
 * and is never used for allergens or safety.
 *
 * Only VEGETARIAN, VEGAN and SATTVIC are guessed. A meat or fish word
 * anywhere rules all of them out; a dairy, egg or honey word rules out
 * VEGAN. SATTVIC is guessed only from a Jain or sattvic cue in the dish or
 * its section, never when it names onion, garlic, egg or alcohol. Gluten,
 * nuts and allergens are too risky to guess and are never guessed.
 */
const SATTVIC_CUE = /\b(jain|sattvic|satvik|satvic|saatvik)\b|\bno onion,? (?:no |or |and |& )?garlic\b|\bwithout onion (?:or|and|&) garlic\b/i;
const NOT_SATTVIC = /\b(onions?|garlic|leeks?|shallots?|chives?|scallions?|eggs?|omelet(?:te)?|wine|beer|rum|vodka|whiskey|bourbon|sake)\b/i;
const MEAT = /\b(chicken|lamb|goat|mutton|beef|pork|bacon|ham|prosciutto|salami|pepperoni|sausages?|chorizo|turkey|duck|veal|venison|fish|mortadella|capicola|capocollo|soppressata|pancetta|guanciale|lardons?|pastrami|corned|bresaola|foie gras|bulgogi|galbi|kalbi|carne|pollo|camarones|pescado|cerdo|lengua|tripe|oxtail|ribeye|rib[\s-]?eye|sirloin|tenderloin|filet mignon|t[\s-]bone|short ribs?|ribs|bratwurst|kielbasa|andouille|hot dogs?|frankfurters?|liver|gizzards?|jerky|unagi|eel|ahi|hamachi|yellowtail|branzino|snapper|mahi|swordfish|catfish|haddock|flounder|pollock|mackerel|lox|gravlax|caviar|roe|bonito|dashi|fish sauce|mapo|crawfish|crayfish|langoustines?|salmon|tuna|cod|tilapia|halibut|trout|anchov(?:y|ies)|sardines?|shrimps?|prawns?|crab|lobster|scallops?|clams?|mussels?|oysters?|calamari|squid|octopus|keema|kheema|meats?|meatballs?|brisket|steak|carnitas|pastor|barbacoa|birria|chicharr[oó]n|seafood|nihari|haleem|pepperoni|wings)\b/i;
const DAIRY_OR_EGG = /\b(paneer|cheese|cheesy|cream|creamy|creamed|butter|ghee|yogh?urt|curd|raita|milk|malai|makhani|lassi|kheer|kulfi|rabri|rasmalai|gulab|honey|mayo|mayonnaise|aioli|ricotta|mozzarella|parmesan|feta|burrata|egg|eggs|omelet|omelette|custard|ice cream|gelato|tzatziki|queso|crema|alfredo|bechamel)\b/i;
const VEGETARIAN_SECTION = /\b(vegetarian|veggie|veg|vegetables?|meatless|plant[\s-]?based|vegan|sabzi|subzi)\b/i;
const NON_VEG_SECTION = /\bnon[\s-]?veg/i;
const VEGAN_SECTION = /\b(vegan|plant[\s-]?based)\b/i;
const VEGETARIAN_DISH = /\b(paneer|tofu|tempeh|seitan|chana|chole|channa|dal|daal|dhal|aloo|alu|gobi|palak|saag|bhindi|baingan|baigan|bharta|bhartha|mushrooms?|veggie|vegetables?|margherita|caprese|falafel|hummus|eggplant|spinach|cauliflower|chickpeas?|lentils?|malai kofta|dosa|idli|idly|vada|uttapam|uthappam|samosa|pakora|bhaji|bhel|pani puri|sev puri|dahi puri|naan|roti|paratha|kulcha|bhatura|batura|avial|sambar|rasam|pav bhaji|kheer|firni|phirni|gulab jamun|rasmalai|ras malai|kulfi|raita|navratan|mac (?:and|&|n') cheese|grilled cheese|cheese pizza|cheese quesadilla|bean burrito|bean (?:and|&) cheese|elote|guacamole|chips (?:and|&) salsa|tiramisu|cheesecake|brownies?|cannoli|gelato|sorbet|affogato|cr[eè]me br[uû]l[eé]e|churros|flan|baklava|mozzarella sticks|garlic knots|garlic bread|bruschetta|onion rings|pancakes?|waffles?|french toast|oatmeal|granola|avocado toast|edamame|seaweed salad|avocado roll|cucumber roll|kappa maki|oshinko|vegetable tempura|veggie dumplings|garden salad|house salad|side salad|pasta pomodoro|marinara|arrabbiata|aglio e olio|cacio e pepe|fettuccine alfredo|eggplant parm(?:esan|igiana)?)\b/i;
const VEGAN_DISH = /\b(tofu|tempeh|seitan|falafel|hummus|chana masala|chole|aloo gobi|bhindi masala|baingan bharta|sambar|rasam)\b/i;
const PLANT_INGREDIENT = /^(?:(?:fresh|roasted|grilled|pickled|charred|sauteed|sautéed|fried|crispy|shaved|sliced|diced|chopped|baby|wild|heirloom|seasonal|local|organic|toasted|marinated|braised|steamed|smoked|spiced|sweet|red|green|yellow|white|black|purple|cherry|sun[\s-]?dried|caramelized|whipped|house|mixed|candied|spicy|garlic|lemon|lime)\s+)*(?:avocados?|tomato(?:es)?|onions?|red onions?|scallions?|shallots?|garlic|ginger|peppers?|bell peppers?|jalape[nñ]os?|serranos?|chil(?:i|e|li)s?|cucumbers?|carrots?|celery|corn|mango(?:es)?|pineapple|apples?|pears?|peach(?:es)?|berr(?:y|ies)|strawberr(?:y|ies)|blueberr(?:y|ies)|raspberr(?:y|ies)|grapes?|figs?|dates?|oranges?|lemons?|limes?|citrus|pomegranate|beets?|radish(?:es)?|cabbage|kale|spinach|arugula|lettuce|romaine|greens|microgreens|mixed greens|herbs|basil|cilantro|parsley|mint|dill|thyme|rosemary|oregano|sage|chives|potato(?:es)?|sweet potato(?:es)?|yams?|squash|zucchini|eggplant|mushrooms?|cauliflower|broccoli|broccolini|brussels sprouts|asparagus|peas|snap peas|green beans|beans|black beans|pinto beans|chickpeas|lentils|quinoa|rice|brown rice|farro|couscous|bulgur|olives?|capers|artichokes?|hearts of palm|fennel|leeks?|bok choy|sprouts|bean sprouts|edamame|tofu|seaweed|nori|sesame(?: seeds)?|pumpkin seeds|pepitas|sunflower seeds|olive oil|vinaigrette|balsamic|balsamic glaze|vinegar|salsa|salsa verde|pico de gallo|chimichurri|hummus|tahini|soy sauce|miso|salt|pepper|cumin|paprika|turmeric|curry|coconut|coconut milk|plantains?|tortilla chips|croutons|lettuce wraps)$/i;
function plantOnlyIngredients(description) {
  if (!description) return false;
  const text = description.replace(/\$\s?\d[\d.,]*/g, " ").replace(/[.!]+\s*$/, "");
  if (/[.!?]\s+\S/.test(text)) return false;
  const parts = text.split(/\s*(?:,|;|\||•|·|\/|&|\+|\band\b|\bwith\b|\bover\b|\bon\b|\bin\b|\btopped\b)\s*/i).map((p) => p.trim().toLowerCase()).filter(Boolean);
  return parts.length >= 3 && parts.every((p) => PLANT_INGREDIENT.test(p));
}
function mentionsMeat(dish) {
  const section = dish.section ?? "";
  return MEAT.test(`${dish.name} ${dish.description ?? ""}`) || MEAT.test(section) || NON_VEG_SECTION.test(section);
}
function likelyDietTags(dish) {
  const text = `${dish.name} ${dish.description ?? ""}`;
  const section = dish.section ?? "";
  if (MEAT.test(text) || MEAT.test(dish.name)) return [];
  if (MEAT.test(section) || NON_VEG_SECTION.test(section)) return [];
  const vegetarianSection = VEGETARIAN_SECTION.test(section);
  const cueText = `${text} ${section}`;
  const vegetarian = vegetarianSection || VEGETARIAN_DISH.test(dish.name) || SATTVIC_CUE.test(cueText) || plantOnlyIngredients(dish.description);
  if (!vegetarian) return [];
  const out = /* @__PURE__ */ new Set(["VEGETARIAN"]);
  const dairyOrEgg = DAIRY_OR_EGG.test(text);
  if (!dairyOrEgg && (VEGAN_SECTION.test(section) || VEGAN_DISH.test(dish.name))) out.add("VEGAN");
  if (SATTVIC_CUE.test(cueText) && !NOT_SATTVIC.test(cueText.replace(new RegExp(SATTVIC_CUE.source, "gi"), " "))) out.add("SATTVIC");
  const stated = new Set((dish.stated ?? []).map((t) => t.toUpperCase()));
  if (stated.has("VEGAN")) return stated.has("SATTVIC") || !out.has("SATTVIC") ? [] : ["SATTVIC"];
  return [...out].filter((t) => !stated.has(t) && !(t === "SATTVIC" && stated.has("JAIN")));
}
export {
  likelyDietTags,
  mentionsMeat,
  plantOnlyIngredients
};
