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
	num: "0.6",
	name: "Massive Update",
}

let changelog = `<h1>Changelog:</h1><br>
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
	if(!canGenPoints())
		return new Decimal(0)

	let gain = new Decimal(1)
	let auraTrial = inChallenge('f', 11)
	let tuffTrial = inChallenge('f', 12)
	if (hasUpgrade('p', 11)) gain = gain.add(2)
	if (hasUpgrade('p', 16)) gain = gain.times(10)
	if (hasUpgrade('p', 22)) gain = gain.add(0.25)
	if (!auraTrial && hasUpgrade('a', 34)) gain = gain.add(1)
	if (hasMilestone('t', 2)) gain = gain.add(1)
	if (hasMilestone('t', 4)) gain = gain.add(1)
	if (!auraTrial && hasMilestone('a', 2)) gain = gain.add(1)
	if (hasMilestone('en', 1)) gain = gain.add(1)
	if (hasUpgrade('en', 23)) gain = gain.add(1)
	if (tmp.b && tmp.b.buyables && tmp.b.buyables[12])
		gain = gain.add(buyableEffect('b', 12))
	if (hasMilestone('w', 1)) gain = gain.add(1)
	if (hasMilestone('b', 1)) gain = gain.add(1)
	gain = gain.times(gainMult())
	if (tmp.b && tmp.b.buyables && tmp.b.buyables[15])
		gain = gain.times(buyableEffect('b', 15))
	for (let layer of ['sh', 'co', 'pr', 'tg', 'ks', 'ci', 'ge', 'sp', 'ba', 'qu']) {
		if (hasUpgrade(layer, 11)) gain = gain.times(1.5)
	}
	if (hasUpgrade('ob', 12)) gain = gain.times(2)
	if (hasUpgrade('ob', 14)) gain = gain.times(upgradeEffect('ob', 14))
	if (hasUpgrade('w', 11)) gain = gain.times(2)
	if (hasUpgrade('w', 12)) gain = gain.times(upgradeEffect('w', 12))
	if (hasMilestone('w', 2)) gain = gain.times(2)
	gain = gain.times(buyableEffect('b', 11))
	if (hasMilestone('b', 2)) gain = gain.times(2)
	if (hasUpgrade('p', 17)) gain = gain.times(upgradeEffect('p', 17))
	if (hasUpgrade('p', 19)) gain = gain.pow(1.02)
	if (hasUpgrade('p', 24)) gain = gain.pow(1.01)
	if (!tuffTrial && hasUpgrade('t', 21)) gain = gain.times(upgradeEffect('t', 21))
	if (!tuffTrial && hasUpgrade('t', 23)) gain = gain.times(upgradeEffect('t', 23))
	if (!tuffTrial && hasUpgrade('t', 24)) gain = gain.times(upgradeEffect('t', 24))
	if (hasMilestone('t', 6)) gain = gain.times(2)
	if (!auraTrial) {
		if (hasUpgrade('a', 31)) gain = gain.times(2)
		if (hasUpgrade('a', 32)) gain = gain.times(2)
		if (hasMilestone('a', 1)) gain = gain.times(2)
		if (hasUpgrade('a', 33)) gain = gain.times(upgradeEffect('a', 33))
		if (hasUpgrade('a', 35)) gain = gain.times(upgradeEffect('a', 35))
	}
	if (hasMilestone('f', 3)) gain = gain.times(2)
	if (hasMilestone('e', 2)) gain = gain.times(2)
	if (hasMilestone('en', 2)) gain = gain.times(2)
	if (hasMilestone('en', 6)) gain = gain.times(2)
	if (hasUpgrade('en', 12)) gain = gain.times(2)
	if (hasUpgrade('en', 15)) gain = gain.times(upgradeEffect('en', 15))
	if (hasUpgrade('en', 22)) gain = gain.times(upgradeEffect('en', 22))
	if (hasUpgrade('en', 26)) gain = gain.times(2)
	if (hasUpgrade('e', 62)) gain = gain.times(2)
	if (hasUpgrade('f', 14)) gain = gain.times(upgradeEffect('f', 14))
	if (challengeCompletions('f', 11) > 0) gain = gain.times(1.5)
	if (hasAchievement('ach', 24)) gain = gain.times(1.25)
	if (hasAchievement('ach', 25)) gain = gain.times(1.25)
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