let modInfo = {
	name: "The Tuff Tree",
	author: "Chunks3596",
	pointsName: "points",
	modFiles: ["layers.js", "tree.js"],

	discordName: "",
	discordLink: "",
	initialStartPoints: new Decimal (5), // Used for hard resets and new players
	offlineLimit: 1,  // In hours
}

// Set your version in num and name
let VERSION = {
	num: "0.7",
	name: "Progression Update",
}

let changelog = `<h1>Changelog:</h1><br>
	<h3>v0.7 - Progression Update</h3><br>
		- Rebalanced early Prestige upgrades with stronger effects and lower costs, added a 100,000-cost upgrade that passively generates 10% of current Prestige reset gain per second, and increased Prestige Ascension and Solar Potential to 1.07 and 1.04.<br>
		- Hold Left Shift to view a live breakdown of the current point gain formula.<br>
		- Upgrade lists now show all available upgrades and sort them from cheapest to most expensive.<br>
		- Tuff Foundations now preserves points on Prestige resets, and Tuff Legacy permanently preserves Tuff Foundations, Prestige Automation, and Prestige Autoreset through higher-layer resets.<br>
		- Unlocked nodes stay unlocked, Fire Speed can now reach a 0.01-second minimum, and Energy gain upgrades have been strengthened.<br>
		- Added Coal upgrades that boost Fire, Magma, and Basalt gain.<br>
	<h3>v0.6 - Massive Update</h3><br>
		- Reworked early Prestige progression with a 16-upgrade path, a first upgrade that adds 2 points per second, a lower Prestige requirement, and cheaper early upgrades.<br>
		- Expanded Energy with more production and gain upgrades, additional milestones, and better early progression; raised Magma requirements and added higher-cost Magma upgrades.<br>
		- Slowed overall progression and rebalanced Water, Glass, Magma, Kiln, and Brick buildings.<br>
		- Expanded the tree with new nodes and upgrades across existing layers, including Glass and Kilnstone, and added Geode-side branches plus many Coal and Prism upgrades.<br>
		- Added Brick buildings with distinct boosts and expanded Water gain upgrades across a wider range of costs; rebalanced Water and River Trade, made Glass easier to obtain, and renamed Tide Glass to Glass.<br>
		- Improved upgrade and building descriptions to show their effects, and ordered upgrades from cheapest to most expensive.<br>
		- Refreshed visuals across the game and gave resource-themed nodes matching appearances, including Glass, a Kilnstone furnace, and a rocky Geode.<br>
		- Higher-layer resets now reset all lower layers, while milestones persist through resets.<br>
		- Added reset-protection upgrades to Tuff, Water, Cinder, and Obsidian that preserve all lower layers when resetting those nodes.<br>
		- Added unique automation upgrades and moved lower-layer automation unlocks to higher layers, with save migration for previously purchased automation upgrades.<br>
	<h3>v0.5</h3><br>
		- Reworked the Prestige layer into a 16-upgrade generator and synergy progression with modest effects and scaling costs.<br>
		- Reduced starting points to 5, raised Prestige/Tuff/Aura requirements, and lowered normal layer gain exponents.<br>
		- Raised Fire and Energy unlock requirements to 1.00e17 and Magma's reset requirement to 1.00e19.<br>
		- Expanded Tuff milestones through 100 resets and added Aura and Fire milestone rewards.<br>
		- Added Fire buyable automation, controlled from the Automations tab.<br>
		- Added the Dark Ember and Tuffless trials, with permanent point and Tuff gain rewards.<br>
		- Added achievement rewards for major Tuff, Fire, trial, and Magma milestones.<br>
		- Added the Magma layer, requiring 1.00e19 Fire points per reset, with milestones and an expanded upgrade tree.<br>
		- Added Energy, unlocked by reaching 1.00e17 Tuff and Aura points, with passive generation and milestones.<br>
		- Added 26 Energy upgrades and seven milestones, including new production and Tuff gain bonuses.<br>
		- Added Water progression and converted Bricks upgrades into scalable, buildable structures.<br>
		- Added Obsidian-themed branch layers throughout the tree, leading to the new Obsidian layer.<br>
		- Expanded every progression node with new upgrades and added Basalt and Quartz alongside Geode.<br>
		- Added Fire upgrades including Ember Infusion, Infernal Fuel, and Ashen Insight.<br>
		- Refreshed game visuals, including animated Fire and molten Magma nodes.<br>
		- Expanded admin controls for Fire, Magma, and Energy resources, unlocks, and upgrades.<br>
	<h3>v0.4</h3><br>
		- Reworked Fire into a permanent node unlocked at 1.00e16 Tuff points, with a Fire point clicker and 1-second cooldown.<br>
		- Added repeatable Fire Strength, Fuel, and Fire Speed buyables.<br>
		- Added Automatic Fire for 100,000 Fire points.<br>
		- Expanded the admin panel with Fire point editing and a Fire node unlock control.<br>
	<h3>v0.3</h3><br>
		- Added the Fire layer, unlocked at 1e16 Tuff points.<br>
		- Added an Achievements tab with progression achievements, including visible locked achievements.<br>
		- Added an Automations tab with toggles for automatic upgrades and Prestige resets.<br>
		- Added colored connections between the Prestige, Tuff, Aura, and Fire layers.<br>
	<h3>v0.2</h3><br>
		- Added the Aura layer and expanded Tuff and Aura upgrades.<br>
		- Added three Prestige upgrades.<br>
		- Added Milestones subtabs for Tuff and Aura.<br>
		- Added a password-gated admin panel in Settings for resource editing, resets, and upgrade unlocking.<br>
		- Increased the Tuff reset requirement from 10,000 to 100,000 points.<br>
	<h3>v0.1</h3><br>
		- Added new Prestige upgrades.<br>
		- Added the Tuff layer and new Tuff upgrades.
`
		
let winText = `Congratulations! You have reached the end and beaten this game, but for now...`

// If you add new functions anywhere inside of a layer, and those functions have an effect when called, add them here.
// (The ones here are examples, all official functions are already taken care of)
var doNotCallTheseFunctionsEveryTick = ["blowUpEverything"]

function getStartPoints(){
    return new Decimal(modInfo.initialStartPoints)
}

// Determines if it should show points/sec
function canGenPoints(){
	return true
}

// Calculate points/sec!
function getPointGen() {
	if(!canGenPoints()) {
		tmp.pointGenFormula = "0 points/sec"
		return new Decimal(0)
	}

	let gain = new Decimal(1)
	let formula = "1"
	function addBonus(amount, source) {
		gain = gain.add(amount)
		if (!new Decimal(amount).eq(0)) {
			formula = "(" + formula + " + " + format(amount) + " (" + source + "))"
		}
	}
	function multiplyGain(multiplier, source) {
		gain = gain.times(multiplier)
		if (!new Decimal(multiplier).eq(1)) {
			formula = "(" + formula + " x " + format(multiplier) + " (" + source + "))"
		}
	}
	function raiseGain(exponent, source) {
		gain = gain.pow(exponent)
		formula = "(" + formula + ")^" + exponent + " (" + source + ")"
	}
	let auraTrial = inChallenge('f', 11)
	let tuffTrial = inChallenge('f', 12)
	if (hasUpgrade('p', 11)) addBonus(3, "Begin")
	if (hasUpgrade('p', 16)) multiplyGain(upgradeEffect('p', 16), "Massive Points")
	if (hasUpgrade('p', 22)) addBonus(0.25, "Slow Burn")
	if (!auraTrial && hasUpgrade('a', 34)) addBonus(1, "Aura upgrade")
	if (hasMilestone('t', 2)) addBonus(1, "Tuff milestone")
	if (hasMilestone('t', 4)) addBonus(1, "Tuff milestone")
	if (!auraTrial && hasMilestone('a', 2)) addBonus(1, "Aura milestone")
	if (hasMilestone('en', 1)) addBonus(1, "Energy milestone")
	if (hasUpgrade('en', 23)) addBonus(1, "Energy upgrade")
	if (tmp.b && tmp.b.buyables && tmp.b.buyables[12])
		addBonus(buyableEffect('b', 12), "Brick buyable")
	if (hasMilestone('w', 1)) addBonus(1, "Water milestone")
	if (hasMilestone('b', 1)) addBonus(1, "Brick milestone")
	multiplyGain(gainMult(), "Prestige upgrades")
	if (tmp.b && tmp.b.buyables && tmp.b.buyables[15])
		multiplyGain(buyableEffect('b', 15), "Brick buyable")
	for (let layer of ['sh', 'co', 'pr', 'tg', 'ks', 'ci', 'ge', 'sp', 'ba', 'qu']) {
		if (hasUpgrade(layer, 11)) multiplyGain(1.5, layer.toUpperCase() + " upgrade")
	}
	if (hasUpgrade('ob', 12)) multiplyGain(2, "Obsidian upgrade")
	if (hasUpgrade('ob', 14)) multiplyGain(upgradeEffect('ob', 14), "Obsidian upgrade")
	if (hasUpgrade('w', 11)) multiplyGain(2, "Water upgrade")
	if (hasUpgrade('w', 12)) multiplyGain(upgradeEffect('w', 12), "Water upgrade")
	if (hasMilestone('w', 2)) multiplyGain(2, "Water milestone")
	multiplyGain(buyableEffect('b', 11), "Brick buyable")
	if (hasMilestone('b', 2)) multiplyGain(2, "Brick milestone")
	if (hasUpgrade('p', 17)) multiplyGain(upgradeEffect('p', 17), "Upgrade Power")
	if (hasUpgrade('p', 19)) raiseGain(1.07, "Prestige Ascension")
	if (hasUpgrade('p', 24)) raiseGain(1.04, "Solar Potential")
	if (!tuffTrial && hasUpgrade('t', 21)) multiplyGain(upgradeEffect('t', 21), "Tuff upgrade")
	if (!tuffTrial && hasUpgrade('t', 23)) multiplyGain(upgradeEffect('t', 23), "Tuff upgrade")
	if (!tuffTrial && hasUpgrade('t', 24)) multiplyGain(upgradeEffect('t', 24), "Tuff upgrade")
	if (hasMilestone('t', 6)) multiplyGain(2, "Tuff milestone")
	if (!auraTrial) {
		if (hasUpgrade('a', 31)) multiplyGain(2, "Aura upgrade")
		if (hasUpgrade('a', 32)) multiplyGain(2, "Aura upgrade")
		if (hasMilestone('a', 1)) multiplyGain(2, "Aura milestone")
		if (hasUpgrade('a', 33)) multiplyGain(upgradeEffect('a', 33), "Aura upgrade")
		if (hasUpgrade('a', 35)) multiplyGain(upgradeEffect('a', 35), "Aura upgrade")
	}
	if (hasMilestone('f', 3)) multiplyGain(2, "Fire milestone")
	if (hasMilestone('e', 2)) multiplyGain(2, "Ember milestone")
	if (hasMilestone('en', 2)) multiplyGain(2, "Energy milestone")
	if (hasMilestone('en', 6)) multiplyGain(2, "Energy milestone")
	if (hasUpgrade('en', 12)) multiplyGain(2, "Energy upgrade")
	if (hasUpgrade('en', 15)) multiplyGain(upgradeEffect('en', 15), "Energy upgrade")
	if (hasUpgrade('en', 22)) multiplyGain(upgradeEffect('en', 22), "Energy upgrade")
	if (hasUpgrade('en', 26)) multiplyGain(2, "Energy upgrade")
	if (hasUpgrade('e', 62)) multiplyGain(2, "Ember upgrade")
	if (hasUpgrade('f', 14)) multiplyGain(upgradeEffect('f', 14), "Fire upgrade")
	if (challengeCompletions('f', 11) > 0) multiplyGain(1.5, "Fire trial completion")
	if (hasAchievement('ach', 24)) multiplyGain(1.25, "Achievement")
	if (hasAchievement('ach', 25)) multiplyGain(1.25, "Achievement")
	tmp.pointGenFormula = formula + " = " + format(gain) + " points/sec"
	return gain
}

function gainMult() {
	let mult = new Decimal(1)
	if (hasUpgrade('p', 12)) mult = mult.times(upgradeEffect('p', 12))
	if (hasUpgrade('p', 13)) mult = mult.times(upgradeEffect('p', 13))
	if (hasUpgrade('p', 21)) mult = mult.times(upgradeEffect('p', 21))
	if (hasUpgrade('p', 25)) mult = mult.times(upgradeEffect('p', 25))
	return mult
}

// You can add non-layer related variables that should to into "player" and be saved here, along with default values
function addedPlayerData() { return {
	tuffResets: 0,
	automationToggles: {
		prestigeUpgrades: true,
		tuffUpgrades: true,
		prestigeResets: true,
		fireBuyables: true,
		fireClick: true,
		auraUpgrades: true,
		waterUpgrades: true,
		brickBuildings: true,
		fireUpgrades: true,
		magmaUpgrades: true,
		energyUpgrades: true,
		geodeUpgrades: true,
		obsidianBranchUpgrades: true,
	},
}}

// Display extra things at the top of the page
var displayThings = [
]

// Determines when the game "ends"
function isEndgame() {
	return player.points.gte(new Decimal("e280000000"))
}



// Less important things beyond this point!

// Style for the background, can be a function
var backgroundStyle = {

}

// You can change this if you have things that can be messed up by long tick lengths
function maxTickLength() {
	return(3600) // Default is 1 hour which is just arbitrarily large
}

// Use this if you need to undo inflation from an older version. If the version is older than the version that fixed the issue,
// you can cap their current resources with this.
function fixOldSave(oldVersion){
}